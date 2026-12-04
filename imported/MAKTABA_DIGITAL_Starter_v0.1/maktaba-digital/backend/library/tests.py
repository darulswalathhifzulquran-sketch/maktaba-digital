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
