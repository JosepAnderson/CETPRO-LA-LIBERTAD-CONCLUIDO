import random
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from models.matricula import Matricula
from models.estudiante import Estudiante

def calcular_plazo(fecha_base: datetime = None, dias: int = 5):
    inicio = fecha_base or datetime.now()
    fin = inicio + timedelta(days=dias)
    return {
        "inicio_str": inicio.strftime("%Y-%m-%d %H:%M"),
        "limite_str": fin.strftime("%Y-%m-%d %H:%M"),
        "inicio_date": inicio.date(),
        "limite_date": fin.date(),
    }

def generar_codigo_matricula(tipo: str = "NUEVA MATRICULA", modulo_num: int = 1, periodo: str = "2026-I") -> str:
    prefijo = "PRE" if (modulo_num > 1 or tipo == "PREMATRICULA") else "MAT"
    year = "2026"
    if periodo and any(char.isdigit() for char in periodo):
        import re
        match = re.search(r"(\d{4})", periodo)
        if match:
            year = match.group(1)
    random_num = random.randint(1000, 9999)
    return f"{prefijo}-{year}-{random_num}"

def generar_codigo_boucher(periodo: str = "2026-I") -> str:
    year = "2026"
    if periodo:
        import re
        match = re.search(r"(\d{4})", periodo)
        if match:
            year = match.group(1)
    random_num = random.randint(1000, 9999)
    return f"BOU-{year}-{random_num}"

def validar_dni_para_matricula(
    db: Session,
    dni: str,
    exclude_id: str = None,
    es_prematricula: bool = False,
    modulo_numero: int = 1
):
    clean_dni = dni.strip()

    # 0. Primero purgar matrículas vencidas sin pago para liberar vacantes y DNIs falsos
    purgar_matriculas_vencidas_sin_pago(db)

    # 1. Verificar si existe en estudiantes y su condición
    est = db.query(Estudiante).filter(Estudiante.dni == clean_dni).first()
    if est and est.estado_estudiante == "RETIRADO":
        return {
            "valido": False,
            "motivo": "RETIRADO",
            "mensaje": "Estudiante en condición de RETIRADO: Este número de documento registra un retiro formal del CETPRO La Libertad y su DNI no está habilitado para volver a matricularse ni realizar prematrícula. Para solicitar reincorporación debe apersonarse a Secretaría Académica."
        }

    # 2. Verificar matrículas activas existentes
    query = db.query(Matricula).filter(Matricula.dni == clean_dni)
    if exclude_id:
        query = query.filter(Matricula.id != exclude_id)

    activas = query.filter(Matricula.estado_estudiante != "ELIMINADO").all()
    if any(m.estado_estudiante == "RETIRADO" for m in activas):
        return {
            "valido": False,
            "motivo": "RETIRADO",
            "mensaje": "Estudiante en condición de RETIRADO: Su DNI no está habilitado para volver a matricularse ni realizar prematrícula."
        }

    if es_prematricula or modulo_numero > 1:
        duplicado_modulo = next((m for m in activas if m.modulo_numero == modulo_numero), None)
        if duplicado_modulo:
            return {
                "valido": False,
                "motivo": "MODULO_DUPLICADO",
                "mensaje": f"El DNI {clean_dni} ya cuenta con una matrícula activa en el Módulo {modulo_numero} ({duplicado_modulo.id})."
            }
        return {"valido": True}

    if activas:
        return {
            "valido": False,
            "motivo": "YA_REGISTRADO",
            "mensaje": f"Documento ya registrado: El DNI {clean_dni} ya cuenta con un expediente de matrícula activo ({activas[0].id})."
        }

    return {"valido": True}

def purgar_matriculas_vencidas_sin_pago(db: Session, dias_limite: int = 5) -> dict:
    """
    Busca y elimina automáticamente de la base de datos aquellas matrículas que:
    1. Tengan más de 'dias_limite' (5 días) desde su registro.
    2. No tengan ningún pago registrado (monto_pagado <= 0).
    3. Su estado no sea 'PAGADO' ni 'PAGO PARCIAL'.
    
    Libera la vacante del turno y carrera, y elimina el registro huérfano del estudiante
    si fue creado por un bromista, liberando el DNI.
    """
    ahora = datetime.now()
    fecha_corte = ahora.date() - timedelta(days=dias_limite)
    limite_dt = ahora - timedelta(days=dias_limite)

    # Buscar matrículas que excedan los 5 días y no tengan ningún pago
    candidatas = db.query(Matricula).filter(
        Matricula.monto_pagado <= 0,
        Matricula.estado.in_(["PENDIENTE DE PAGO", "PENDIENTE", "VENCIDA"]),
        (Matricula.fecha_registro < fecha_corte) | (Matricula.created_at < limite_dt)
    ).all()

    eliminadas = []
    for mat in candidatas:
        mat_id = mat.id
        mat_dni = mat.dni
        
        # Eliminar la matrícula de la base de datos MySQL
        db.delete(mat)
        db.flush()
        
        # Si el estudiante no tiene otras matrículas y está pendiente o activo, liberar también el DNI
        otras_mat = db.query(Matricula).filter(Matricula.dni == mat_dni).count()
        if otras_mat == 0:
            est = db.query(Estudiante).filter(Estudiante.dni == mat_dni).first()
            if est and est.estado_estudiante in ("ACTIVO", "PENDIENTE"):
                db.delete(est)

        eliminadas.append({"id": mat_id, "dni": mat_dni})

    if eliminadas:
        db.commit()

    return {
        "purgadas_count": len(eliminadas),
        "eliminadas": eliminadas,
        "fecha_ejecucion": ahora.strftime("%Y-%m-%d %H:%M:%S")
    }

