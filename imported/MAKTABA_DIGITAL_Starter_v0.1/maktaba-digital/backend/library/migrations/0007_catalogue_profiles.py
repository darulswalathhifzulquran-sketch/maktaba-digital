import json
from pathlib import Path
from django.db import migrations
from library.normalization import normalize_arabic

def populate(apps,schema_editor):
    Author=apps.get_model('library','Author');Book=apps.get_model('library','Book')
    rows=json.loads((Path(__file__).resolve().parent.parent/'data'/'scholars.json').read_text())
    for row in rows:
        values={k:v for k,v in row.items() if k not in ('shamela_id','existing_id','name_ar')}
        if row['existing_id']:
            obj=Author.objects.filter(pk=row['existing_id'],name_ar=row['name_ar']).first()
        else: obj=Author.objects.filter(source_url=row['source_url']).first() or Author.objects.filter(name_ar=row['name_ar']).first()
        if obj is None: obj=Author(name_ar=row['name_ar'])
        for k,v in values.items():setattr(obj,k,v)
        obj.save()
    for a in Author.objects.all().iterator():
        a.search_name=normalize_arabic(a.name_ar+' '+a.name_en+' '+a.full_name);a.save(update_fields=['search_name'])
    for b in Book.objects.all().iterator():
        b.search_title=normalize_arabic(b.title_ar+' '+b.title_en);b.save(update_fields=['search_title'])
class Migration(migrations.Migration):
    dependencies=[('library','0006_author_birth_year_ah_author_full_name_and_more')]
    operations=[migrations.RunPython(populate,migrations.RunPython.noop)]
