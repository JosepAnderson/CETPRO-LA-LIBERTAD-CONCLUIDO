from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func
from sqlalchemy.orm import Session
from datetime import datetime, date
from typing import Optional, List
from decimal import Decimal

from database import get_db
from models.matricula import Matricula
from models.estudiante import Estudiante
from models.carrera import Carrera
from models.modulo import Modulo
from models.turno import Turno
from models.periodo import PeriodoAcademico
from models.costo import CostoConfig
from models.pago import PagoCaja
from schemas.matricula import MatriculaCreate, MatriculaUpdate, MatriculaOut
from services.matricula_service import (
    calcular_plazo,
    generar_codigo_matricula,
    generar_codigo_boucher,
    validar_dni_para_matricula,
    purgar_matriculas_vencidas_sin_pago
)

router = APIRouter(prefix="/api/matriculas", tags=["📝 Matrículas Oficiales"])

@router.post("/purgar-vencidas")
def purgar_vencidas_endpoint(db: Session = Depends(get_db)):
    """
    Elimina automáticamente todas las matrículas con más de 5 días de antigüedad
    sin pago registrado (libera vacantes y DNIs de bromistas).
    """
    res = purgar_matriculas_vencidas_sin_pago(db)
    return {
        "status": "success",
        "mensaje": f"Se purgaron y eliminaron {res['purgadas_count']} matrículas vencidas sin pago.",
        "detalle": res
    }

def _serialize_matricula(rec: Matricula) -> MatriculaOut:
    out = MatriculaOut.model_validate(rec)
    if rec.estudiante:
        out.tipo_documento = rec.estudiante.tipo_documento
        out.nombres = rec.estudiante.nombres
        out.apellido_paterno = rec.estudiante.apellido_paterno
        out.apellido_materno = rec.estudiante.apellido_materno
        out.nombre_completo = rec.estudiante.nombre_completo
        out.fecha_nacimiento = rec.estudiante.fecha_nacimiento
        out.edad = rec.estudiante.edad
        out.sexo = rec.estudiante.sexo
        out.estado_civil = rec.estudiante.estado_civil
        out.grado_instruccion = rec.estudiante.grado_instruccion
        out.telefono = rec.estudiante.telefono
        out.email = rec.estudiante.email
        out.domicilio = rec.estudiante.domicilio
        out.departamento = rec.estudiante.departamento
        out.provincia = rec.estudiante.provincia
        out.distrito = rec.estudiante.distrito
    if rec.pagos:
        out.pagos_historial = [
            {
                "idPago": f"PAG-{p.id}",
                "codigoComprobante": p.codigo_comprobante,
                "reciboCaja": p.codigo_comprobante,
                "codigoMatricula": p.matricula_id,
                "dni": p.dni_estudiante,
                "dniEstudiante": p.dni_estudiante,
                "estudiante": p.nombre_estudiante,
                "nombreEstudiante": p.nombre_estudiante,
                "programa": p.carrera,
                "modulo": f"Módulo {p.modulo_numero}",
                "moduloNumero": p.modulo_numero,
                "monto": float(p.monto_abonado),
                "montoPagado": float(p.monto_abonado),
                "montoTotalModulo": float(rec.monto_total),
                "precioTotalModulo": float(rec.monto_total),
                "porcentajePagado": p.porcentaje,
                "saldoPendiente": float(p.saldo_restante),
                "metodoPago": p.metodo_pago,
                "fecha": p.fecha_hora_pago.strftime("%Y-%m-%d %H:%M") if p.fecha_hora_pago else rec.fecha_pago,
                "fechaPago": p.fecha_hora_pago.strftime("%Y-%m-%d %H:%M") if p.fecha_hora_pago else rec.fecha_pago,
                "estado": "Pagado" if p.porcentaje >= 100 else "Pago parcial",
                "estadoPago": "Pagado (100%)" if p.porcentaje >= 100 else "Pago parcial (50%)",
            }
            for p in rec.pagos
        ]
    return out


@router.get("", response_model=List[MatriculaOut])
def listar_matriculas(
    carrera: Optional[str] = Query(None),
    turno: Optional[str] = Query(None),
    periodo: Optional[str] = Query(None),
    estado: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    incluir_eliminados: bool = Query(False),
    db: Session = Depends(get_db)
):
    # Ejecutar purga automática antes de responder para mantener la base de datos limpia
    purgar_matriculas_vencidas_sin_pago(db)

    query = db.query(Matricula).join(Estudiante, Matricula.dni == Estudiante.dni)

    # Excluir los eliminados solo cuando se solicita bandeja activa
    if not incluir_eliminados:
        query = query.filter(Matricula.estado_estudiante != "ELIMINADO")

    if carrera and carrera != "all":
        query = query.filter(func.lower(Matricula.carrera_nombre) == carrera.strip().lower())
    if turno and turno != "all":
        query = query.filter(func.lower(Matricula.turno) == turno.strip().lower())
    if periodo and periodo != "all":
        query = query.filter(Matricula.periodo == periodo)
    if estado and estado != "all":
        query = query.filter(Matricula.estado == estado)

    if search:
        s = f"%{search.strip().lower()}%"
        query = query.filter(
            (func.lower(Matricula.dni).like(s)) |
            (func.lower(Matricula.id).like(s)) |
            (func.lower(Estudiante.nombre_completo).like(s)) |
            (func.lower(Matricula.carrera_nombre).like(s))
        )

    records = query.order_by(Matricula.created_at.desc()).all()
    return [_serialize_matricula(r) for r in records]

@router.get("/{id_o_dni}")
def obtener_matricula(id_o_dni: str, db: Session = Depends(get_db)):
    clean_val = id_o_dni.strip()

    # Buscar por código MAT o por DNI
    rec = db.query(Matricula).filter(
        (Matricula.id == clean_val) | (Matricula.dni == clean_val)
    ).filter(Matricula.estado_estudiante != "ELIMINADO").order_by(Matricula.created_at.desc()).first()

    if not rec:
        raise HTTPException(
            status_code=404,
            detail=f"No se encontró ninguna matrícula activa con el identificador '{clean_val}'."
        )

    return _serialize_matricula(rec)

@router.post("", response_model=MatriculaOut)
def registrar_matricula(data: MatriculaCreate, db: Session = Depends(get_db)):
    clean_dni = data.dni.strip()
    if len(clean_dni) < 4:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="El número de documento ingresado no es válido.")

    # 1. Validar DNI único (bloqueo a retirados, liberación de eliminados, soporte prematrícula)
    es_premat = (data.tipo or "").upper() == "PREMATRICULA" or (data.modulo_numero or 1) > 1
    val = validar_dni_para_matricula(
        db,
        clean_dni,
        es_prematricula=es_premat,
        modulo_numero=data.modulo_numero or 1
    )
    if not val["valido"]:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=val["mensaje"])

    # 2. Validar que el turno esté activo en la configuración (sin distinguir mayúsculas)
    clean_turno = (data.turno or "Mañana").strip()
    turno_obj = db.query(Turno).filter(func.lower(Turno.nombre) == clean_turno.lower()).first()
    if turno_obj and not turno_obj.activo:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"El turno '{turno_obj.nombre}' se encuentra desactivado en la configuración institucional."
        )
    turno_final = turno_obj.nombre if turno_obj else clean_turno

    # 3. Obtener carrera válida en MySQL (por id, route_slug, nombre o primera carrera disponible)
    carrera_obj = None
    if data.carrera_id:
        carrera_obj = db.query(Carrera).filter(
            (Carrera.id == data.carrera_id.strip()) | (Carrera.route_slug == data.carrera_id.strip())
        ).first()
    if not carrera_obj and data.carrera_nombre:
        carrera_obj = db.query(Carrera).filter(
            func.lower(Carrera.nombre) == data.carrera_nombre.strip().lower()
        ).first()
    if not carrera_obj:
        carrera_obj = db.query(Carrera).order_by(Carrera.numero.asc()).first()

    if not carrera_obj:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No existen carreras configuradas en la base de datos para asociar la matrícula."
        )

    carrera_id = carrera_obj.id
    carrera_nom = data.carrera_nombre.strip() if data.carrera_nombre and carrera_obj.nombre.lower() == data.carrera_nombre.strip().lower() else carrera_obj.nombre

    # 4. Obtener periodo activo y plazo de reserva
    periodo_obj = db.query(PeriodoAcademico).filter(PeriodoAcademico.activo == True).first()
    periodo_cod = (data.periodo or "").strip() or (periodo_obj.codigo if periodo_obj else "2026-I")
    plazo_dias = periodo_obj.plazo_dias_reserva if periodo_obj else 5

    plazo = calcular_plazo(datetime.now(), plazo_dias)

    # 5. Obtener costo oficial (prioridad: payload > módulo específico > carrera > costo_config)
    costo_cfg = db.query(CostoConfig).first()
    modulo_obj = db.query(Modulo).filter(
        Modulo.carrera_id == carrera_id,
        Modulo.numero == (data.modulo_numero or 1)
    ).first()
    if data.monto_total is not None and data.monto_total > 0:
        costo_total = Decimal(str(data.monto_total))
    elif modulo_obj and modulo_obj.costo and modulo_obj.costo > 0:
        costo_total = Decimal(str(modulo_obj.costo))
    elif carrera_obj.costo_modulo and carrera_obj.costo_modulo > 0:
        costo_total = Decimal(str(carrera_obj.costo_modulo))
    else:
        costo_total = costo_cfg.costo_total if costo_cfg else Decimal("105.00")

    # 6. Calcular montos y estados de pago
    monto_pagado = Decimal(str(data.monto_pagado or 0.0))
    is_full = monto_pagado >= costo_total
    is_partial = not is_full and monto_pagado > 0

    if is_full:
        estado_calc = "PAGADO"
        estado_pago = "PAGADO"
        pct_pagado = 100
        saldo_pendiente = Decimal("0.00")
    elif is_partial:
        estado_calc = "PAGO PARCIAL"
        estado_pago = "PAGO PARCIAL"
        pct_pagado = max(1, min(99, int(round((monto_pagado / costo_total) * 100)))) if costo_total > 0 else 50
        saldo_pendiente = max(Decimal("0.00"), costo_total - monto_pagado)
    else:
        estado_calc = "PENDIENTE DE PAGO"
        estado_pago = "PENDIENTE DE PAGO"
        pct_pagado = 0
        saldo_pendiente = costo_total

    # 7. Crear o actualizar Estudiante con valores seguros NOT NULL
    clean_nombres = (data.nombres or "Estudiante").strip()
    clean_ape_pat = (data.apellido_paterno or "CETPRO").strip()
    clean_ape_mat = (data.apellido_materno or "").strip()
    nombre_formateado = f"{clean_nombres} {clean_ape_pat} {clean_ape_mat}".replace("  ", " ").strip().upper()

    fecha_nac_val = data.fecha_nacimiento or date(2001, 5, 14)
    edad_val = data.edad if data.edad and data.edad > 0 else 24
    sexo_val = (data.sexo or "").strip() or "Masculino"
    estado_civil_val = (data.estado_civil or "").strip() or "Soltero(a)"
    grado_val = (data.grado_instruccion or "").strip() or "Secundaria Completa"
    telefono_val = (data.telefono or "").strip() or "966000000"
    email_val = (data.email or "").strip() or f"{clean_dni}@cetprolalibertad.edu.pe"
    domicilio_val = (data.domicilio or "").strip() or "Ayacucho, Huamanga"
    depto_val = (data.departamento or "").strip() or "Ayacucho"
    prov_val = (data.provincia or "").strip() or "Huamanga"
    dist_val = (data.distrito or "").strip() or "Huamanga"

    estado_est_inicial = "ACTIVO" if monto_pagado > 0 else "PENDIENTE"
    est = db.query(Estudiante).filter(Estudiante.dni == clean_dni).first()
    if not est:
        est = Estudiante(
            dni=clean_dni,
            tipo_documento=(data.tipo_documento or "DNI").strip(),
            nombres=clean_nombres,
            apellido_paterno=clean_ape_pat,
            apellido_materno=clean_ape_mat,
            nombre_completo=nombre_formateado,
            fecha_nacimiento=fecha_nac_val,
            edad=edad_val,
            sexo=sexo_val,
            estado_civil=estado_civil_val,
            grado_instruccion=grado_val,
            telefono=telefono_val,
            email=email_val,
            domicilio=domicilio_val,
            departamento=depto_val,
            provincia=prov_val,
            distrito=dist_val,
            estado_estudiante=estado_est_inicial
        )
        db.add(est)
    else:
        # Si estaba eliminado o pendiente, pasa a ACTIVO solo cuando registra pago (> 0)
        est.nombres = clean_nombres
        est.apellido_paterno = clean_ape_pat
        est.apellido_materno = clean_ape_mat
        est.nombre_completo = nombre_formateado
        if data.fecha_nacimiento:
            est.fecha_nacimiento = fecha_nac_val
        if data.edad:
            est.edad = edad_val
        if data.sexo:
            est.sexo = sexo_val
        if data.estado_civil:
            est.estado_civil = estado_civil_val
        if data.grado_instruccion:
            est.grado_instruccion = grado_val
        est.telefono = telefono_val
        est.email = email_val
        est.domicilio = domicilio_val
        est.departamento = depto_val
        est.provincia = prov_val
        est.distrito = dist_val
        if est.estado_estudiante in ("ELIMINADO", "PENDIENTE") or monto_pagado > 0:
            est.estado_estudiante = "ACTIVO" if (est.estado_estudiante == "ACTIVO" or monto_pagado > 0) else "PENDIENTE"
        est.motivo_baja = None
        est.fecha_baja = None

    db.flush()

    # 8. Generar o conservar código correlativo único de matrícula
    requested_id = (data.id or "").strip()
    if requested_id and not db.query(Matricula).filter(Matricula.id == requested_id).first():
        codigo_mat = requested_id
    else:
        codigo_mat = generar_codigo_matricula(data.tipo or "NUEVA MATRICULA", data.modulo_numero, periodo_cod)
        while db.query(Matricula).filter(Matricula.id == codigo_mat).first():
            codigo_mat = generar_codigo_matricula(data.tipo or "NUEVA MATRICULA", data.modulo_numero, periodo_cod)

    # 9. Manejar comprobante si hubo pago inmediato en caja
    comprobante_code = None
    fecha_pago_str = None
    if monto_pagado > 0:
        comprobante_code = (data.codigo_comprobante or "").strip() or generar_codigo_boucher(periodo_cod)
        while db.query(PagoCaja).filter(PagoCaja.codigo_comprobante == comprobante_code).first():
            comprobante_code = generar_codigo_boucher(periodo_cod)
        fecha_pago_str = plazo["inicio_str"]

    modulo_label = (data.modulo_nombre or "").strip() or (
        f"Módulo {modulo_obj.numero}: {modulo_obj.nombre}" if modulo_obj else f"Módulo {data.modulo_numero}"
    )

    # 10. Crear Registro de Matrícula
    nueva_mat = Matricula(
        id=codigo_mat,
        dni=est.dni,
        carrera_id=carrera_id,
        carrera_nombre=carrera_nom,
        modulo_numero=data.modulo_numero,
        modulo_nombre=modulo_label,
        turno=turno_final,
        periodo=periodo_cod,
        fecha_registro=plazo["inicio_date"],
        fecha_inicio_plazo=plazo["inicio_str"],
        fecha_limite_matricula=plazo["limite_str"],
        monto_total=costo_total,
        monto_pagado=monto_pagado,
        porcentaje_pagado=pct_pagado,
        saldo_pendiente=saldo_pendiente,
        estado=estado_calc,
        estado_pago=estado_pago,
        metodo_pago=data.metodo_pago or "Efectivo en Caja Institucional",
        codigo_comprobante=comprobante_code,
        recibo_caja=comprobante_code,
        fecha_pago=fecha_pago_str,
        fecha_aceptacion=fecha_pago_str if is_full else None,
        tipo=data.tipo or ("PREMATRICULA" if es_premat else "NUEVA MATRICULA"),
        estado_matricula="CONVALIDADA Y PAGADA" if is_full else ("EN CONVALIDACIÓN (50%)" if is_partial else "PENDIENTE DE CONVALIDACIÓN"),
        estado_estudiante=estado_est_inicial
    )
    db.add(nueva_mat)

    # 11. Si hubo pago, registrar en pagos_caja
    if monto_pagado > 0 and comprobante_code:
        pago_rec = PagoCaja(
            codigo_comprobante=comprobante_code,
            matricula_id=codigo_mat,
            dni_estudiante=est.dni,
            nombre_estudiante=nombre_formateado,
            carrera=carrera_nom,
            modulo_numero=data.modulo_numero,
            periodo=periodo_cod,
            monto_abonado=monto_pagado,
            porcentaje=pct_pagado,
            saldo_restante=saldo_pendiente,
            metodo_pago=data.metodo_pago or "Efectivo en Caja Institucional",
            cajero_usuario="Secretaría Académica Central"
        )
        db.add(pago_rec)

    db.commit()
    db.refresh(nueva_mat)
    return _serialize_matricula(nueva_mat)

@router.put("/{id}", response_model=MatriculaOut)
def actualizar_matricula(id: str, data: MatriculaUpdate, db: Session = Depends(get_db)):
    mat = db.query(Matricula).filter(Matricula.id == id).first()
    if not mat:
        raise HTTPException(status_code=404, detail=f"No se encontró la matrícula '{id}'.")

    if data.carrera_nombre:
        car_obj = db.query(Carrera).filter(
            func.lower(Carrera.nombre) == data.carrera_nombre.strip().lower()
        ).first()
        if car_obj:
            mat.carrera_id = car_obj.id
            mat.carrera_nombre = car_obj.nombre
        else:
            mat.carrera_nombre = data.carrera_nombre.strip()
    if data.modulo_numero:
        mat.modulo_numero = data.modulo_numero
        mat.tipo = "PREMATRICULA" if data.modulo_numero > 1 else "NUEVA MATRICULA"
    if data.modulo_nombre:
        mat.modulo_nombre = data.modulo_nombre.strip()
    if data.turno:
        mat.turno = data.turno.strip()
    if data.periodo:
        mat.periodo = data.periodo.strip()
    if data.estado:
        mat.estado = data.estado.strip()
    if data.estado_pago:
        mat.estado_pago = data.estado_pago.strip()
    if data.monto_total is not None:
        mat.monto_total = data.monto_total
    if data.saldo_pendiente is not None:
        mat.saldo_pendiente = data.saldo_pendiente

    # Actualizar datos personales y de contacto del estudiante
    if mat.estudiante:
        if data.nombres is not None and data.nombres.strip():
            mat.estudiante.nombres = data.nombres.strip()
        if data.apellido_paterno is not None and data.apellido_paterno.strip():
            mat.estudiante.apellido_paterno = data.apellido_paterno.strip()
        if data.apellido_materno is not None:
            mat.estudiante.apellido_materno = data.apellido_materno.strip()
        if data.nombres or data.apellido_paterno or data.apellido_materno is not None:
            mat.estudiante.nombre_completo = (
                f"{mat.estudiante.nombres} {mat.estudiante.apellido_paterno} {mat.estudiante.apellido_materno}"
                .strip()
                .upper()
            )
        if data.fecha_nacimiento:
            mat.estudiante.fecha_nacimiento = data.fecha_nacimiento
        if data.edad is not None:
            mat.estudiante.edad = data.edad
        if data.sexo:
            mat.estudiante.sexo = data.sexo
        if data.estado_civil:
            mat.estudiante.estado_civil = data.estado_civil
        if data.grado_instruccion:
            mat.estudiante.grado_instruccion = data.grado_instruccion
        if data.telefono is not None and data.telefono.strip():
            mat.estudiante.telefono = data.telefono.strip()
        if data.email is not None and data.email.strip():
            mat.estudiante.email = data.email.strip()
        if data.domicilio is not None and data.domicilio.strip():
            mat.estudiante.domicilio = data.domicilio.strip()
        if data.departamento:
            mat.estudiante.departamento = data.departamento.strip()
        if data.provincia:
            mat.estudiante.provincia = data.provincia.strip()
        if data.distrito:
            mat.estudiante.distrito = data.distrito.strip()

    db.commit()
    db.refresh(mat)
    return _serialize_matricula(mat)

@router.delete("/{id}")
def eliminar_matricula(id: str, db: Session = Depends(get_db)):
    mat = db.query(Matricula).filter(Matricula.id == id).first()
    if not mat:
        raise HTTPException(status_code=404, detail=f"No se encontró la matrícula '{id}'.")

    dni = mat.dni
    # Marcar como ELIMINADO para conservar historial pero liberar DNI
    mat.estado_estudiante = "ELIMINADO"
    mat.motivo_baja = "Anulación / eliminación de matrícula solicitada"
    mat.fecha_baja = datetime.now().strftime("%Y-%m-%d %H:%M")

    # Si el estudiante no tiene otras matrículas activas, también marcar como ELIMINADO
    otras = db.query(Matricula).filter(Matricula.dni == dni, Matricula.id != id, Matricula.estado_estudiante != "ELIMINADO").count()
    if otras == 0 and mat.estudiante:
        mat.estudiante.estado_estudiante = "ELIMINADO"
        mat.estudiante.motivo_baja = "Matrícula anulada"
        mat.estudiante.fecha_baja = datetime.now()

    db.commit()
    return {"ok": True, "mensaje": f"Matrícula {id} eliminada correctamente. El DNI {dni} queda liberado para nuevo registro."}
