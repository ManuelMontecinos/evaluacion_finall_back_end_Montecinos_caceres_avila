from typing import List, Optional

from django.db import router, transaction

from gimnasio.domain.entities import Clase
from gimnasio.domain.repositories import ClaseRepository
from gimnasio.infrastructure.models import ClaseModel, InscripcionModel

CAMPOS = ["instructor_id", "nombre", "descripcion", "fecha_hora", "cupo_maximo", "estado"]


def _to_entity(m: ClaseModel) -> Clase:
    return Clase(
        id=m.id,
        instructor_id=m.instructor_id,
        nombre=m.nombre,
        descripcion=m.descripcion,
        fecha_hora=m.fecha_hora,
        cupo_maximo=m.cupo_maximo,
        estado=m.estado,
    )


class DjangoClaseRepository(ClaseRepository):

    def listar(self) -> List[Clase]:
        return [_to_entity(m) for m in ClaseModel.objects.order_by("fecha_hora")]

    def obtener_por_id(self, clase_id: int) -> Optional[Clase]:
        m = ClaseModel.objects.filter(id=clase_id).first()
        return _to_entity(m) if m else None

    def guardar(self, clase: Clase) -> Clase:
        valores = {campo: getattr(clase, campo) for campo in CAMPOS}
        if clase.id is None:
            m = ClaseModel.objects.create(**valores)
        else:
            m = ClaseModel.objects.get(id=clase.id)
            for campo, valor in valores.items():
                setattr(m, campo, valor)
            m.save(update_fields=CAMPOS)
        return _to_entity(m)

    def crear_con_inscripciones(self, clase: Clase, socio_ids: List[int]) -> Clase:
        db_alias = router.db_for_write(ClaseModel)
        with transaction.atomic(using=db_alias):
            valores = {campo: getattr(clase, campo) for campo in CAMPOS}
            m = ClaseModel.objects.create(**valores)
            for socio_id in socio_ids:
                InscripcionModel.objects.create(
                    clase_id=m.id,
                    socio_id=socio_id,
                    asistio=False,
                )
        return _to_entity(m)

    def eliminar(self, clase_id: int) -> bool:
        borrados, _ = ClaseModel.objects.filter(id=clase_id).delete()
        return borrados > 0
