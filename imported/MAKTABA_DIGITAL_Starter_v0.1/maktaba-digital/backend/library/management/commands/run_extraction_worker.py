
import time

from django.core.management.base import BaseCommand
from django.db import close_old_connections

from library.models import ExtractionJob
from library.extraction_worker import process_extraction_job


class Command(BaseCommand):

    help = "Run the MAKTABA DIGITAL extraction worker"

    def handle(self, *args, **options):

        self.stdout.write(
            self.style.SUCCESS(
                "MAKTABA DIGITAL OCR Worker Started"
            )
        )

        try:
            while True:

                close_old_connections()

                job = ExtractionJob.objects.filter(
                    status="pending"
                ).order_by("created_at", "id").first()

                if job:
                    self.stdout.write(
                        f"Processing Job {job.id}"
                    )

                    process_extraction_job(job.id)

                    job.refresh_from_db()

                    self.stdout.write(
                        f"Job {job.id}: {job.status}"
                    )

                else:
                    time.sleep(5)

        except KeyboardInterrupt:
            self.stdout.write(
                "OCR Worker Stopped"
            )

        finally:
            close_old_connections()
