
import pymupdf

from django.db import transaction
from django.utils import timezone

from .models import ExtractionJob, Volume, Page
from .pdf_extractor import extract_pdf_pages


def process_extraction_job(job_id):

    with transaction.atomic():
        job = ExtractionJob.objects.select_for_update().get(
            pk=job_id
        )

        if job.status != "pending":
            return

        job.status = "processing"
        job.error_message = ""
        job.save()

    try:
        volume = job.volume

        if not volume.pdf_file:
            raise ValueError("No PDF uploaded.")

        pdf_name = volume.pdf_file.name

        with pymupdf.open(volume.pdf_file.path) as document:
            job.total_pages = len(document)

        job.processed_pages = 0
        job.save()

        for data in extract_pdf_pages(
            volume.pdf_file.path,
            force_ocr=job.force_ocr
        ):

            page_number = data["pdf_page_number"]

            with transaction.atomic():

                current_volume = Volume.objects.select_for_update().get(
                    pk=volume.pk
                )

                if current_volume.pdf_file.name != pdf_name:
                    raise ValueError("PDF changed during extraction.")

                page, created = Page.objects.get_or_create(
                    volume=current_volume,
                    number=page_number,
                    defaults={
                        "display_label": str(page_number),
                        "pdf_page_number": page_number,
                        "text_ar": data["text_ar"],
                        "extraction_method": data["extraction_method"],
                        "is_text_verified": False,
                    }
                )

                if not created and page.pdf_page_number != page_number:
                    raise ValueError("Existing page mapping conflict.")

                job.processed_pages = page_number
                job.save(
                    update_fields=[
                        "processed_pages",
                        "updated_at"
                    ]
                )

            print(
                f"Job {job.id}: Page "
                f"{page_number}/{job.total_pages}",
                flush=True
            )

        job.status = "completed"
        job.save()

    except Exception as exc:

        ExtractionJob.objects.filter(pk=job_id).update(
            status="failed",
            error_message=str(exc),
            updated_at=timezone.now()
        )
