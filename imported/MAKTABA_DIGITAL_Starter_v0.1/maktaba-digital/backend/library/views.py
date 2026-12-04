from django.db.models import Q, Count
from django.http import FileResponse, Http404, StreamingHttpResponse, HttpResponse
from django.shortcuts import get_object_or_404
from rest_framework import viewsets,permissions,filters,generics
from rest_framework.pagination import PageNumberPagination
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Author,Category,Book,Edition,Page,Bookmark,Note,Volume
from .serializers import (AuthorSerializer,CategorySerializer,BookSerializer,BookDetailSerializer,EditionSerializer,EditionDetailSerializer,PageSerializer,BookmarkSerializer,NoteSerializer)
from .normalization import normalize_arabic
from .catalogue_search import text_query, century_filter
class SinglePagePagination(PageNumberPagination):
    page_size=1

PUBLIC_BOOKS = Book.objects.filter(
    status=Book.Status.PUBLISHED
).distinct()
class AuthorViewSet(viewsets.ReadOnlyModelViewSet):
    queryset=Author.objects.exclude(name_ar__in=['غير محدد في بيانات النسخة','كلام الله تعالى']).annotate(book_count=Count('books',filter=Q(books__status='published'),distinct=True))
    serializer_class=AuthorSerializer
    def get_queryset(self):
        qs=super().get_queryset()
        p=self.request.query_params
        if p.get('q'): qs=qs.filter(text_query(p['q'],['search_name']))
        if p.get('available')=='1': qs=qs.filter(book_count__gt=0)
        qs=century_filter(qs,p.get('century'))
        order={'name':'name_ar','death':'death_year_ah','books':'-book_count'}.get(p.get('sort'),'name_ar')
        return qs.order_by(order,'id')
class SubjectPagination(PageNumberPagination):
    page_size=200

class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    pagination_class=SubjectPagination
    queryset=Category.objects.all().order_by('name_ar');serializer_class=CategorySerializer
class BookViewSet(viewsets.ReadOnlyModelViewSet):
    queryset=PUBLIC_BOOKS.select_related('author').prefetch_related('categories','editions').order_by('title_ar')
    lookup_field='slug'
    filter_backends=[filters.SearchFilter,filters.OrderingFilter]
    ordering_fields=['created_at','title_ar']
    search_fields=['title_ar','title_en','author__name_ar']
    def get_queryset(self):
        qs=super().get_queryset()
        author=self.request.query_params.get('author')
        if author:
            qs=qs.filter(author_id=author) if author.isdecimal() else qs.none()
        p=self.request.query_params
        if p.get('q'): qs=qs.filter(text_query(p['q'],['search_title','author__search_name'],p.get('mode','all')))
        qs=century_filter(qs,p.get('century'),'author__')
        if p.get('pdf')=='1': qs=qs.filter(editions__verified=True,editions__volumes__pdf_file__gt='').distinct()
        qs=qs.order_by({'recent':'-created_at','title':'title_ar','author':'author__name_ar','oldest':'created_at'}.get(p.get('sort'),'title_ar'),'id')
        category=p.get('category')
        if category:
            return qs.filter(categories__slug__in=self.category_slugs(category)).distinct()
        if self.request.query_params.get('collection')=='academic':
            return qs.exclude(categories__slug__in=self.category_slugs('awrad')).distinct()
        return qs
    def category_slugs(self, slug):
        slugs={slug}
        pending=list(Category.objects.filter(slug=slug).values_list('id',flat=True))
        while pending:
            children=list(Category.objects.filter(parent_id__in=pending).values_list('id','slug'))
            pending=[pk for pk,name in children if name not in slugs]
            slugs.update(name for pk,name in children)
        return slugs
    def get_serializer_class(self):return BookDetailSerializer if self.action=='retrieve' else BookSerializer
    @action(detail=True,methods=['get'],pagination_class=SinglePagePagination)
    def pages(self,request,slug=None):
        book=self.get_object()
        qs=Page.objects.filter(volume__edition__book=book,volume__edition__verified=True).select_related('volume','chapter').order_by('volume__number','number')
        if request.query_params.get('edition'):
            qs=qs.filter(volume__edition_id=request.query_params['edition'])
        return self.get_paginated_response(PageSerializer(self.paginate_queryset(qs),many=True).data)
class EditionViewSet(viewsets.ReadOnlyModelViewSet):
    queryset=Edition.objects.filter(verified=True,book__status=Book.Status.PUBLISHED).prefetch_related('volumes__chapters')
    serializer_class=EditionDetailSerializer
class OwnerViewSet(viewsets.ModelViewSet):
    permission_classes=[permissions.IsAuthenticated]
    def get_queryset(self):return self.queryset.filter(user=self.request.user)
    def perform_create(self,serializer):serializer.save(user=self.request.user)
class BookmarkViewSet(OwnerViewSet):
    queryset=Bookmark.objects.select_related('page')
    serializer_class=BookmarkSerializer
class NoteViewSet(OwnerViewSet):
    queryset=Note.objects.select_related('page')
    serializer_class=NoteSerializer
class SearchAPIView(generics.ListAPIView):
    serializer_class=PageSerializer
    def get_queryset(self):
        p=self.request.query_params
        q=p.get('q','').strip()
        qs=Page.objects.filter(volume__edition__verified=True,is_text_verified=True,volume__edition__book__status=Book.Status.PUBLISHED).select_related('volume__edition__book')
        if len(q)<2: return qs.none()
        qs=qs.filter(text_query(q,['search_text'],p.get('mode','all')))
        if p.get('book'): qs=qs.filter(volume__edition__book__slug=p['book'])
        if p.get('author'): qs=qs.filter(volume__edition__book__author_id=p['author']) if p['author'].isdecimal() else qs.none()
        if p.get('category'): qs=qs.filter(volume__edition__book__categories__slug__in=BookViewSet().category_slugs(p['category'])).distinct()
        qs=century_filter(qs,p.get('century'),'volume__edition__book__author__')
        return qs.order_by('volume__edition__book_id','volume__number','number')
class HealthAPIView(APIView):
    permission_classes=[permissions.AllowAny]
    def get(self,request):return Response({'status':'ok','service':'maktaba-api'})

class AdminPDFPreviewAPIView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def get(self, request, volume_id):
        volume = get_object_or_404(Volume, pk=volume_id)

        if not volume.pdf_file:
            raise Http404('PDF not found')

        try:
            pdf = volume.pdf_file.open('rb')
        except (FileNotFoundError, OSError):
            raise Http404('PDF file unavailable')

        response = FileResponse(
            pdf,
            content_type='application/pdf',
            as_attachment=False,
            filename='book.pdf'
        )
        response['Cache-Control'] = 'private, no-store'
        response['X-Content-Type-Options'] = 'nosniff'
        return response


class PublishedPDFAPIView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_classes = []

    def get(self, request, volume_id):
        volume = get_object_or_404(
            Volume.objects.select_related("edition__book"),
            pk=volume_id,
            edition__book__status=Book.Status.PUBLISHED,
        )

        if not volume.pdf_file:
            raise Http404("PDF not found")

        from django.conf import settings
        from .pdf_ranges import byte_range
        import os
        if os.environ.get("DJANGO_STORAGE_BACKEND") == "s3":
            storage = volume.pdf_file.storage
            client = storage.connection.meta.client
            bucket = settings.STORAGES['default']['OPTIONS']['bucket_name']
            key = volume.pdf_file.name
            from django.core.cache import cache
            cache_key='pdf-size:'+str(volume.pk)+':'+key
            meta=cache.get(cache_key)
            if meta is None:
                meta=client.head_object(Bucket=bucket, Key=key)
                cache.set(cache_key,{'ContentLength':meta['ContentLength']},600)
            size = meta['ContentLength']
            requested = request.headers.get('Range')
            try:
                bounds = byte_range(requested, size)
            except ValueError:
                return HttpResponse(status=416, headers={'Content-Range':f'bytes */{size}'})
            kwargs = {'Bucket':bucket, 'Key':key}
            if bounds:
                kwargs['Range'] = f'bytes={bounds[0]}-{bounds[1]}'
            body = client.get_object(**kwargs)['Body']
            def stream():
                try:
                    while True:
                        chunk = body.read(65536)
                        if not chunk: break
                        yield chunk
                finally:
                    body.close()
            response = StreamingHttpResponse(stream(), status=206 if bounds else 200, content_type='application/pdf')
            response['Accept-Ranges'] = 'bytes'
            response['Content-Length'] = bounds[1]-bounds[0]+1 if bounds else size
            if bounds:
                response['Content-Range'] = f'bytes {bounds[0]}-{bounds[1]}/{size}'
        else:
            try:
                pdf = volume.pdf_file.open('rb')
            except (FileNotFoundError, OSError):
                raise Http404('PDF file unavailable')
            response = FileResponse(pdf, content_type='application/pdf')
        response['Content-Disposition'] = 'inline; filename="book.pdf"'
        response['Cache-Control'] = 'private, no-store'
        response['X-Content-Type-Options'] = 'nosniff'
        response['Content-Security-Policy'] = "frame-ancestors 'self'"
        return response

  
