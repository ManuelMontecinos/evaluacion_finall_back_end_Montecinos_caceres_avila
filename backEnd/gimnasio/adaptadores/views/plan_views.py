from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from gimnasio.adaptadores.listado import armar_pagina
from gimnasio.adaptadores.permisos import AdministradorEscribeInstructorLee
from gimnasio.adaptadores.serializers.plan_serializer import PlanEntradaSerializer, PlanSerializer
from gimnasio.application.use_cases import (
    ActualizarPlanUseCase,
    CrearPlanUseCase,
    EliminarPlanUseCase,
    ListarPlanesUseCase,
    ObtenerPlanUseCase,
)
from gimnasio.infrastructure.di import get_plan_repository


class PlanListCreateView(APIView):
    permission_classes = [AdministradorEscribeInstructorLee]

    def get(self, request):
        planes = ListarPlanesUseCase(get_plan_repository()).ejecutar()
        pagina = armar_pagina(
            request,
            planes,
            serializar=lambda p: PlanSerializer(p).data,
            buscar=("nombre", "descripcion"),
            filtros=("clases_por_semana",),
        )
        return Response(pagina, status=status.HTTP_200_OK)

    def post(self, request):
        serializer = PlanEntradaSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        plan = CrearPlanUseCase(get_plan_repository()).ejecutar(serializer.validated_data)
        return Response(PlanSerializer(plan).data, status=status.HTTP_201_CREATED)


class PlanDetailView(APIView):
    permission_classes = [AdministradorEscribeInstructorLee]

    def get(self, request, plan_id):
        plan = ObtenerPlanUseCase(get_plan_repository()).ejecutar(plan_id)
        return Response(PlanSerializer(plan).data, status=status.HTTP_200_OK)

    def put(self, request, plan_id):
        serializer = PlanEntradaSerializer(data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        plan = ActualizarPlanUseCase(get_plan_repository()).ejecutar(plan_id, serializer.validated_data)
        return Response(PlanSerializer(plan).data, status=status.HTTP_200_OK)

    patch = put

    def delete(self, request, plan_id):
        EliminarPlanUseCase(get_plan_repository()).ejecutar(plan_id)
        return Response(status=status.HTTP_204_NO_CONTENT)
