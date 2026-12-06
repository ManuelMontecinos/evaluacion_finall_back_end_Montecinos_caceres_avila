from datetime import date, datetime, timedelta
from typing import Optional

from gimnasio.domain.repositories import (
    ClaseRepository,
    InscripcionRepository,
    PlanRepository,
    SocioRepository,
)


def _a_fecha(valor) -> date:
    return valor.date() if isinstance(valor, datetime) else valor


class ReporteSemanalUseCase:
    def __init__(
        self,
        clases: ClaseRepository,
        inscripciones: InscripcionRepository,
        socios: SocioRepository,
        planes: PlanRepository,
    ):
        self.clases = clases
        self.inscripciones = inscripciones
        self.socios = socios
        self.planes = planes

    def ejecutar(self, fecha: Optional[date] = None) -> dict:
        hoy = fecha or date.today()
        lunes = hoy - timedelta(days=hoy.weekday())
        domingo = lunes + timedelta(days=6)

        ocupacion = []
        for clase in self.clases.listar():
            if lunes <= _a_fecha(clase.fecha_hora) <= domingo:
                inscritos = self.inscripciones.contar_por_clase(clase.id)
                porcentaje = round(inscritos * 100 / clase.cupo_maximo, 1) if clase.cupo_maximo else 0
                ocupacion.append({
                    "clase_id": clase.id,
                    "nombre": clase.nombre,
                    "fecha_hora": clase.fecha_hora,
                    "estado": clase.estado,
                    "cupo_maximo": clase.cupo_maximo,
                    "inscritos": inscritos,
                    "ocupacion_porcentaje": porcentaje,
                })
        ocupacion.sort(key=lambda c: c["fecha_hora"])

        limite = hoy + timedelta(days=7)
        por_vencer = []
        for socio in self.socios.listar():
            vencimiento = _a_fecha(socio.fecha_vencimiento)
            if socio.activo and hoy <= vencimiento <= limite:
                plan = self.planes.obtener_por_id(socio.plan_id)
                por_vencer.append({
                    "socio_id": socio.id,
                    "nombre": socio.nombre,
                    "plan": plan.nombre if plan else None,
                    "fecha_vencimiento": vencimiento,
                    "dias_restantes": (vencimiento - hoy).days,
                })
        por_vencer.sort(key=lambda s: s["fecha_vencimiento"])

        return {
            "desde": lunes,
            "hasta": domingo,
            "ocupacion_clases": ocupacion,
            "socios_por_vencer": por_vencer,
        }
