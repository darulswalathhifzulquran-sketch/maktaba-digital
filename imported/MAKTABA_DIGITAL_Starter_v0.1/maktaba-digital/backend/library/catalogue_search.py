import re
from django.db.models import Q
from rest_framework.exceptions import ValidationError
from .normalization import normalize_arabic

def text_query(value, fields, mode='all'):
    value=normalize_arabic(value[:250]).strip()
    def term_query(term):
        result=Q()
        for field in fields:result |= Q(**{field+'__icontains':term})
        return result
    if not value:return Q()
    if mode=='exact':return term_query(value.strip('"'))
    tokens=re.findall(r'[+-]|\(|\)|"[^"]*"|[^\s()+\-"]+',value)
    if len(tokens)>60:raise ValidationError({'q':'Search is too complex.'})
    pos=0
    def group(depth=0,inner=False):
        nonlocal pos
        if depth>5:raise ValidationError({'q':'Too many nested groups.'})
        required=[];optional=[];excluded=[]
        while pos<len(tokens):
            if tokens[pos]==')':
                if not inner:raise ValidationError({'q':'Unexpected closing parenthesis.'})
                pos+=1;break
            sign=''
            if tokens[pos] in ['+','-']:
                sign=tokens[pos];pos+=1
                if pos>=len(tokens):raise ValidationError({'q':'Missing search term.'})
            token=tokens[pos];pos+=1
            if token=='(':item=group(depth+1,True)
            elif token==')':raise ValidationError({'q':'Missing search term.'})
            else:
                term=token.strip('"')
                if not term:continue
                item=term_query(term)
            (required if sign=='+' else excluded if sign=='-' else optional).append(item)
        else:
            if inner:raise ValidationError({'q':'Unclosed parenthesis.'})
        result=Q()
        if optional:
            merged=optional[0]
            for item in optional[1:]:merged=(merged|item) if inner or mode=='any' else merged&item
            result &= merged
        for item in required:result &= item
        for item in excluded:result &= ~item
        return result
    return group()

def values_list(value,numeric=False):
    values=[s.strip() for s in str(value or '').split(',') if s.strip()]
    if len(values)>50 or numeric and any(not v.isdecimal() for v in values):raise ValidationError({'scope':'Invalid search scope.'})
    return values

def century_filter(qs,value,prefix=''):
    if not value:return qs
    centuries=values_list(value,True)
    if not centuries or any(not 1<=int(c)<=16 for c in centuries):return qs.none()
    query=Q()
    for c in centuries:
        n=int(c);query|=Q(**{prefix+'death_year_ah__gt':(n-1)*100,prefix+'death_year_ah__lte':n*100})
    return qs.filter(query)
