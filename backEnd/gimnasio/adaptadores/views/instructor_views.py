from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from gimnasio.adaptadores.listado import armar_pagina
from gimnasio.adaptadores.permisos import AdministradorEscribeInstructorLee
from gimnasio.adaptadores.serializers.instructor_serializer import (
    InstructorEntradaSerializer,
    InstructorSerializer,
)
from gimnasio.application.use_cases import (
    ActualizarInstructorUseCase,
    CrearInstructorUseCase,
    EliminarInstructorUseCase,
    ListarInstructoresUseCase,
    ObtenerInstructorUseCase,
)
from gimnasio.infrastructure.di import get_instructor_repository


class InstructorListCreateView(APIView):
    permission_classes = [AdministradorEscribeInstructorLee]

    def get(self, request):
        instructores = ListarInstructoresUseCase(get_instructor_repository()).ejecutar()
        pagina = armar_pagina(
            request,
            instructores,
            serializar=lambda i: InstructorSerializer(i).data,
            buscar=("nombre", "rut", "especialidad", "email"),
            filtros=("especialidad", "activo"),
        )
        return Response(pagina, status=status.HTTP_200_OK)

    def post(self, request):
        serializer = InstructorEntradaSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        instructor = CrearInstructorUseCase(get_instructor_repository()).ejecutar(serializer.validated_data)
        return Response(InstructorSerializer(instructor).data, status=status.HTTP_201_CREATED)


class InstructorDetailView(APIView):
    permission_classes = [AdministradorEscribeInstructorLee]

    def get(self, request, instructor_id):
        instructor = ObtenerInstructorUseCase(get_instructor_repository()).ejecutar(instructor_id)
        return Response(InstructorSerializer(instructor).data, status=status.HTTP_200_OK)

    def put(self, request, instructor_id):
        serializer = InstructorEntradaSerializer(data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        instructor = ActualizarInstructorUseCase(get_instructor_repository()).ejecutar(
            instructor_id, serializer.validated_data
        )
        return Response(InstructorSerializer(instructor).data, status=status.HTTP_200_OK)

    patch = put

    def delete(self, request, instructor_id):
        EliminarInstructorUseCase(get_instructor_repository()).ejecutar(instructor_id)
        return Response(status=status.HTTP_204_NO_CONTENT)
