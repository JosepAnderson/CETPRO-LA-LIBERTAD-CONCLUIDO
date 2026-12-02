from pydantic import BaseModel, field_validator
from typing import Optional, List, Any
from decimal import Decimal
from datetime import date, datetime

def _parse_optional_date(v: Any) -> Optional[date]:
    if v is None or v == "":
        return None
    if isinstance(v, str):
        s = v.strip()
        if not s:
            return None
        return date.fromisoformat(s[:10])
    return v

def _parse_optional_int(v: Any) -> Optional[int]:
    if v is None or v == "":
        return None
    return int(v)

class MatriculaCreate(BaseModel):
    id: Optional[str] = None

    # Datos de estudiante
    dni: str
    tipo_documento: str = "DNI"
    nombres: str
    apellido_paterno: str
    apellido_materno: Optional[str] = ""
    fecha_nacimiento: Optional[date] = date(2001, 5, 14)
    edad: Optional[int] = 24
    sexo: Optional[str] = "Masculino"
    estado_civil: Optional[str] = "Soltero(a)"
    grado_instruccion: Optional[str] = "Secundaria Completa"
    telefono: Optional[str] = ""
    email: Optional[str] = ""
    domicilio: Optional[str] = ""
    departamento: Optional[str] = "Ayacucho"
    provincia: Optional[str] = "Huamanga"
    distrito: Optional[str] = "Huamanga"

    # Datos académicos
    carrera_id: Optional[str] = None
    carrera_nombre: str
    modulo_numero: int = 1
    modulo_nombre: Optional[str] = None
    turno: str = "Mañana"
    periodo: Optional[str] = "2026-I"
    tipo: Optional[str] = "NUEVA MATRICULA" # 'NUEVA MATRICULA' o 'PREMATRICULA'

    # Datos de pago inicial (si es desde Secretaría o cálculo dinámico)
    estado: Optional[str] = None
    estado_pago: Optional[str] = "PENDIENTE DE PAGO"
    monto_total: Optional[Decimal] = None
    monto_pagado: Optional[Decimal] = Decimal("0.00")
    saldo_pendiente: Optional[Decimal] = None
    metodo_pago: Optional[str] = "Efectivo en Caja Institucional"
    codigo_comprobante: Optional[str] = None

    @field_validator("fecha_nacimiento", mode="before")
    @classmethod
    def validate_fecha_nacimiento(cls, v: Any) -> Optional[date]:
        return _parse_optional_date(v)

    @field_validator("edad", mode="before")
    @classmethod
    def validate_edad(cls, v: Any) -> Optional[int]:
        return _parse_optional_int(v)

class MatriculaUpdate(BaseModel):
    carrera_nombre: Optional[str] = None
    modulo_numero: Optional[int] = None
    modulo_nombre: Optional[str] = None
    turno: Optional[str] = None
    periodo: Optional[str] = None
    estado: Optional[str] = None
    estado_pago: Optional[str] = None
    monto_total: Optional[Decimal] = None
    saldo_pendiente: Optional[Decimal] = None
    nombres: Optional[str] = None
    apellido_paterno: Optional[str] = None
    apellido_materno: Optional[str] = None
    fecha_nacimiento: Optional[date] = None
    edad: Optional[int] = None
    sexo: Optional[str] = None
    estado_civil: Optional[str] = None
    grado_instruccion: Optional[str] = None
    telefono: Optional[str] = None
    email: Optional[str] = None
    domicilio: Optional[str] = None
    departamento: Optional[str] = None
    provincia: Optional[str] = None
    distrito: Optional[str] = None

    @field_validator("fecha_nacimiento", mode="before")
    @classmethod
    def validate_fecha_nacimiento(cls, v: Any) -> Optional[date]:
        return _parse_optional_date(v)

    @field_validator("edad", mode="before")
    @classmethod
    def validate_edad(cls, v: Any) -> Optional[int]:
        return _parse_optional_int(v)

class MatriculaOut(BaseModel):
    id: str
    dni: str
    carrera_id: str
    carrera_nombre: str
    modulo_numero: int
    modulo_nombre: str
    turno: str
    periodo: str
    fecha_registro: date
    fecha_inicio_plazo: str
    fecha_limite_matricula: str
    monto_total: Decimal
    monto_pagado: Decimal
    porcentaje_pagado: int
    saldo_pendiente: Decimal
    estado: str
    estado_pago: str
    metodo_pago: str
    codigo_comprobante: Optional[str] = None
    recibo_caja: Optional[str] = None
    fecha_pago: Optional[str] = None
    fecha_aceptacion: Optional[str] = None
    tipo: str
    estado_matricula: str
    estado_estudiante: str
    motivo_baja: Optional[str] = None
    fecha_baja: Optional[str] = None
    created_at: Optional[datetime] = None

    # Datos complementarios del estudiante
    tipo_documento: Optional[str] = None
    nombres: Optional[str] = None
    apellido_paterno: Optional[str] = None
    apellido_materno: Optional[str] = None
    nombre_completo: Optional[str] = None
    fecha_nacimiento: Optional[date] = None
    edad: Optional[int] = None
    sexo: Optional[str] = None
    estado_civil: Optional[str] = None
    grado_instruccion: Optional[str] = None
    telefono: Optional[str] = None
    email: Optional[str] = None
    domicilio: Optional[str] = None
    departamento: Optional[str] = None
    provincia: Optional[str] = None
    distrito: Optional[str] = None
    pagos_historial: List[Any] = []

    class Config:
        from_attributes = True
