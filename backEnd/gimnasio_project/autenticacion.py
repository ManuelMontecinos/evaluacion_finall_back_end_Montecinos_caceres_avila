from django.conf import settings
from rest_framework import exceptions
from rest_framework.authentication import TokenAuthentication, CSRFCheck


class CookieTokenAuthentication(TokenAuthentication):

    def authenticate(self, request):
        token = request.COOKIES.get(settings.AUTH_COOKIE["NAME"])
        if not token:
            return None
        user, auth = self.authenticate_credentials(token)
        self.enforce_csrf(request)
        return user, auth

    def enforce_csrf(self, request):
        check = CSRFCheck(lambda req: None)
        check.process_request(request)
        razon = check.process_view(request, None, (), {})
        if razon:
            raise exceptions.PermissionDenied(f"CSRF Failed: {razon}")
