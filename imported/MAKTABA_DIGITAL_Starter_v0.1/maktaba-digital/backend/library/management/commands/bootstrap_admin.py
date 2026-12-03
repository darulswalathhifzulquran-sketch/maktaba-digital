"""Create the first administrator without requiring a paid hosting shell."""
import os

from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.core.management.base import BaseCommand, CommandError


class Command(BaseCommand):
    help = 'Create the first superuser from server-only environment variables.'

    def handle(self, *args, **options):
        user_model = get_user_model()
        if user_model.objects.filter(is_superuser=True).exists():
            self.stdout.write('Administrator already exists; no account changed.')
            return
        password = os.environ.get('DJANGO_SUPERUSER_PASSWORD')
        if not password:
            self.stdout.write('No bootstrap password configured; use createsuperuser locally.')
            return
        username = os.environ.get('DJANGO_SUPERUSER_USERNAME', 'admin')
        if user_model.objects.filter(username=username).exists():
            raise CommandError('Bootstrap username is already in use; choose a different username.')
        user = user_model(username=username)
        try:
            validate_password(password, user)
        except ValidationError:
            raise CommandError('Bootstrap password does not meet Django password requirements.')
        user_model.objects.create_superuser(username=username, password=password)
        self.stdout.write(self.style.SUCCESS('Initial administrator created. Password was not logged.'))
