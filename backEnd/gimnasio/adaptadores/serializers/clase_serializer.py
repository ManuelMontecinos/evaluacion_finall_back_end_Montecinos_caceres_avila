from rest_framework import serializers

from .comunes import VaciosANullMixin


class InstructorResumenSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    nombre = serializers.CharField()


class InscritoSerializer(serializers.Serializer):
    socio_id = serializers.IntegerField()
    socio_nombre = serializers.CharField(allow_null=True)
    asistio = serializers.BooleanField()
    fecha_inscripcion = serializers.DateTimeField(allow_null=True)


class ClaseSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    nombre = serializers.CharField()
    descripcion = serializers.CharField(allow_null=True)
    fecha_hora = serializers.DateTimeField()
    cupo_maximo = serializers.IntegerField()
    estado = serializers.CharField()
    instructor = InstructorResumenSerializer(allow_null=True)


class ClaseDetalleSerializer(ClaseSerializer):
    inscritos = serializers.IntegerField()
    inscripciones = InscritoSerializer(many=True)


class ClaseEntradaSerializer(VaciosANullMixin, serializers.Serializer):
    campos_opcionales = ("descripcion",)

    instructor_id = serializers.IntegerField(min_value=1)
    nombre = serializers.CharField(max_length=100)
    descripcion = serializers.CharField(max_length=200, required=False, allow_null=True, allow_blank=True)
    fecha_hora = serializers.DateTimeField()
    cupo_maximo = serializers.IntegerField(min_value=1)
    socio_ids = serializers.ListField(child=serializers.IntegerField(min_value=1), required=False)

    def validate_socio_ids(self, valor):
        if len(valor) != len(set(valor)):
            raise serializers.ValidationError("Hay socios repetidos en la lista")
        return valor


class ClaseEstadoSerializer(serializers.Serializer):
    estado = serializers.ChoiceField(choices=["realizada", "suspendida"])
