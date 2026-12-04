import re
from django.db.models import Q
from .normalization import normalize_arabic

def text_query(value, fields, mode='all'):
    value=normalize_arabic(value[:250]).strip()
    if not value: return Q()
    def term_query(term):
        result=Q()
        for field in fields: result |= Q(**{field+'__icontains':term})
        return result
    if mode=='exact': return term_query(value.strip('"'))
    tokens=re.findall(r'[+-]?"[^"]+"|\S+',value)[:20]
    required=[]; optional=[]; excluded=[]
    for token in tokens:
        sign=token[:1]; term=token.lstrip('+-').strip('"')
        if not term: continue
        if sign=='-': excluded.append(term_query(term))
        elif sign=='+': required.append(term_query(term))
        else: optional.append(term_query(term))
    query=Q()
    if optional:
        combined=optional[0]
        for item in optional[1:]: combined=(combined|item) if mode=='any' else (combined&item)
        query &= combined
    for item in required: query &= item
    for item in excluded: query &= ~item
    return query

def century_filter(qs, value, prefix=''):
    if not value: return qs
    if not str(value).isdecimal() or not 1<=int(value)<=16: return qs.none()
    century=int(value)
    return qs.filter(**{prefix+'death_year_ah__gt':(century-1)*100,prefix+'death_year_ah__lte':century*100})
