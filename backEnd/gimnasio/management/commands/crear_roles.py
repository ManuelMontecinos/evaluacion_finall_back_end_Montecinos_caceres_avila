from getpass import getpass

from django.contrib.auth.models import Group, Permission, User
from django.core.management.base import BaseCommand, CommandError

USUARIO_ADMIN = "admin_gym"
USUARIO_INSTRUCTOR = "cvargas"

PERMISOS_INSTRUCTOR = [
    "view_clase",
    "view_inscripcion",
    "change_inscripcion",
    "view_socio",
    "view_plan",
    "view_instructor",
]


class Command(BaseCommand):
    help = "Crea los grupos administrador e instructor y un usuario de prueba por rol"

    def handle(self, *args, **options):
        permisos = Permission.objects.filter(content_type__app_label="gimnasio")
        if not permisos.exists():
            raise CommandError("No hay permisos de gimnasio: ejecuta python manage.py migrate")

        administrador, _ = Group.objects.get_or_create(name="administrador")
        administrador.permissions.set(permisos)

        instructor, _ = Group.objects.get_or_create(name="instructor")
        instructor.permissions.set(permisos.filter(codename__in=PERMISOS_INSTRUCTOR))

        self.crear_usuario(USUARIO_ADMIN, administrador)
        self.crear_usuario(USUARIO_INSTRUCTOR, instructor)
        self.stdout.write(self.style.SUCCESS("Grupos y usuarios listos"))

    def crear_usuario(self, username, grupo):
        user, creado = User.objects.get_or_create(username=username)
        if creado:
            user.set_password(getpass(f"Contraseña para {username}: "))
            user.save()
        user.groups.set([grupo])
        estado = "creado" if creado else "ya existía"
        self.stdout.write(f"Usuario {username} {estado} en el grupo {grupo.name}")
