from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from gimnasio.adaptadores.listado import armar_pagina
from gimnasio.adaptadores.permisos import AdministradorEscribeInstructorLee, AdministradorOInstructor
from gimnasio.adaptadores.permisos_inscripcion import (
    exigir_administrador,
    exigir_puede_marcar_asistencia,
)
from gimnasio.adaptadores.serializers.inscripcion_serializer import (
    AsistenciaSerializer,
    InscripcionEntradaSerializer,
    InscripcionSerializer,
)
from gimnasio.application.use_cases import (
    DesinscribirSocioUseCase,
    InscribirSocioUseCase,
    ListarClasesUseCase,
    ListarInscripcionesUseCase,
    ListarSociosUseCase,
    MarcarAsistenciaUseCase,
)
from gimnasio.infrastructure.di import (
    get_clase_repository,
    get_inscripcion_repository,
    get_plan_repository,
    get_socio_repository,
)


def _referencias():
    clases = {c.id: c for c in ListarClasesUseCase(get_clase_repository()).ejecutar()}
    socios = {s.id: s for s in ListarSociosUseCase(get_socio_repository()).ejecutar()}
    return clases, socios


def _inscripcion_a_dict(inscripcion, clases, socios):
    clase = clases.get(inscripcion.clase_id)
    socio = socios.get(inscripcion.socio_id)
    return {
        "clase": (
            {"id": clase.id, "nombre": clase.nombre, "fecha_hora": clase.fecha_hora, "estado": clase.estado}
            if clase
            else None
        ),
        "socio": {"id": socio.id, "nombre": socio.nombre} if socio else None,
        "fecha_inscripcion": inscripcion.fecha_inscripcion,
        "asistio": inscripcion.asistio,
    }


class InscripcionListCreateView(APIView):
    permission_classes = [AdministradorEscribeInstructorLee]

    def get(self, request):
        inscripciones = ListarInscripcionesUseCase(get_inscripcion_repository()).ejecutar()
        clases, socios = _referencias()
        pagina = armar_pagina(
            request,
            inscripciones,
            serializar=lambda i: InscripcionSerializer(_inscripcion_a_dict(i, clases, socios)).data,
            filtros=("clase_id", "socio_id", "asistio"),
        )
        return Response(pagina, status=status.HTTP_200_OK)

    def post(self, request):
        serializer = InscripcionEntradaSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        inscripcion = InscribirSocioUseCase(
            get_inscripcion_repository(),
            get_clase_repository(),
            get_socio_repository(),
            get_plan_repository(),
        ).ejecutar(serializer.validated_data["clase_id"], serializer.validated_data["socio_id"])
        clases, socios = _referencias()
        return Response(
            InscripcionSerializer(_inscripcion_a_dict(inscripcion, clases, socios)).data,
            status=status.HTTP_201_CREATED,
        )


class InscripcionDetailView(APIView):
    permission_classes = [AdministradorOInstructor]

    def patch(self, request, clase_id, socio_id):
        serializer = AsistenciaSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        exigir_puede_marcar_asistencia(request.user, clase_id)
        inscripcion = MarcarAsistenciaUseCase(get_inscripcion_repository()).ejecutar(
            clase_id, socio_id, serializer.validated_data["asistio"]
        )
        clases, socios = _referencias()
        return Response(
            InscripcionSerializer(_inscripcion_a_dict(inscripcion, clases, socios)).data,
            status=status.HTTP_200_OK,
        )

    def delete(self, request, clase_id, socio_id):
        exigir_administrador(request.user, "Solo el administrador puede quitar una inscripción")
        DesinscribirSocioUseCase(get_inscripcion_repository()).ejecutar(clase_id, socio_id)
        return Response(status=status.HTTP_204_NO_CONTENT)
