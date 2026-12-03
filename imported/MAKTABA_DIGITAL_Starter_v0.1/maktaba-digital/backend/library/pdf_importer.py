
from django.db import transaction

from .models import Volume, Page
from .pdf_extractor import extract_pdf_pages


def import_pdf_volume(volume_id, force_ocr=False, start_page=1, end_page=None):

    volume = Volume.objects.get(pk=volume_id)

    if not volume.pdf_file:
        raise ValueError("No PDF uploaded for this volume.")

    created_count = 0
    skipped_count = 0

    
    for data in extract_pdf_pages(
        volume.pdf_file.path,
        force_ocr=force_ocr,
        start_page=start_page,
        end_page=end_page
    ):

    

        page_number = data["pdf_page_number"]

        with transaction.atomic():

            Volume.objects.select_for_update().get(
                pk=volume_id
            )

            existing_page = Page.objects.filter(
                volume=volume,
                number=page_number
            ).first()

            if existing_page:
                skipped_count += 1
                continue

            Page.objects.create(
                volume=volume,
                number=page_number,
                display_label=str(page_number),
                pdf_page_number=page_number,
                text_ar=data["text_ar"],
                extraction_method=data["extraction_method"],
                is_text_verified=False
            )

            created_count += 1

            print(f"Imported PDF page {page_number}", flush=True)


    return {
        "volume_id": volume_id,
        "created": created_count,
        "skipped": skipped_count
    }
