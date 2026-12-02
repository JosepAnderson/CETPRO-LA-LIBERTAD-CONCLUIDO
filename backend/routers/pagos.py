from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime
from decimal import Decimal
from typing import List

from database import get_db
from models.pago import PagoCaja
from models.matricula import Matricula
from schemas.pago import PagoCreate, PagoOut
from services.matricula_service import generar_codigo_boucher

router = APIRouter(prefix="/api/pagos", tags=["💰 Caja & Comprobantes Oficiales"])

@router.post("/registrar", response_model=PagoOut)
def registrar_pago_caja(data: PagoCreate, db: Session = Depends(get_db)):
    mat = db.query(Matricula).filter(Matricula.id == data.matricula_id).first()
    if not mat:
        raise HTTPException(status_code=404, detail=f"No se encontró el expediente de matrícula '{data.matricula_id}'.")

    monto_abono = Decimal(str(data.monto_abonado))
    if monto_abono <= 0:
        raise HTTPException(status_code=400, detail="El monto abonado debe ser mayor a S/ 0.00.")

    total_modulo = Decimal(str(mat.monto_total))
    prev_pagado = Decimal(str(mat.monto_pagado or 0))
    if prev_pagado >= total_modulo and total_modulo > 0:
        raise HTTPException(status_code=400, detail=f"La matrícula '{data.matricula_id}' ya se encuentra cancelada al 100%.")

    # 1. Generar código correlativo único de comprobante BOU-2026-XXXX
    codigo_boucher = (data.codigo_comprobante or "").strip() or generar_codigo_boucher(mat.periodo)
    while db.query(PagoCaja).filter(PagoCaja.codigo_comprobante == codigo_boucher).first():
        codigo_boucher = generar_codigo_boucher(mat.periodo)

    nuevo_acumulado = prev_pagado + monto_abono
    saldo_nuevo = max(Decimal("0.00"), total_modulo - nuevo_acumulado)

    porcentaje_actual = 100 if nuevo_acumulado >= total_modulo else (
        max(1, min(99, int(round((nuevo_acumulado / total_modulo) * 100)))) if total_modulo > 0 else 50
    )

    # 2. Actualizar matrícula
    mat.monto_pagado = nuevo_acumulado
    mat.porcentaje_pagado = porcentaje_actual
    mat.saldo_pendiente = saldo_nuevo
    mat.recibo_caja = codigo_boucher
    mat.codigo_comprobante = codigo_boucher
    mat.fecha_pago = datetime.now().strftime("%Y-%m-%d %H:%M")

    if nuevo_acumulado >= total_modulo:
        mat.estado = "PAGADO"
        mat.estado_pago = "PAGADO"
        mat.estado_matricula = "CONVALIDADA Y PAGADA (100%)"
        mat.fecha_aceptacion = datetime.now().strftime("%Y-%m-%d %H:%M")
    else:
        mat.estado = "PAGO PARCIAL"
        mat.estado_pago = "PAGO PARCIAL"
        mat.estado_matricula = "EN CONVALIDACIÓN (50%)"

    if mat.estado_estudiante not in ("RETIRADO", "ELIMINADO"):
        mat.estado_estudiante = "ACTIVO"
    if mat.estudiante and mat.estudiante.estado_estudiante not in ("RETIRADO", "ELIMINADO"):
        mat.estudiante.estado_estudiante = "ACTIVO"

    # 3. Registrar comprobante oficial en pagos_caja
    pago_rec = PagoCaja(
        codigo_comprobante=codigo_boucher,
        matricula_id=mat.id,
        dni_estudiante=mat.dni,
        nombre_estudiante=mat.estudiante.nombre_completo if mat.estudiante else mat.dni,
        carrera=mat.carrera_nombre,
        modulo_numero=mat.modulo_numero,
        periodo=mat.periodo,
        monto_abonado=monto_abono,
        porcentaje=data.porcentaje,
        saldo_restante=saldo_nuevo,
        metodo_pago=data.metodo_pago or "Efectivo en Caja Institucional",
        cajero_usuario=data.cajero_usuario or "Secretaría Académica Central"
    )
    db.add(pago_rec)
    db.commit()
    db.refresh(pago_rec)

    return pago_rec

@router.get("", response_model=List[PagoOut])
def listar_pagos(db: Session = Depends(get_db)):
    return db.query(PagoCaja).order_by(PagoCaja.fecha_hora_pago.desc()).all()
