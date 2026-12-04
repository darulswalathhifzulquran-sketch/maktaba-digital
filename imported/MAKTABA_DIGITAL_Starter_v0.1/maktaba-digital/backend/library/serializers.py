from rest_framework import serializers
from .models import Author,Category,Book,Edition,Volume,Chapter,Page,Bookmark,Note
class AuthorSerializer(serializers.ModelSerializer):
    book_count=serializers.IntegerField(read_only=True,default=0)
    class Meta: model=Author;fields=['id','name_ar','name_en','death_year_ah','biography','birth_year_ah','full_name','source_url','specialties','notable_works','book_count']
class CategorySerializer(serializers.ModelSerializer):
    book_count=serializers.SerializerMethodField()
    def get_book_count(self,obj):return self.context.get("subject_counts",{}).get(obj.pk,0)
    class Meta: model=Category;fields=['id','name_ar','name_en','slug','parent','book_count']
class EditionSerializer(serializers.ModelSerializer):
    class Meta: model=Edition;fields=['id','book','name','publisher','editor','year','verified','source_url','rights_note']
class PageSerializer(serializers.ModelSerializer):
    book_title=serializers.CharField(source="volume.edition.book.title_ar",read_only=True)
    volume_number=serializers.IntegerField(source='volume.number',read_only=True)
    edition=serializers.IntegerField(source='volume.edition_id',read_only=True)
    book_slug=serializers.CharField(source="volume.edition.book.slug",read_only=True)
    class Meta: model=Page;fields=['id','volume','chapter','number','display_label','text_ar','pdf_page_number','book_title','book_slug','volume_number','edition']
class ChapterSerializer(serializers.ModelSerializer):
    class Meta: model=Chapter;fields=['id','parent','title_ar','order']
class VolumeSerializer(serializers.ModelSerializer):
    chapters=ChapterSerializer(many=True,read_only=True)
    class Meta: model=Volume;fields=['id','number','title','chapters']
class EditionDetailSerializer(EditionSerializer):
    volumes=VolumeSerializer(many=True,read_only=True)
    class Meta(EditionSerializer.Meta): fields=EditionSerializer.Meta.fields+['volumes']
class BookSerializer(serializers.ModelSerializer):
    text_available=serializers.BooleanField(read_only=True,default=False)
    author=AuthorSerializer(read_only=True)
    categories=CategorySerializer(many=True,read_only=True)
    class Meta: model=Book;fields=['id','title_ar','title_en','slug','author','categories','description','cover_url','text_available']
class BookDetailSerializer(BookSerializer):
    editions=EditionDetailSerializer(many=True,read_only=True)
    class Meta(BookSerializer.Meta): fields=BookSerializer.Meta.fields+['editions']
class BookmarkSerializer(serializers.ModelSerializer):
    user=serializers.HiddenField(default=serializers.CurrentUserDefault())
    class Meta: model=Bookmark;fields=['id','user','page','label','created_at'];read_only_fields=['created_at']
    def validate_page(self,page):
        if page.volume.edition.book.status!='published' or not page.volume.edition.verified: raise serializers.ValidationError('Unavailable book')
        return page
class NoteSerializer(serializers.ModelSerializer):
    user=serializers.HiddenField(default=serializers.CurrentUserDefault())
    class Meta: model=Note;fields=['id','user','page','text','selected_text','created_at'];read_only_fields=['created_at']
    def validate_page(self,page):
        if page.volume.edition.book.status!='published' or not page.volume.edition.verified: raise serializers.ValidationError('Unavailable book')
        return page

from .models import CatalogueEnquiry
class CatalogueEnquirySerializer(serializers.ModelSerializer):
    website=serializers.CharField(write_only=True,required=False,allow_blank=True)
    class Meta:
        model=CatalogueEnquiry
        fields=['id','subject','message','reference','email','website']
        read_only_fields=['id']
    def validate(self,data):
        if data.pop('website',''):raise serializers.ValidationError('Unable to submit.')
        if len(data.get('message','').strip())<10:raise serializers.ValidationError({'message':'Please provide at least 10 characters.'})
        return data
