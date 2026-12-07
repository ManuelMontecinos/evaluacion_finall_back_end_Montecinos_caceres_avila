from abc import ABC, abstractmethod
from datetime import datetime
from typing import List, Optional

from gimnasio.domain.entities import Inscripcion


class InscripcionRepository(ABC):

    @abstractmethod
    def listar(self) -> List[Inscripcion]:
        ...

    @abstractmethod
    def listar_por_clase(self, clase_id: int) -> List[Inscripcion]:
        ...

    @abstractmethod
    def obtener(self, clase_id: int, socio_id: int) -> Optional[Inscripcion]:
        ...

    @abstractmethod
    def contar_por_clase(self, clase_id: int) -> int:
        ...

    @abstractmethod
    def contar_por_socio_en_semana(self, socio_id: int, fecha_clase: datetime) -> int:
        ...

    @abstractmethod
    def guardar(self, inscripcion: Inscripcion) -> Inscripcion:
        ...

    @abstractmethod
    def eliminar(self, clase_id: int, socio_id: int) -> bool:
        ...
