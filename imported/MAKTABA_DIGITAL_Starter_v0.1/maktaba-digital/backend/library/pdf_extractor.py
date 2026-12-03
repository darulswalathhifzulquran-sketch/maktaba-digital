
import re
import subprocess
import pymupdf


def extract_native_text(page):
    return page.get_text("text").strip()


def needs_ocr(text):
    arabic_letters = re.findall(r"[\u0621-\u064A]", text)

    if len(arabic_letters) < 30:
        return True

    if "\ufffd" in text:
        return True

    if re.search(r"[\ue000-\uf8ff]", text):
        return True

    return False


def extract_ocr_text(page, dpi=300):
    pix = page.get_pixmap(
        dpi=dpi,
        colorspace=pymupdf.csGRAY,
        alpha=False
    )

    result = subprocess.run(
        [
            "tesseract",
            "stdin",
            "stdout",
            "-l",
            "ara",
            "--psm",
            "3"
        ],
        input=pix.tobytes("png"),
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        check=True,
        timeout=120
    )

    return result.stdout.decode("utf-8").strip()



def extract_pdf_pages(pdf_path, force_ocr=False, start_page=1, end_page=None):

    with pymupdf.open(pdf_path) as document:

        
        if end_page is None:
            end_page = len(document)

        if not 1 <= start_page <= end_page <= len(document):
            raise ValueError("Invalid PDF page range.")

        for index in range(start_page - 1, end_page):
            page = document[index]

            text = extract_native_text(page)
            method = "pymupdf"

            if force_ocr or needs_ocr(text):
                text = extract_ocr_text(page)
                method = "tesseract_ocr"

            yield {
                "pdf_page_number": index + 1,
                "text_ar": text,
                "extraction_method": method,
                "is_text_verified": False
            }
