from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from gimnasio.adaptadores.listado import armar_pagina
from gimnasio.adaptadores.permisos import AdministradorEscribeInstructorLee
from gimnasio.adaptadores.serializers.clase_serializer import (
    ClaseDetalleSerializer,
    ClaseEntradaSerializer,
    ClaseEstadoSerializer,
    ClaseSerializer,
)
from gimnasio.application.use_cases import (
    CambiarEstadoClaseUseCase,
    CrearClaseUseCase,
    EliminarClaseUseCase,
    ListarClasesUseCase,
    ListarInstructoresUseCase,
    ObtenerDetalleClaseUseCase,
)
from gimnasio.infrastructure.di import (
    get_clase_repository,
    get_inscripcion_repository,
    get_instructor_repository,
    get_plan_repository,
    get_socio_repository,
)


def _clase_a_dict(clase, instructor):
    return {
        "id": clase.id,
        "nombre": clase.nombre,
        "descripcion": clase.descripcion,
        "fecha_hora": clase.fecha_hora,
        "cupo_maximo": clase.cupo_maximo,
        "estado": clase.estado,
        "instructor": {"id": instructor.id, "nombre": instructor.nombre} if instructor else None,
    }


def _detalle(clase_id):
    datos = ObtenerDetalleClaseUseCase(
        get_clase_repository(),
        get_instructor_repository(),
        get_inscripcion_repository(),
        get_socio_repository(),
    ).ejecutar(clase_id)
    salida = _clase_a_dict(datos["clase"], datos["instructor"])
    salida["inscripciones"] = [
        {
            "socio_id": item["inscripcion"].socio_id,
            "socio_nombre": item["socio"].nombre if item["socio"] else None,
            "asistio": item["inscripcion"].asistio,
            "fecha_inscripcion": item["inscripcion"].fecha_inscripcion,
        }
        for item in datos["inscripciones"]
    ]
    salida["inscritos"] = len(salida["inscripciones"])
    return ClaseDetalleSerializer(salida).data


class ClaseListCreateView(APIView):
    permission_classes = [AdministradorEscribeInstructorLee]

    def get(self, request):
        clases = ListarClasesUseCase(get_clase_repository()).ejecutar()
        instructores = {i.id: i for i in ListarInstructoresUseCase(get_instructor_repository()).ejecutar()}
        pagina = armar_pagina(
            request,
            clases,
            serializar=lambda c: ClaseSerializer(_clase_a_dict(c, instructores.get(c.instructor_id))).data,
            buscar=("nombre", "descripcion"),
            filtros=("estado", "instructor_id"),
        )
        return Response(pagina, status=status.HTTP_200_OK)

    def post(self, request):
        serializer = ClaseEntradaSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        datos = dict(serializer.validated_data)
        socio_ids = datos.pop("socio_ids", [])
        clase = CrearClaseUseCase(
            get_clase_repository(),
            get_instructor_repository(),
            get_socio_repository(),
            get_plan_repository(),
            get_inscripcion_repository(),
        ).ejecutar(datos, socio_ids)
        return Response(_detalle(clase.id), status=status.HTTP_201_CREATED)


class ClaseDetailView(APIView):
    permission_classes = [AdministradorEscribeInstructorLee]

    def get(self, request, clase_id):
        return Response(_detalle(clase_id), status=status.HTTP_200_OK)

    def put(self, request, clase_id):
        serializer = ClaseEstadoSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        CambiarEstadoClaseUseCase(get_clase_repository()).ejecutar(
            clase_id, serializer.validated_data["estado"]
        )
        return Response(_detalle(clase_id), status=status.HTTP_200_OK)

    patch = put

    def delete(self, request, clase_id):
        EliminarClaseUseCase(get_clase_repository()).ejecutar(clase_id)
        return Response(status=status.HTTP_204_NO_CONTENT)
