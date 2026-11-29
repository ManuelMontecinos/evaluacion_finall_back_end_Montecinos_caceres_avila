from datetime import datetime
from typing import List

from gimnasio.application.exceptions import (
    ClaseLlenaError,
    ClaseNoEncontradaError,
    ClaseNoProgramadaError,
    InscripcionDuplicadaError,
    InscripcionNoEncontradaError,
    LimiteSemanalError,
    MembresiaVencidaError,
    PlanNoEncontradoError,
    SocioNoEncontradoError,
)
from gimnasio.domain.entities import Inscripcion
from gimnasio.domain.repositories import (
    ClaseRepository,
    InscripcionRepository,
    PlanRepository,
    SocioRepository,
)


class ListarInscripcionesUseCase:
    def __init__(self, repo: InscripcionRepository):
        self.repo = repo

    def ejecutar(self) -> List[Inscripcion]:
        return self.repo.listar()


class InscribirSocioUseCase:
    def __init__(
        self,
        repo: InscripcionRepository,
        clases: ClaseRepository,
        socios: SocioRepository,
        planes: PlanRepository,
    ):
        self.repo = repo
        self.clases = clases
        self.socios = socios
        self.planes = planes

    def ejecutar(self, clase_id: int, socio_id: int) -> Inscripcion:
        # 1. El socio y la clase existen, y la inscripción no está repetida
        socio = self.socios.obtener_por_id(socio_id)
        if socio is None:
            raise SocioNoEncontradoError(f"No existe un socio con id {socio_id}")

        clase = self.clases.obtener_por_id(clase_id)
        if clase is None:
            raise ClaseNoEncontradaError(f"No existe una clase con id {clase_id}")

        if self.repo.obtener(clase_id, socio_id) is not None:
            raise InscripcionDuplicadaError(
                f"El socio {socio.nombre} ya está inscrito en la clase '{clase.nombre}'"
            )

        # 2. R1: La clase está programada y tiene cupo
        if clase.estado != "programada":
            raise ClaseNoProgramadaError(
                f"No se puede inscribir en '{clase.nombre}' porque está '{clase.estado}'"
            )

        inscritos_actuales = self.repo.contar_por_clase(clase_id)
        if inscritos_actuales >= clase.cupo_maximo:
            raise ClaseLlenaError(
                f"La clase '{clase.nombre}' alcanzó su cupo máximo ({clase.cupo_maximo})"
            )

        # 3. R2: fecha_vencimiento del socio es mayor o igual a la fecha de la clase
        fecha_clase = (
            clase.fecha_hora.date()
            if isinstance(clase.fecha_hora, datetime)
            else clase.fecha_hora
        )
        fecha_venc = (
            socio.fecha_vencimiento.date()
            if isinstance(socio.fecha_vencimiento, datetime)
            else socio.fecha_vencimiento
        )

        if fecha_venc < fecha_clase:
            raise MembresiaVencidaError(
                f"La membresía de {socio.nombre} venció el {fecha_venc} (clase: {fecha_clase})"
            )

        # 4. R3: Las clases del socio esa semana son menos que clases_por_semana de su plan
        plan = self.planes.obtener_por_id(socio.plan_id)
        if plan is None:
            raise PlanNoEncontradoError(f"No existe el plan con id {socio.plan_id}")

        clases_semana = self.repo.contar_por_socio_en_semana(socio_id, clase.fecha_hora)
        if clases_semana >= plan.clases_por_semana:
            raise LimiteSemanalError(
                f"{socio.nombre} ya alcanzó el límite de {plan.clases_por_semana} clases semanales de su plan '{plan.nombre}'"
            )

        inscripcion = Inscripcion(clase_id=clase_id, socio_id=socio_id, asistio=False)
        return self.repo.guardar(inscripcion)


class DesinscribirSocioUseCase:
    def __init__(self, repo: InscripcionRepository):
        self.repo = repo

    def ejecutar(self, clase_id: int, socio_id: int) -> None:
        if self.repo.obtener(clase_id, socio_id) is None:
            raise InscripcionNoEncontradaError(
                f"No existe inscripción para el socio {socio_id} en la clase {clase_id}"
            )
        self.repo.eliminar(clase_id, socio_id)


class MarcarAsistenciaUseCase:
    def __init__(self, repo: InscripcionRepository):
        self.repo = repo

    def ejecutar(self, clase_id: int, socio_id: int, asistio: bool = True) -> Inscripcion:
        inscripcion = self.repo.obtener(clase_id, socio_id)
        if inscripcion is None:
            raise InscripcionNoEncontradaError(
                f"No existe inscripción para el socio {socio_id} en la clase {clase_id}"
            )
        inscripcion.asistio = asistio
        return self.repo.guardar(inscripcion)
