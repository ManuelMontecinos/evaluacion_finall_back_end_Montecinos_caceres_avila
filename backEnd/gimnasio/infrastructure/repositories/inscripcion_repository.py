from datetime import datetime, timedelta
from typing import List, Optional

from gimnasio.domain.entities import Inscripcion
from gimnasio.domain.repositories import InscripcionRepository
from gimnasio.infrastructure.models import InscripcionModel


def _to_entity(m: InscripcionModel) -> Inscripcion:
    return Inscripcion(
        clase_id=m.clase_id,
        socio_id=m.socio_id,
        fecha_inscripcion=m.fecha_inscripcion,
        asistio=m.asistio,
    )


class DjangoInscripcionRepository(InscripcionRepository):

    def listar(self) -> List[Inscripcion]:
        return [_to_entity(m) for m in InscripcionModel.objects.order_by("-fecha_inscripcion")]

    def listar_por_clase(self, clase_id: int) -> List[Inscripcion]:
        modelos = InscripcionModel.objects.filter(clase_id=clase_id).order_by("fecha_inscripcion")
        return [_to_entity(m) for m in modelos]

    def obtener(self, clase_id: int, socio_id: int) -> Optional[Inscripcion]:
        m = InscripcionModel.objects.filter(clase_id=clase_id, socio_id=socio_id).first()
        return _to_entity(m) if m else None

    def contar_por_clase(self, clase_id: int) -> int:
        return InscripcionModel.objects.filter(clase_id=clase_id).count()

    def contar_por_socio_en_semana(self, socio_id: int, fecha_clase: datetime) -> int:
        inicio_semana = (fecha_clase - timedelta(days=fecha_clase.weekday())).replace(
            hour=0, minute=0, second=0, microsecond=0
        )
        fin_semana = inicio_semana + timedelta(days=7)

        return (
            InscripcionModel.objects.filter(
                socio_id=socio_id,
                clase__fecha_hora__gte=inicio_semana,
                clase__fecha_hora__lt=fin_semana,
            )
            .exclude(clase__estado="suspendida")
            .count()
        )

    def guardar(self, inscripcion: Inscripcion) -> Inscripcion:
        existente = InscripcionModel.objects.filter(
            clase_id=inscripcion.clase_id, socio_id=inscripcion.socio_id
        ).first()

        if existente is None:
            m = InscripcionModel.objects.create(
                clase_id=inscripcion.clase_id,
                socio_id=inscripcion.socio_id,
                asistio=inscripcion.asistio,
            )
            m.refresh_from_db()
            return _to_entity(m)

        InscripcionModel.objects.filter(
            clase_id=inscripcion.clase_id, socio_id=inscripcion.socio_id
        ).update(asistio=inscripcion.asistio)

        actualizado = InscripcionModel.objects.get(
            clase_id=inscripcion.clase_id, socio_id=inscripcion.socio_id
        )
        return _to_entity(actualizado)

    def eliminar(self, clase_id: int, socio_id: int) -> bool:
        borrados, _ = InscripcionModel.objects.filter(
            clase_id=clase_id, socio_id=socio_id
        ).delete()
        return borrados > 0
