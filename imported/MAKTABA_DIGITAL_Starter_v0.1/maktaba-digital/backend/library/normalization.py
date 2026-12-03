import re,unicodedata
HARAKAT=re.compile(r'[\u064b-\u065f\u0670\u06d6-\u06ed]')
TATWEEL='\u0640'
def normalize_arabic(value):
    value=unicodedata.normalize('NFKC',value or '')
    value=HARAKAT.sub('',value).replace(TATWEEL,'')
    value=re.sub('[إأآٱ]','ا',value)
    value=value.replace('ى','ي')
    return ' '.join(value.split()).casefold()
