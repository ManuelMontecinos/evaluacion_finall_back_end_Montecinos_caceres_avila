from rest_framework import serializers

from .comunes import VaciosANullMixin


class PlanSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    nombre = serializers.CharField()
    descripcion = serializers.CharField(allow_null=True)
    precio_mensual = serializers.DecimalField(max_digits=10, decimal_places=2)
    clases_por_semana = serializers.IntegerField()
    precio_anual = serializers.DecimalField(max_digits=12, decimal_places=2)


class PlanEntradaSerializer(VaciosANullMixin, serializers.Serializer):
    campos_opcionales = ("descripcion",)

    nombre = serializers.CharField(max_length=50)
    descripcion = serializers.CharField(max_length=200, required=False, allow_null=True, allow_blank=True)
    precio_mensual = serializers.DecimalField(max_digits=10, decimal_places=2, min_value=0)
    clases_por_semana = serializers.IntegerField(min_value=1, max_value=99)
