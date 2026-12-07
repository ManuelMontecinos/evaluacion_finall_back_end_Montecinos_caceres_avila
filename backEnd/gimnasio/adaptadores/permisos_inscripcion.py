from rest_framework.exceptions import PermissionDenied

from gimnasio.adaptadores.roles import rol_de
from gimnasio.application.use_cases import ObtenerClaseUseCase, ObtenerInstructorUseCase
from gimnasio.infrastructure.di import get_clase_repository, get_instructor_repository


def exigir_administrador(user, mensaje="Solo el administrador puede realizar esta acción"):
    if rol_de(user) != "administrador":
        raise PermissionDenied(mensaje)


def exigir_puede_marcar_asistencia(user, clase_id):
    rol = rol_de(user)
    if rol == "administrador":
        return
    if rol == "instructor":
        clase = ObtenerClaseUseCase(get_clase_repository()).ejecutar(clase_id)
        instructor = ObtenerInstructorUseCase(get_instructor_repository()).ejecutar(clase.instructor_id)
        if instructor.usuario == user.username:
            return
    raise PermissionDenied("Solo puedes marcar la asistencia de tus propias clases")
