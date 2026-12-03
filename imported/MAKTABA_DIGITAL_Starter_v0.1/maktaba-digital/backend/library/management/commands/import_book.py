import json
from django.core.management.base import BaseCommand,CommandError
from django.db import transaction
from django.utils.text import slugify
from library.models import Author,Book,Edition,Volume,Chapter,Page
class Command(BaseCommand):
    help='Import book JSON as unpublished draft; human rights review required'
    def add_arguments(self,parser):parser.add_argument('json_file')
    @transaction.atomic
    def handle(self,*args,**opts):
        with open(opts['json_file'],encoding='utf-8') as fh: data=json.load(fh)
        required=['title_ar','author_ar','slug','edition','rights_note','pages']
        if any(not data.get(x) for x in required):raise CommandError('Missing required book fields')
        if not isinstance(data['pages'],list):raise CommandError('pages must be a list')
        if Book.objects.filter(slug=data['slug']).exists():raise CommandError('Book slug already exists; use a new slug')
        author,_=Author.objects.get_or_create(name_ar=data['author_ar'])
        book=Book.objects.create(title_ar=data['title_ar'],title_en=data.get('title_en',''),slug=data['slug'],author=author,status=Book.Status.DRAFT)
        edition=Edition.objects.create(book=book,name=data['edition'],rights_note=data['rights_note'],source_url=data.get('source_url',''),verified=False)
        volume_map={}
        for rec in data['pages']:
            vnum=int(rec['volume']);pnum=int(rec['number'])
            if vnum not in volume_map:volume_map[vnum]=Volume.objects.create(edition=edition,number=vnum)
            Page.objects.create(volume=volume_map[vnum],number=pnum,text_ar=rec['text_ar'])
        self.stdout.write(self.style.SUCCESS(f'Imported DRAFT book {book.slug} ({len(data["pages"])} pages). Review before publishing.'))
