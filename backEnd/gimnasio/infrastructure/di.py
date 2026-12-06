from .repositories import (
    DjangoClaseRepository,
    DjangoInscripcionRepository,
    DjangoInstructorRepository,
    DjangoPlanRepository,
    DjangoSocioRepository,
)


def get_plan_repository():
    return DjangoPlanRepository()


def get_instructor_repository():
    return DjangoInstructorRepository()


def get_socio_repository():
    return DjangoSocioRepository()


def get_clase_repository():
    return DjangoClaseRepository()


def get_inscripcion_repository():
    return DjangoInscripcionRepository()
