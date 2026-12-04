from django.test import SimpleTestCase
from .normalization import normalize_arabic
class ArabicNormalizationTests(SimpleTestCase):
    def test_diacritics_and_hamza(self):self.assertEqual(normalize_arabic('إِنَّ الْأَعْمَالَ'),'ان الاعمال')
    def test_alif_maqsura(self):self.assertEqual(normalize_arabic('عَلَى'),'علي')


from django.test import override_settings
from unittest.mock import patch
from rest_framework.test import APIRequestFactory
from .pdf_import import PDFImportAPIView

class ImportAccessTests(SimpleTestCase):
    def test_import_disabled_without_key(self):
        with patch.dict("os.environ", {"MAKTABA_IMPORT_KEY":""}):
            response=PDFImportAPIView.as_view()(APIRequestFactory().post("/import", {}))
        self.assertEqual(response.status_code,403)
    def test_wrong_key_is_rejected(self):
        with patch.dict("os.environ", {"MAKTABA_IMPORT_KEY":"private-test-key"}):
            response=PDFImportAPIView.as_view()(APIRequestFactory().post("/import", {}, HTTP_AUTHORIZATION="Bearer wrong"))
        self.assertEqual(response.status_code,403)
    def test_non_pdf_rejected_before_storage(self):
        from django.core.files.uploadedfile import SimpleUploadedFile
        with patch.dict("os.environ", {"MAKTABA_IMPORT_KEY":"private-test-key"}):
            request=APIRequestFactory().post("/import", {"title":"Test","pdf":SimpleUploadedFile("fake.pdf", b"not a pdf")},format="multipart",HTTP_AUTHORIZATION="Bearer private-test-key")
            response=PDFImportAPIView.as_view()(request)
        self.assertEqual(response.status_code,400)


from .pdf_ranges import byte_range
class PDFRangeTests(SimpleTestCase):
    def test_full_and_partial(self):
        self.assertIsNone(byte_range(None,100))
        self.assertEqual(byte_range("bytes=10-19",100),(10,19))
        self.assertEqual(byte_range("bytes=90-200",100),(90,99))
        self.assertEqual(byte_range("bytes=-10",100),(90,99))
    def test_invalid_and_unsatisfiable(self):
        for value in ["bytes=100-", "bytes=30-20", "bytes=0-1,4-5", "bytes=-0", "bytes=-"]:
            with self.assertRaises(ValueError): byte_range(value,100)


from django.test import TestCase
from rest_framework.test import APIClient
from .models import Category, Author, Book
class SubjectCollectionTests(TestCase):
    def test_parent_contains_children_and_academic_excludes_devotional(self):
        parent=Category.objects.create(name_ar="Devotional",slug="awrad")
        child=Category.objects.create(name_ar="Mawlid",slug="awrad-mawlid",parent=parent)
        author=Author.objects.create(name_ar="Test")
        devotional=Book.objects.create(title_ar="Mawlid",slug="test-mawlid",author=author,status="published")
        devotional.categories.add(child)
        academic=Book.objects.create(title_ar="Fiqh",slug="test-fiqh",author=author,status="published")
        client=APIClient()
        response=client.get('/api/v1/books/',{'category':'awrad'})
        self.assertEqual([b['slug'] for b in response.data['results']],['test-mawlid'])
        response=client.get('/api/v1/books/',{'collection':'academic'})
        self.assertEqual([b['slug'] for b in response.data['results']],['test-fiqh'])

class AuthorCatalogueTests(TestCase):
    def test_author_filter_only_returns_published_related_kithabs(self):
        a=Author.objects.create(name_ar='Author one')
        b=Author.objects.create(name_ar='Author two')
        for author,slug,status in [(a,'one','published'),(a,'draft','draft'),(b,'two','published')]:
            Book.objects.create(title_ar=slug,slug=slug,author=author,status=status)
        client=APIClient()
        result=client.get('/api/v1/books/',{'author':a.pk})
        self.assertEqual([item['slug'] for item in result.data['results']],['one'])
        self.assertEqual(client.get('/api/v1/books/',{'author':'invalid'}).data['count'],0)
    def test_unknown_and_quran_are_not_listed_as_authors(self):
        for i,name in enumerate(['غير محدد في بيانات النسخة','كلام الله تعالى','Known author']):
            author=Author.objects.create(name_ar=name)
            Book.objects.create(title_ar=name,slug=f'author-{i}',author=author,status='published')
        result=APIClient().get('/api/v1/authors/')
        self.assertNotIn('غير محدد في بيانات النسخة',[item['name_ar'] for item in result.data['results']])
        self.assertNotIn('كلام الله تعالى',[item['name_ar'] for item in result.data['results']])
        self.assertEqual(APIClient().get('/api/v1/authors/',{'q':'Known author'}).data['count'],1)


class AdvancedCatalogueTests(TestCase):
    def setUp(self):
        self.author=Author.objects.create(name_ar='الإمام المُجرّب',death_year_ah=650)
        self.book=Book.objects.create(title_ar='أَحْكَامُ الصلاة',slug='advanced-test',author=self.author,status='published')
    def test_arabic_normalization_and_century_scopes(self):
        client=APIClient()
        self.assertEqual(client.get('/api/v1/books/',{'q':'احكام الصلاة','century':'7'}).data['count'],1)
        self.assertEqual(client.get('/api/v1/books/',{'q':'احكام الصلاة','century':'8'}).data['count'],0)
        self.assertEqual(client.get('/api/v1/authors/',{'q':'الامام المجرب','available':'1'}).data['count'],1)
        self.assertEqual(client.get('/api/v1/books/',{'q':'احكام -الصلاة'}).data['count'],0)
        self.assertEqual(client.get('/api/v1/books/',{'q':'الصلاة زكاة','mode':'any'}).data['count'],1)
    def test_unavailable_pdf_and_unverified_text_are_excluded(self):
        from .models import Edition,Volume,Page
        edition=Edition.objects.create(book=self.book,name='Edition',rights_note='Test',verified=True)
        volume=Volume.objects.create(edition=edition,number=1)
        page=Page.objects.create(volume=volume,number=1,text_ar='نص تجريبي للصلاة',is_text_verified=False)
        client=APIClient()
        self.assertEqual(client.get('/api/v1/books/',{'q':'احكام','pdf':'1'}).data['count'],0)
        volume.pdf_file='test/reading-copy.pdf';volume.save()
        edition.verified=False;edition.save()
        self.assertEqual(client.get('/api/v1/books/',{'q':'احكام','pdf':'1'}).data['count'],1)
        edition.verified=True;edition.save()
        self.assertEqual(client.get('/api/v1/search/',{'q':'نص تجريبي'}).data['count'],0)
        page.is_text_verified=True;page.save()
        self.assertEqual(client.get('/api/v1/search/',{'q':'نص تجريبي','author':self.author.pk}).data['count'],1)
        self.assertEqual(client.get('/api/v1/search/',{'q':'نص تجريبي','author':'invalid'}).data['count'],0)
    def test_directory_supports_authors_without_local_books(self):
        Author.objects.create(name_ar='Directory only researcher',death_year_ah=800)
        client=APIClient()
        self.assertEqual(client.get('/api/v1/authors/',{'q':'Directory only'}).data['count'],1)
        self.assertEqual(client.get('/api/v1/authors/',{'q':'Directory only','available':'1'}).data['count'],0)
