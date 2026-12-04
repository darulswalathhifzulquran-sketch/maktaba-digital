"""One-time operator upload, disabled unless an import key is configured."""
import hashlib
import hmac
import os
from django.db import transaction
from rest_framework import permissions
from rest_framework.parsers import MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Author, Book, Category, Edition, Volume

class ImportPermission(permissions.BasePermission):
    def has_permission(self, request, view):
        expected = os.environ.get("MAKTABA_IMPORT_KEY", "")
        supplied = request.headers.get("Authorization", "")
        return bool(expected) and hmac.compare_digest(supplied, "Bearer " + expected)

class PDFImportAPIView(APIView):
    authentication_classes = []
    permission_classes = [ImportPermission]
    parser_classes = [MultiPartParser]
    throttle_classes = []

    def post(self, request):
        upload = request.FILES.get("pdf")
        title = str(request.data.get("title", "")).strip()
        if not upload or not title or len(title)>350 or upload.size>200*1024*1024:
            return Response({"error":"A PDF and a title are required; maximum size is 200 MB."}, status=400)
        signature = upload.read(5)
        upload.seek(0)
        if signature != b"%PDF-":
            return Response({"error":"Invalid PDF signature."}, status=400)
        digest = hashlib.sha256()
        for chunk in upload.chunks():
            digest.update(chunk)
        sha = digest.hexdigest()
        slug = "pdf-" + sha[:24]
        target_volume = request.data.get("volume_id")
        if target_volume:
            from django.core.files.storage import default_storage
            from django.shortcuts import get_object_or_404
            volume = get_object_or_404(Volume.objects.select_related("edition__book"),pk=target_volume)
            key = "library/optimized/" + sha + ".pdf"
            upload.seek(0)
            if not default_storage.exists(key):
                key = default_storage.save(key, upload)
            # Keep the original object; update only this volume's reading copy.
            volume.pdf_file = key
            volume.save(update_fields=["pdf_file"])
            return Response({"slug":volume.edition.book.slug,"volume":volume.pk,"optimized":True})
        existing = Book.objects.filter(slug=slug).first()
        if existing:
            volume = Volume.objects.filter(edition__book=existing).first()
            return Response({"slug":slug,"volume":volume.pk if volume else None,"existing":True})
        author_name = str(request.data.get("author", "غير محدد في بيانات النسخة"))[:255]
        category_name = str(request.data.get("category", "كتب إسلامية"))[:160]
        category_slug = str(request.data.get("category_slug", "islamic-books"))[:50]
        if not category_slug.replace("-", "").isalnum() or not category_slug.isascii():
            return Response({"error":"Invalid category."}, status=400)
        # Save the original bytes with a deterministic key; a retry reuses the key.
        from django.core.files.storage import default_storage
        key = "library/imports/" + sha + ".pdf"
        upload.seek(0)
        if not default_storage.exists(key):
            key = default_storage.save(key, upload)
        with transaction.atomic():
            author = Author.objects.filter(name_ar=author_name).first() or Author.objects.create(name_ar=author_name)
            category,_ = Category.objects.get_or_create(slug=category_slug, defaults={"name_ar":category_name})
            book = Book.objects.create(title_ar=title,title_en=str(request.data.get("title_en", ""))[:350],slug=slug,author=author,status=Book.Status.PUBLISHED,description=str(request.data.get("description", ""))[:3000])
            book.categories.add(category)
            edition = Edition.objects.create(book=book,name="نسخة PDF مرفوعة",rights_note="User-supplied PDF added at the owner's request. Edition and text have not been editorially verified.",verified=False)
            volume=Volume.objects.create(edition=edition,number=1,title=title,pdf_file=key)
        return Response({"slug":slug,"volume":volume.pk,"existing":False},status=201)
