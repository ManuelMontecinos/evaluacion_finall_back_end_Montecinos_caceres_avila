from rest_framework import serializers

from .comunes import VaciosANullMixin, validar_rut


class PlanResumenSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    nombre = serializers.CharField()


class SocioSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    rut = serializers.CharField()
    nombre = serializers.CharField()
    email = serializers.CharField(allow_null=True)
    telefono = serializers.CharField(allow_null=True)
    plan = PlanResumenSerializer(allow_null=True)
    fecha_vencimiento = serializers.DateField()
    activo = serializers.BooleanField()
    fecha_registro = serializers.DateTimeField(allow_null=True)


class SocioEntradaSerializer(VaciosANullMixin, serializers.Serializer):
    campos_opcionales = ("email", "telefono")

    rut = serializers.CharField(max_length=12, validators=[validar_rut])
    nombre = serializers.CharField(max_length=100)
    email = serializers.EmailField(max_length=100, required=False, allow_null=True, allow_blank=True)
    telefono = serializers.CharField(max_length=20, required=False, allow_null=True, allow_blank=True)
    plan_id = serializers.IntegerField(min_value=1)
    fecha_vencimiento = serializers.DateField()
    activo = serializers.BooleanField(required=False)
