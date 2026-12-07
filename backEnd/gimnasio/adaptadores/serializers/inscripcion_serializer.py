from rest_framework import serializers


class InscripcionEntradaSerializer(serializers.Serializer):
    clase_id = serializers.IntegerField(min_value=1)
    socio_id = serializers.IntegerField(min_value=1)


class AsistenciaSerializer(serializers.Serializer):
    asistio = serializers.BooleanField()


class ClaseResumenSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    nombre = serializers.CharField()
    fecha_hora = serializers.DateTimeField()
    estado = serializers.CharField()


class SocioResumenSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    nombre = serializers.CharField()


class InscripcionSerializer(serializers.Serializer):
    clase = ClaseResumenSerializer(allow_null=True)
    socio = SocioResumenSerializer(allow_null=True)
    fecha_inscripcion = serializers.DateTimeField(allow_null=True)
    asistio = serializers.BooleanField()
