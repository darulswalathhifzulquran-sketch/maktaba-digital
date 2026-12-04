from django.db import models
from django.conf import settings
from django.core.validators import FileExtensionValidator
from .normalization import normalize_arabic
class Timestamped(models.Model):
    created_at=models.DateTimeField(auto_now_add=True)
    updated_at=models.DateTimeField(auto_now=True)
    class Meta: abstract=True
class Category(Timestamped):
    name_ar=models.CharField(max_length=160)
    name_en=models.CharField(max_length=160,blank=True)
    slug=models.SlugField(unique=True)
    parent=models.ForeignKey('self',null=True,blank=True,on_delete=models.SET_NULL,related_name='children')
    def __str__(self): return self.name_ar
class Author(Timestamped):
    name_ar=models.CharField(max_length=255)
    name_en=models.CharField(max_length=255,blank=True)
    death_year_ah=models.PositiveIntegerField(null=True,blank=True)
    biography=models.TextField(blank=True)
    birth_year_ah=models.PositiveIntegerField(null=True,blank=True)
    full_name=models.CharField(max_length=500,blank=True)
    source_url=models.URLField(blank=True)
    specialties=models.CharField(max_length=500,blank=True)
    notable_works=models.JSONField(default=list,blank=True)
    search_name=models.TextField(blank=True,editable=False)
    def save(self,*args,**kwargs):
        self.search_name=normalize_arabic(self.name_ar+' '+self.name_en+' '+self.full_name)
        super().save(*args,**kwargs)
    def __str__(self): return self.name_ar
class Book(Timestamped):
    class Status(models.TextChoices):
        DRAFT='draft','Draft';REVIEW='review','In review';PUBLISHED='published','Published'
    title_ar=models.CharField(max_length=350)
    title_en=models.CharField(max_length=350,blank=True)
    slug=models.SlugField(max_length=380,unique=True)
    author=models.ForeignKey(Author,on_delete=models.PROTECT,related_name='books')
    categories=models.ManyToManyField(Category,related_name='books',blank=True)
    description=models.TextField(blank=True)
    status=models.CharField(max_length=20,choices=Status.choices,default=Status.DRAFT,db_index=True)
    cover_url=models.URLField(blank=True)
    search_title=models.TextField(blank=True,editable=False)
    def save(self,*args,**kwargs):
        self.search_title=normalize_arabic(self.title_ar+' '+self.title_en)
        super().save(*args,**kwargs)
    def __str__(self):return self.title_ar
class Edition(Timestamped):
    book=models.ForeignKey(Book,on_delete=models.CASCADE,related_name='editions')
    name=models.CharField(max_length=250)
    publisher=models.CharField(max_length=255,blank=True)
    editor=models.CharField(max_length=255,blank=True)
    year=models.CharField(max_length=50,blank=True)
    source_url=models.URLField(blank=True)
    rights_note=models.TextField(help_text='Document permission/licence and provenance before publishing')
    verified=models.BooleanField(default=False)
    class Meta: constraints=[models.UniqueConstraint(fields=['book','name'],name='unique_book_edition')]
    def __str__(self):return f'{self.book.title_ar} — {self.name}'
class Volume(models.Model):
    edition=models.ForeignKey(Edition,on_delete=models.CASCADE,related_name='volumes')
    number=models.PositiveIntegerField()
    title=models.CharField(max_length=255,blank=True)
    pdf_file = models.FileField(
    upload_to='library/volumes/%Y/%m/',
    blank=True,
    validators=[
        FileExtensionValidator(allowed_extensions=['pdf'])
    ]
)
    class Meta: constraints=[models.UniqueConstraint(fields=['edition','number'],name='unique_edition_volume')]
    def __str__(self):return f'{self.edition} vol {self.number}'
class Chapter(models.Model):
    volume=models.ForeignKey(Volume,on_delete=models.CASCADE,related_name='chapters')
    parent=models.ForeignKey('self',null=True,blank=True,on_delete=models.SET_NULL,related_name='children')
    title_ar=models.CharField(max_length=350)
    order=models.PositiveIntegerField(default=0)
    class Meta: ordering=['order','id']
    def __str__(self):return self.title_ar
class Page(models.Model):
    volume=models.ForeignKey(Volume,on_delete=models.CASCADE,related_name='pages')
    chapter=models.ForeignKey(Chapter,null=True,blank=True,on_delete=models.SET_NULL,related_name='pages')
    number=models.PositiveIntegerField(help_text='Printed edition page number')
    display_label=models.CharField(max_length=60,blank=True)
    text_ar=models.TextField()
    search_text=models.TextField(blank=True,editable=False,db_index=False)

    pdf_page_number = models.PositiveIntegerField(null=True, blank=True)
    extraction_method = models.CharField(max_length=30, blank=True, default='')
    is_text_verified = models.BooleanField(default=False)
    class Meta:
        ordering=['volume__number','number']
        constraints=[models.UniqueConstraint(fields=['volume','number'],name='unique_volume_page')]
        indexes=[models.Index(fields=['volume','number'])]
    def save(self,*args,**kwargs):
        self.search_text=normalize_arabic(self.text_ar)
        super().save(*args,**kwargs)
    def __str__(self):return f'{self.volume} page {self.number}'
class Bookmark(Timestamped):
    user=models.ForeignKey(settings.AUTH_USER_MODEL,on_delete=models.CASCADE,related_name='bookmarks')
    page=models.ForeignKey(Page,on_delete=models.CASCADE,related_name='bookmarks')
    label=models.CharField(max_length=180,blank=True)
    class Meta: constraints=[models.UniqueConstraint(fields=['user','page'],name='unique_bookmark_user_page')]
class Note(Timestamped):
    user=models.ForeignKey(settings.AUTH_USER_MODEL,on_delete=models.CASCADE,related_name='notes')
    page=models.ForeignKey(Page,on_delete=models.CASCADE,related_name='notes')
    text=models.TextField(max_length=10000)
    selected_text=models.TextField(blank=True)

class ExtractionJob(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('processing', 'Processing'),
        ('completed', 'Completed'),
        ('failed', 'Failed'),
    ]

    volume = models.ForeignKey(
        Volume,
        on_delete=models.CASCADE,
        related_name='extraction_jobs'
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='pending'
    )

    total_pages = models.PositiveIntegerField(default=0)
    processed_pages = models.PositiveIntegerField(default=0)
    force_ocr = models.BooleanField(default=True)
    error_message = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['volume'],
                condition=models.Q(
                    status__in=['pending', 'processing']
                ),
                name='unique_active_extraction_job'
            )
        ]



    def __str__(self):
        return f"Volume {self.volume_id} - {self.status}"


class CatalogueEnquiry(Timestamped):
    class Status(models.TextChoices):
        NEW='new','New'
        REVIEW='review','In review'
        RESOLVED='resolved','Resolved'
    subject=models.CharField(max_length=180)
    message=models.TextField(max_length=4000)
    reference=models.CharField(max_length=500,blank=True)
    email=models.EmailField(blank=True)
    status=models.CharField(max_length=20,choices=Status.choices,default=Status.NEW)
    def __str__(self):return self.subject
