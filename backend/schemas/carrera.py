from pydantic import BaseModel
from typing import List, Optional
from decimal import Decimal

class ModuloBase(BaseModel):
    numero: int
    nombre: str
    horas: int = 255
    costo: Decimal = Decimal("105.00")
    activo: bool = True

class ModuloOut(ModuloBase):
    id: int
    carrera_id: str

    class Config:
        from_attributes = True

class CarreraCreate(BaseModel):
    nombre: str
    numero: Optional[int] = None
    category: str = "servicios"
    badge: str = "Técnico"
    horas: str = "1,020 hrs"
    cupo_total: int = 25
    costo_modulo: Decimal = Decimal("105.00")
    activa: bool = True
    modulo1_nombre: Optional[str] = None
    modulo2_nombre: Optional[str] = None
    modulo3_nombre: Optional[str] = None
    modulo4_nombre: Optional[str] = None

class CarreraUpdate(BaseModel):
    nombre: Optional[str] = None
    category: Optional[str] = None
    badge: Optional[str] = None
    horas: Optional[str] = None
    cupo_total: Optional[int] = None
    costo_modulo: Optional[Decimal] = None
    activa: Optional[bool] = None
    modulos: Optional[List[ModuloBase]] = None

class CarreraOut(BaseModel):
    id: str
    numero: int
    nombre: str
    route_slug: str
    category: str
    badge: str
    horas: str
    cupo_total: int
    costo_modulo: Decimal
    activa: bool
    modulos: List[ModuloOut] = []

    class Config:
        from_attributes = True
