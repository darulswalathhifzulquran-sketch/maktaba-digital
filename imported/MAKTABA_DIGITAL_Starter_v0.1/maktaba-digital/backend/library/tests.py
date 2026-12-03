from django.test import SimpleTestCase
from .normalization import normalize_arabic
class ArabicNormalizationTests(SimpleTestCase):
    def test_diacritics_and_hamza(self):self.assertEqual(normalize_arabic('إِنَّ الْأَعْمَالَ'),'ان الاعمال')
    def test_alif_maqsura(self):self.assertEqual(normalize_arabic('عَلَى'),'علي')
