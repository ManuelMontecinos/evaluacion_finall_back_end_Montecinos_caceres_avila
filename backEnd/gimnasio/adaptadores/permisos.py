from rest_framework.permissions import SAFE_METHODS, BasePermission

from gimnasio.adaptadores.roles import rol_de


class SoloAdministrador(BasePermission):
    message = "Solo el administrador puede realizar esta acción"

    def has_permission(self, request, view):
        return rol_de(request.user) == "administrador"


class AdministradorOInstructor(BasePermission):
    message = "Tu rol no tiene acceso a este recurso"

    def has_permission(self, request, view):
        return rol_de(request.user) in ("administrador", "instructor")


class AdministradorEscribeInstructorLee(BasePermission):
    message = "Tu rol solo puede consultar este recurso"

    def has_permission(self, request, view):
        rol = rol_de(request.user)
        if rol == "administrador":
            return True
        return rol == "instructor" and request.method in SAFE_METHODS
