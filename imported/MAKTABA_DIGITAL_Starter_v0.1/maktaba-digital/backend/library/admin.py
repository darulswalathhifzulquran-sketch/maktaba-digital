from django.contrib import admin
from django.db import transaction
from .models import ExtractionJob
from .models import Author,Category,Book,Edition,Volume,Chapter,Page,Bookmark,Note
@admin.register(Book)
class BookAdmin(admin.ModelAdmin):
    list_display=['title_ar','author','status','created_at']
    list_filter=['status','categories']
    search_fields=['title_ar','author__name_ar']
    prepopulated_fields={'slug':('title_en',)}
    filter_horizontal=['categories']
@admin.register(Edition)
class EditionAdmin(admin.ModelAdmin):
    list_display=['book','name','verified'];list_filter=['verified']
    readonly_fields=['verified']
    actions=['mark_verified']
    @admin.action(description='Verify rights and textual quality (staff only)')
    def mark_verified(self,request,queryset):
        if not request.user.is_superuser:
            self.message_user(request,'Only superusers may verify editions.',level='ERROR');return
        count=0
        for obj in queryset:
            if not obj.rights_note.strip():continue
            obj.verified=True;obj.save(update_fields=['verified']);count+=1
        self.message_user(request,f'{count} editions verified; ensure rights and accuracy manually reviewed.')

@admin.register(Author)
class AuthorAdmin(admin.ModelAdmin):
    list_display=['name_ar','birth_year_ah','death_year_ah']
    search_fields=['name_ar','full_name','search_name']
    list_filter=['death_year_ah']

for m in [Category, Chapter, Page, Bookmark, Note]:
    admin.site.register(m)


@admin.register(Volume)
class VolumeAdmin(admin.ModelAdmin):
    list_display = ['id', 'edition', 'number', 'title', 'imported_pages']
    actions = ['extract_arabic_text']

    @admin.display(description='Imported Pages')
    def imported_pages(self, obj):
        return obj.pages.count()

    
    @admin.action(description='Extract Arabic Text', permissions=['change'])
    def extract_arabic_text(self, request, queryset):

        if not request.user.is_superuser:
            self.message_user(
                request,
                "Only superusers can start PDF extraction.",
                level="ERROR"
            )
            return

        for volume in queryset:
            if not volume.pdf_file:
                self.message_user(
                    request,
                    f"Volume {volume.id}: No PDF uploaded.",
                    level="WARNING"
                )
                continue

            
            with transaction.atomic():
                volume = Volume.objects.select_for_update().get(
                    pk=volume.pk
                )

                if not volume.pdf_file:
                    self.message_user(
                        request,
                        f"Volume {volume.id}: No PDF uploaded.",
                        level="WARNING"
                    )
                    continue

                job, created = ExtractionJob.objects.get_or_create(
                    volume=volume,
                    status__in=["pending", "processing"],
                    defaults={
                        "status": "pending",
                        "force_ocr": True
                    }
                )

            if created:
                self.message_user(
                    request,
                    f"Extraction Job {job.id} queued successfully.",
                    level="SUCCESS"
                )
            else:
                self.message_user(
                    request,
                    f"Volume {volume.id}: Extraction already queued or running.",
                    level="WARNING"
                )


@admin.register(ExtractionJob)
class ExtractionJobAdmin(admin.ModelAdmin):

    list_display = [
        'id',
        'volume',
        'status',
        'processed_pages',
        'total_pages',
        'progress',
        'created_at',
        'updated_at'
    ]

    list_filter = ['status', 'force_ocr']

    readonly_fields = [
        'volume',
        'status',
        'processed_pages',
        'total_pages',
        'force_ocr',
        'error_message',
        'created_at',
        'updated_at'
    ]

    @admin.display(description='Progress')
    def progress(self, obj):
        if not obj.total_pages:
            return '0%'
        return f'{obj.processed_pages / obj.total_pages * 100:.1f}%'

    def has_add_permission(self, request):
        return False

    def has_delete_permission(self, request, obj=None):
        return False

    def has_change_permission(self, request, obj=None):
        return False





from .models import CatalogueEnquiry
@admin.register(CatalogueEnquiry)
class CatalogueEnquiryAdmin(admin.ModelAdmin):
    list_display=['id','subject','status','created_at']
    list_filter=['status']
    search_fields=['subject','message','reference']
    readonly_fields=['created_at','updated_at']
