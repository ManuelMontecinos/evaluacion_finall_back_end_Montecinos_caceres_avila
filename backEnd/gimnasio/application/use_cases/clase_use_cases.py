from datetime import datetime, timezone
from typing import List, Optional

from gimnasio.application.exceptions import (
    CambioEstadoInvalidoError,
    ClaseNoEncontradaError,
    InstructorNoEncontradoError,
    LimiteSemanalError,
    MembresiaVencidaError,
    PlanNoEncontradoError,
    ReglaNegocioError,
    SocioNoEncontradoError,
)
from gimnasio.domain.entities import Clase
from gimnasio.domain.repositories import (
    ClaseRepository,
    InscripcionRepository,
    InstructorRepository,
    PlanRepository,
    SocioRepository,
)


class ListarClasesUseCase:
    def __init__(self, repo: ClaseRepository):
        self.repo = repo

    def ejecutar(self) -> List[Clase]:
        return self.repo.listar()


class ObtenerClaseUseCase:
    def __init__(self, repo: ClaseRepository):
        self.repo = repo

    def ejecutar(self, clase_id: int) -> Clase:
        clase = self.repo.obtener_por_id(clase_id)
        if clase is None:
            raise ClaseNoEncontradaError(f"No existe una clase con id {clase_id}")
        return clase


class CrearClaseUseCase:
    def __init__(
        self,
        repo: ClaseRepository,
        instructores: InstructorRepository,
        socios: SocioRepository,
        planes: PlanRepository,
        inscripciones: InscripcionRepository,
    ):
        self.repo = repo
        self.instructores = instructores
        self.socios = socios
        self.planes = planes
        self.inscripciones = inscripciones

    def _validar_socios_iniciales(self, socio_ids: List[int], fecha_hora: datetime) -> None:
        fecha_clase = fecha_hora.date()
        for socio_id in socio_ids:
            socio = self.socios.obtener_por_id(socio_id)
            if socio is None:
                raise SocioNoEncontradoError(f"No existe un socio con id {socio_id}")

            fecha_venc = (
                socio.fecha_vencimiento.date()
                if isinstance(socio.fecha_vencimiento, datetime)
                else socio.fecha_vencimiento
            )
            if fecha_venc < fecha_clase:
                raise MembresiaVencidaError(
                    f"La membresía de {socio.nombre} venció el {fecha_venc} (clase: {fecha_clase})"
                )

            plan = self.planes.obtener_por_id(socio.plan_id)
            if plan is None:
                raise PlanNoEncontradoError(f"No existe el plan con id {socio.plan_id}")
            clases_semana = self.inscripciones.contar_por_socio_en_semana(socio_id, fecha_hora)
            if clases_semana >= plan.clases_por_semana:
                raise LimiteSemanalError(
                    f"{socio.nombre} ya alcanzó el límite de {plan.clases_por_semana} "
                    f"clases semanales de su plan '{plan.nombre}'"
                )

    def ejecutar(self, datos: dict, socio_ids: Optional[List[int]] = None) -> Clase:
        instructor_id = datos["instructor_id"]
        if self.instructores.obtener_por_id(instructor_id) is None:
            raise InstructorNoEncontradoError(f"No existe un instructor con id {instructor_id}")

        cupo_maximo = datos["cupo_maximo"]
        if cupo_maximo <= 0:
            raise ReglaNegocioError("El cupo máximo de la clase debe ser mayor a 0")

        fecha_hora: datetime = datos["fecha_hora"]
        ahora = datetime.now(timezone.utc) if fecha_hora.tzinfo else datetime.now()
        if fecha_hora < ahora:
            raise ReglaNegocioError("La fecha y hora de la clase no puede estar en el pasado")

        socios = socio_ids or datos.get("socios") or []
        if len(socios) > cupo_maximo:
            raise ReglaNegocioError("La cantidad de socios iniciales supera el cupo máximo de la clase")
        self._validar_socios_iniciales(socios, fecha_hora)

        clase = Clase(
            instructor_id=instructor_id,
            nombre=datos["nombre"],
            descripcion=datos.get("descripcion"),
            fecha_hora=fecha_hora,
            cupo_maximo=cupo_maximo,
            estado="programada",
        )

        if socios:
            return self.repo.crear_con_inscripciones(clase, socios)
        return self.repo.guardar(clase)


class ObtenerDetalleClaseUseCase:
    def __init__(
        self,
        clases: ClaseRepository,
        instructores: InstructorRepository,
        inscripciones: InscripcionRepository,
        socios: SocioRepository,
    ):
        self.clases = clases
        self.instructores = instructores
        self.inscripciones = inscripciones
        self.socios = socios

    def ejecutar(self, clase_id: int) -> dict:
        clase = ObtenerClaseUseCase(self.clases).ejecutar(clase_id)
        instructor = self.instructores.obtener_por_id(clase.instructor_id)
        inscritos = []
        for inscripcion in self.inscripciones.listar_por_clase(clase_id):
            socio = self.socios.obtener_por_id(inscripcion.socio_id)
            inscritos.append({"inscripcion": inscripcion, "socio": socio})
        return {"clase": clase, "instructor": instructor, "inscripciones": inscritos}


class CambiarEstadoClaseUseCase:
    def __init__(self, repo: ClaseRepository):
        self.repo = repo

    def ejecutar(self, clase_id: int, nuevo_estado: str) -> Clase:
        clase = ObtenerClaseUseCase(self.repo).ejecutar(clase_id)

        if clase.estado != "programada" or nuevo_estado not in ("realizada", "suspendida"):
            raise CambioEstadoInvalidoError(
                f"No se permite cambiar el estado de '{clase.estado}' a '{nuevo_estado}'"
            )

        clase.estado = nuevo_estado
        return self.repo.guardar(clase)


class EliminarClaseUseCase:
    def __init__(self, repo: ClaseRepository):
        self.repo = repo

    def ejecutar(self, clase_id: int) -> None:
        clase = ObtenerClaseUseCase(self.repo).ejecutar(clase_id)
        if clase.estado != "programada":
            raise ReglaNegocioError(
                f"No se puede eliminar una clase en estado '{clase.estado}' (solo clases programadas)"
            )
        self.repo.eliminar(clase_id)
