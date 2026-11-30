from django.conf import settings
from django.contrib.auth import authenticate
from django.middleware.csrf import get_token
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import ensure_csrf_cookie
from rest_framework import serializers, status
from rest_framework.authentication import TokenAuthentication
from rest_framework.authtoken.models import Token
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from gimnasio_project.autenticacion import CookieTokenAuthentication


def rol_de(user):
    if user.is_superuser or user.groups.filter(name="administrador").exists():
        return "administrador"
    if user.groups.filter(name="instructor").exists():
        return "instructor"
    return None


def datos_usuario(user):
    return {"id": user.id, "usuario": user.username, "rol": rol_de(user)}


class LoginSerializer(serializers.Serializer):
    usuario = serializers.CharField(max_length=150)
    password = serializers.CharField(max_length=128, write_only=True)


@method_decorator(ensure_csrf_cookie, name="dispatch")
class CsrfView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    def get(self, request):
        return Response({"csrfToken": get_token(request)})


class LoginView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = authenticate(
            request,
            username=serializer.validated_data["usuario"],
            password=serializer.validated_data["password"],
        )
        if user is None:
            return Response(
                {"detail": "Usuario o contraseña incorrectos"},
                status=status.HTTP_400_BAD_REQUEST,
            )
        token, _ = Token.objects.get_or_create(user=user)
        response = Response(datos_usuario(user), status=status.HTTP_200_OK)
        cookie = settings.AUTH_COOKIE
        response.set_cookie(
            cookie["NAME"],
            token.key,
            max_age=cookie["MAX_AGE"],
            path=cookie["PATH"],
            samesite=cookie["SAMESITE"],
            secure=cookie["SECURE"],
            httponly=True,
        )
        return response


class MeView(APIView):
    authentication_classes = [CookieTokenAuthentication, TokenAuthentication]
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(datos_usuario(request.user), status=status.HTTP_200_OK)


class LogoutView(APIView):
    authentication_classes = [CookieTokenAuthentication, TokenAuthentication]
    permission_classes = [IsAuthenticated]

    def post(self, request):
        Token.objects.filter(user=request.user).delete()
        response = Response(status=status.HTTP_204_NO_CONTENT)
        cookie = settings.AUTH_COOKIE
        response.delete_cookie(cookie["NAME"], path=cookie["PATH"])
        return response
