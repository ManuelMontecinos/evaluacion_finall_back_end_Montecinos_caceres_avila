from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from gimnasio.adaptadores.permisos import AdministradorOInstructor
from gimnasio.adaptadores.serializers.reporte_serializer import (
    ReporteConsultaSerializer,
    ReporteSemanalSerializer,
)
from gimnasio.application.use_cases.reporte_use_cases import ReporteSemanalUseCase
from gimnasio.infrastructure.di import (
    get_clase_repository,
    get_inscripcion_repository,
    get_plan_repository,
    get_socio_repository,
)


class ReporteSemanalView(APIView):
    permission_classes = [AdministradorOInstructor]

    def get(self, request):
        consulta = ReporteConsultaSerializer(data=request.query_params)
        consulta.is_valid(raise_exception=True)
        reporte = ReporteSemanalUseCase(
            get_clase_repository(),
            get_inscripcion_repository(),
            get_socio_repository(),
            get_plan_repository(),
        ).ejecutar(consulta.validated_data.get("fecha"))
        return Response(ReporteSemanalSerializer(reporte).data, status=status.HTTP_200_OK)
