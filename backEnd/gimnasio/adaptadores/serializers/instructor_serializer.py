from rest_framework import serializers

from .comunes import VaciosANullMixin, validar_rut


class InstructorSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    rut = serializers.CharField()
    nombre = serializers.CharField()
    especialidad = serializers.CharField()
    email = serializers.CharField(allow_null=True)
    telefono = serializers.CharField(allow_null=True)
    usuario = serializers.CharField(allow_null=True)
    activo = serializers.BooleanField()


class InstructorEntradaSerializer(VaciosANullMixin, serializers.Serializer):
    campos_opcionales = ("email", "telefono", "usuario")

    rut = serializers.CharField(max_length=12, validators=[validar_rut])
    nombre = serializers.CharField(max_length=100)
    especialidad = serializers.CharField(max_length=80)
    email = serializers.EmailField(max_length=100, required=False, allow_null=True, allow_blank=True)
    telefono = serializers.CharField(max_length=20, required=False, allow_null=True, allow_blank=True)
    usuario = serializers.CharField(max_length=150, required=False, allow_null=True, allow_blank=True)
    activo = serializers.BooleanField(required=False)
