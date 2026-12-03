"""Create the application's private PDF bucket once on its dedicated storage."""
import os

from django.conf import settings
from django.core.files.storage import default_storage
from django.core.management.base import BaseCommand, CommandError


class Command(BaseCommand):
    help = 'Check the configured S3 bucket, creating it if missing.'

    def handle(self, *args, **options):
        if os.environ.get('DJANGO_STORAGE_BACKEND') != 's3':
            self.stdout.write('Local filesystem storage selected.')
            return
        from botocore.exceptions import ClientError
        bucket = settings.STORAGES['default']['OPTIONS']['bucket_name']
        client = default_storage.connection.meta.client
        try:
            client.head_bucket(Bucket=bucket)
        except ClientError as exc:
            code = str(exc.response.get('Error', {}).get('Code', ''))
            if code not in ('404', 'NoSuchBucket', 'NotFound'):
                raise CommandError('Cannot access PDF storage; check the server storage credentials.') from exc
            # Neon creates private buckets by default. Never request public-read.
            client.create_bucket(Bucket=bucket)
            self.stdout.write('Private PDF bucket created.')
        else:
            self.stdout.write('PDF bucket is accessible.')
        acl = client.get_bucket_acl(Bucket=bucket)
        if any(
            grant.get('Grantee', {}).get('Type') == 'Group'
            for grant in acl.get('Grants', [])
        ):
            raise CommandError('PDF bucket must be private; public access would expose draft PDFs.')
