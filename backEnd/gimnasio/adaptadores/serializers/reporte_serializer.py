from rest_framework import serializers


class ReporteConsultaSerializer(serializers.Serializer):
    fecha = serializers.DateField(required=False)


class OcupacionClaseSerializer(serializers.Serializer):
    clase_id = serializers.IntegerField()
    nombre = serializers.CharField()
    fecha_hora = serializers.DateTimeField()
    estado = serializers.CharField()
    cupo_maximo = serializers.IntegerField()
    inscritos = serializers.IntegerField()
    ocupacion_porcentaje = serializers.FloatField()


class SocioPorVencerSerializer(serializers.Serializer):
    socio_id = serializers.IntegerField()
    nombre = serializers.CharField()
    plan = serializers.CharField(allow_null=True)
    fecha_vencimiento = serializers.DateField()
    dias_restantes = serializers.IntegerField()


class ReporteSemanalSerializer(serializers.Serializer):
    desde = serializers.DateField()
    hasta = serializers.DateField()
    ocupacion_clases = OcupacionClaseSerializer(many=True)
    socios_por_vencer = SocioPorVencerSerializer(many=True)
