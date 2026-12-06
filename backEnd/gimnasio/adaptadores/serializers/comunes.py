from django.core.validators import RegexValidator
from rest_framework import serializers

validar_rut = RegexValidator(
    regex=r"^\d{7,8}-[\dkK]$",
    message="El RUT debe tener el formato 12345678-9",
)


class VaciosANullMixin(serializers.Serializer):
    campos_opcionales = ()

    def to_internal_value(self, data):
        valores = super().to_internal_value(data)
        for campo in self.campos_opcionales:
            if valores.get(campo) == "":
                valores[campo] = None
        return valores
