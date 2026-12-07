from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from gimnasio.adaptadores.listado import armar_pagina
from gimnasio.adaptadores.permisos import AdministradorEscribeInstructorLee
from gimnasio.adaptadores.serializers.socio_serializer import SocioEntradaSerializer, SocioSerializer
from gimnasio.application.use_cases import (
    ActualizarSocioUseCase,
    CrearSocioUseCase,
    EliminarSocioUseCase,
    ListarPlanesUseCase,
    ListarSociosUseCase,
    ObtenerSocioUseCase,
)
from gimnasio.infrastructure.di import get_plan_repository, get_socio_repository


def _planes_por_id():
    return {p.id: p for p in ListarPlanesUseCase(get_plan_repository()).ejecutar()}


def socio_con_plan(socio, planes):
    plan = planes.get(socio.plan_id)
    return {
        "id": socio.id,
        "rut": socio.rut,
        "nombre": socio.nombre,
        "email": socio.email,
        "telefono": socio.telefono,
        "plan": {"id": plan.id, "nombre": plan.nombre} if plan else None,
        "fecha_vencimiento": socio.fecha_vencimiento,
        "activo": socio.activo,
        "fecha_registro": socio.fecha_registro,
    }


class SocioListCreateView(APIView):
    permission_classes = [AdministradorEscribeInstructorLee]

    def get(self, request):
        socios = ListarSociosUseCase(get_socio_repository()).ejecutar()
        planes = _planes_por_id()
        pagina = armar_pagina(
            request,
            socios,
            serializar=lambda s: SocioSerializer(socio_con_plan(s, planes)).data,
            buscar=("nombre", "rut", "email"),
            filtros=("plan_id", "activo"),
        )
        return Response(pagina, status=status.HTTP_200_OK)

    def post(self, request):
        serializer = SocioEntradaSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        socio = CrearSocioUseCase(get_socio_repository(), get_plan_repository()).ejecutar(
            serializer.validated_data
        )
        return Response(SocioSerializer(socio_con_plan(socio, _planes_por_id())).data, status=status.HTTP_201_CREATED)


class SocioDetailView(APIView):
    permission_classes = [AdministradorEscribeInstructorLee]

    def get(self, request, socio_id):
        socio = ObtenerSocioUseCase(get_socio_repository()).ejecutar(socio_id)
        return Response(SocioSerializer(socio_con_plan(socio, _planes_por_id())).data, status=status.HTTP_200_OK)

    def put(self, request, socio_id):
        serializer = SocioEntradaSerializer(data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        socio = ActualizarSocioUseCase(get_socio_repository(), get_plan_repository()).ejecutar(
            socio_id, serializer.validated_data
        )
        return Response(SocioSerializer(socio_con_plan(socio, _planes_por_id())).data, status=status.HTTP_200_OK)

    patch = put

    def delete(self, request, socio_id):
        EliminarSocioUseCase(get_socio_repository()).ejecutar(socio_id)
        return Response(status=status.HTTP_204_NO_CONTENT)
