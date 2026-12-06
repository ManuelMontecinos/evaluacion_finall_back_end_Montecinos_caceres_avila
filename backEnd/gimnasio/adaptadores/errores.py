from django.db import IntegrityError
from rest_framework import status
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from rest_framework.views import exception_handler

from gimnasio.application.exceptions import (
    DuplicadoError,
    EmailDuplicadoError,
    NoEncontradoError,
    PlanDuplicadoError,
    ReglaNegocioError,
    RutDuplicadoError,
    UsuarioDuplicadoError,
)

CAMPO_DUPLICADO = {
    PlanDuplicadoError: "nombre",
    RutDuplicadoError: "rut",
    EmailDuplicadoError: "email",
    UsuarioDuplicadoError: "usuario",
}


def manejar_excepcion(exc, context):
    if isinstance(exc, NoEncontradoError):
        return Response({"detail": str(exc)}, status=status.HTTP_404_NOT_FOUND)

    if isinstance(exc, DuplicadoError):
        cuerpo = {"detail": str(exc)}
        campo = CAMPO_DUPLICADO.get(type(exc))
        if campo:
            cuerpo["campo"] = campo
        return Response(cuerpo, status=status.HTTP_409_CONFLICT)

    if isinstance(exc, ReglaNegocioError):
        return Response({"detail": str(exc)}, status=status.HTTP_409_CONFLICT)

    if isinstance(exc, IntegrityError):
        return Response(
            {"detail": "El dato choca con una restricción de la base de datos"},
            status=status.HTTP_409_CONFLICT,
        )

    response = exception_handler(exc, context)
    if response is not None and isinstance(exc, ValidationError):
        response.data = {"detail": "Datos inválidos", "errors": response.data}
    return response
