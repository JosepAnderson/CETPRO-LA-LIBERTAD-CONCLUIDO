from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session
from typing import List
from decimal import Decimal
import re

from database import get_db
from models.carrera import Carrera
from models.modulo import Modulo
from models.turno import Turno
from models.periodo import PeriodoAcademico
from models.costo import CostoConfig
from models.matricula import Matricula
from schemas.carrera import CarreraCreate, CarreraUpdate, CarreraOut
from schemas.config import TurnoOut, TurnoCreate, TurnoUpdate, PeriodoOut, PeriodoCreate, PeriodoUpdate, CostoOut, CostoUpdate

router = APIRouter(prefix="/api/config", tags=["⚙️ Configuración Institucional (Directorado)"])

# ----------------- CARRERAS Y MÓDULOS -----------------
@router.get("/carreras", response_model=List[CarreraOut])
def listar_carreras(db: Session = Depends(get_db)):
    return db.query(Carrera).order_by(Carrera.numero.asc()).all()

@router.post("/carreras", response_model=CarreraOut)
def crear_carrera(data: CarreraCreate, db: Session = Depends(get_db)):
    clean_name = data.nombre.strip()
    if not clean_name:
        raise HTTPException(status_code=400, detail="El nombre de la carrera es obligatorio.")

    slug = re.sub(r"[^a-z0-9]+", "-", clean_name.lower()).strip("-")
    existing = db.query(Carrera).filter(func.lower(Carrera.nombre) == clean_name.lower()).first()
    if existing:
        raise HTTPException(status_code=400, detail="Ya existe una carrera con ese nombre.")

    max_num = db.query(func.max(Carrera.numero)).scalar() or 0
    next_num = data.numero if (data.numero and not db.query(Carrera).filter(Carrera.numero == data.numero).first()) else (max_num + 1)
    car_id = slug or f"carrera-{next_num}"
    if db.query(Carrera).filter((Carrera.id == car_id) | (Carrera.route_slug == car_id)).first():
        car_id = f"{car_id}-{next_num}"

    nueva = Carrera(
        id=car_id,
        numero=next_num,
        nombre=clean_name,
        route_slug=car_id,
        category=data.category,
        badge=data.badge or "Técnico",
        horas=data.horas or "1,020 hrs",
        cupo_total=data.cupo_total or 25,
        costo_modulo=data.costo_modulo or Decimal("105.00"),
        activa=data.activa
    )
    db.add(nueva)
    db.flush()

    m1_nom = data.modulo1_nombre.strip() if data.modulo1_nombre else f"Fundamentos y Operaciones Básicas en {clean_name}"
    m2_nom = data.modulo2_nombre.strip() if data.modulo2_nombre else f"Técnicas Intermedias y Procesos en {clean_name}"
    m3_nom = data.modulo3_nombre.strip() if data.modulo3_nombre else f"Especialización Avanzada y Calidad en {clean_name}"
    m4_nom = data.modulo4_nombre.strip() if data.modulo4_nombre else f"Gestión Productiva y Titulación en {clean_name}"

    modulos = [
        Modulo(carrera_id=car_id, numero=1, nombre=m1_nom, horas=255, costo=data.costo_modulo, activo=True),
        Modulo(carrera_id=car_id, numero=2, nombre=m2_nom, horas=255, costo=data.costo_modulo, activo=True),
        Modulo(carrera_id=car_id, numero=3, nombre=m3_nom, horas=255, costo=data.costo_modulo, activo=True),
        Modulo(carrera_id=car_id, numero=4, nombre=m4_nom, horas=255, costo=data.costo_modulo, activo=True),
    ]
    db.add_all(modulos)
    db.commit()
    db.refresh(nueva)
    return nueva

@router.put("/carreras/{id}", response_model=CarreraOut)
def actualizar_carrera(id: str, data: CarreraUpdate, db: Session = Depends(get_db)):
    car = db.query(Carrera).filter(Carrera.id == id).first()
    if not car:
        raise HTTPException(status_code=404, detail="Carrera no encontrada.")

    if data.nombre is not None:
        new_name = data.nombre.strip()
        dup = db.query(Carrera).filter(
            func.lower(Carrera.nombre) == new_name.lower(),
            Carrera.id != car.id
        ).first()
        if dup:
            raise HTTPException(status_code=400, detail="Ya existe otra carrera con ese nombre.")
        if new_name != car.nombre:
            db.query(Matricula).filter(Matricula.carrera_id == car.id).update({Matricula.carrera_nombre: new_name})
        car.nombre = new_name
    if data.category is not None:
        car.category = data.category
    if data.badge is not None:
        car.badge = data.badge
    if data.horas is not None:
        car.horas = data.horas
    if data.cupo_total is not None:
        car.cupo_total = data.cupo_total
    if data.costo_modulo is not None:
        car.costo_modulo = data.costo_modulo
    if data.activa is not None:
        car.activa = data.activa

    if data.modulos is not None:
        for mod_in in data.modulos:
            mod_obj = db.query(Modulo).filter(
                Modulo.carrera_id == car.id,
                Modulo.numero == mod_in.numero
            ).first()
            if mod_obj:
                mod_obj.nombre = mod_in.nombre
                mod_obj.horas = mod_in.horas
                mod_obj.costo = mod_in.costo
                mod_obj.activo = mod_in.activo
            else:
                db.add(Modulo(
                    carrera_id=car.id,
                    numero=mod_in.numero,
                    nombre=mod_in.nombre,
                    horas=mod_in.horas,
                    costo=mod_in.costo,
                    activo=mod_in.activo,
                ))

    db.commit()
    db.refresh(car)
    return car

@router.patch("/carreras/{id}/toggle")
def alternar_estado_carrera(id: str, db: Session = Depends(get_db)):
    car = db.query(Carrera).filter(Carrera.id == id).first()
    if not car:
        raise HTTPException(status_code=404, detail="Carrera no encontrada.")
    car.activa = not car.activa
    db.commit()
    return {"ok": True, "activa": car.activa, "mensaje": f"Carrera '{car.nombre}' {'activada' if car.activa else 'desactivada'}."}

@router.patch("/carreras/{career_id}/modulos/{numero}/toggle")
def alternar_estado_modulo(career_id: str, numero: int, db: Session = Depends(get_db)):
    mod = db.query(Modulo).filter(Modulo.carrera_id == career_id, Modulo.numero == numero).first()
    if not mod:
        raise HTTPException(status_code=404, detail="Módulo no encontrado.")
    mod.activo = not mod.activo
    db.commit()
    return {"ok": True, "activo": mod.activo}

@router.delete("/carreras/{id}")
def eliminar_carrera(id: str, db: Session = Depends(get_db)):
    car = db.query(Carrera).filter(Carrera.id == id).first()
    if not car:
        raise HTTPException(status_code=404, detail="Carrera no encontrada.")
    en_uso = db.query(Matricula).filter(Matricula.carrera_id == id).count()
    if en_uso > 0:
        raise HTTPException(
            status_code=400,
            detail=f"No se puede eliminar la carrera '{car.nombre}' porque tiene {en_uso} matrícula(s) registradas. Puede desactivarla en su lugar."
        )
    db.delete(car)
    db.commit()
    return {"ok": True, "mensaje": f"Carrera '{car.nombre}' eliminada permanentemente."}

# ----------------- TURNOS -----------------
@router.get("/turnos", response_model=List[TurnoOut])
def listar_turnos(db: Session = Depends(get_db)):
    return db.query(Turno).order_by(Turno.id.asc()).all()

@router.post("/turnos", response_model=TurnoOut)
def crear_turno(data: TurnoCreate, db: Session = Depends(get_db)):
    clean_name = data.nombre.strip()
    if not clean_name:
        raise HTTPException(status_code=400, detail="El nombre del turno es obligatorio.")
    dup = db.query(Turno).filter(func.lower(Turno.nombre) == clean_name.lower()).first()
    if dup:
        raise HTTPException(status_code=400, detail=f"Ya existe un turno registrado con el nombre '{dup.nombre}'.")
    nuevo = Turno(
        nombre=clean_name,
        horario=data.horario.strip(),
        activo=data.activo,
        descripcion=data.descripcion
    )
    db.add(nuevo)
    db.commit()
    db.refresh(nuevo)
    return nuevo

@router.put("/turnos/{id}", response_model=TurnoOut)
def actualizar_turno(id: int, data: TurnoUpdate, db: Session = Depends(get_db)):
    t = db.query(Turno).filter(Turno.id == id).first()
    if not t:
        raise HTTPException(status_code=404, detail="Turno no encontrado.")
    if data.nombre is not None:
        clean_name = data.nombre.strip()
        dup = db.query(Turno).filter(func.lower(Turno.nombre) == clean_name.lower(), Turno.id != id).first()
        if dup:
            raise HTTPException(status_code=400, detail=f"Ya existe otro turno con el nombre '{dup.nombre}'.")
        t.nombre = clean_name
    if data.horario is not None:
        t.horario = data.horario.strip()
    if data.activo is not None:
        t.activo = data.activo
    if data.descripcion is not None:
        t.descripcion = data.descripcion
    db.commit()
    db.refresh(t)
    return t

@router.patch("/turnos/{id}/toggle")
def alternar_estado_turno(id: int, db: Session = Depends(get_db)):
    t = db.query(Turno).filter(Turno.id == id).first()
    if not t:
        raise HTTPException(status_code=404, detail="Turno no encontrado.")
    t.activo = not t.activo
    db.commit()
    return {"ok": True, "activo": t.activo, "mensaje": f"Turno '{t.nombre}' {'activado' if t.activo else 'desactivado'}."}

@router.delete("/turnos/{id}")
def eliminar_turno(id: int, db: Session = Depends(get_db)):
    t = db.query(Turno).filter(Turno.id == id).first()
    if not t:
        raise HTTPException(status_code=404, detail="Turno no encontrado.")
    db.delete(t)
    db.commit()
    return {"ok": True}

# ----------------- PERIODOS ACADÉMICOS -----------------
@router.get("/periodos", response_model=List[PeriodoOut])
def listar_periodos(db: Session = Depends(get_db)):
    return db.query(PeriodoAcademico).order_by(PeriodoAcademico.id.asc()).all()

@router.get("/periodo-activo", response_model=PeriodoOut)
def obtener_periodo_activo(db: Session = Depends(get_db)):
    p = db.query(PeriodoAcademico).filter(PeriodoAcademico.activo == True).first()
    if not p:
        raise HTTPException(status_code=404, detail="No hay periodo activo.")
    return p

@router.post("/periodos", response_model=PeriodoOut)
def crear_periodo(data: PeriodoCreate, db: Session = Depends(get_db)):
    clean_code = data.codigo.strip()
    if not clean_code:
        raise HTTPException(status_code=400, detail="El código del periodo es obligatorio.")
    dup = db.query(PeriodoAcademico).filter(func.lower(PeriodoAcademico.codigo) == clean_code.lower()).first()
    if dup:
        raise HTTPException(status_code=400, detail=f"Ya existe un periodo con el código '{dup.codigo}'.")
    if data.activo:
        db.query(PeriodoAcademico).update({PeriodoAcademico.activo: False})
    nuevo = PeriodoAcademico(
        codigo=clean_code,
        nombre=data.nombre.strip(),
        fecha_inicio=data.fecha_inicio,
        fecha_cierre=data.fecha_cierre,
        plazo_dias_reserva=data.plazo_dias_reserva,
        activo=data.activo
    )
    db.add(nuevo)
    db.commit()
    db.refresh(nuevo)
    return nuevo

@router.put("/periodos/{id}", response_model=PeriodoOut)
def actualizar_periodo(id: int, data: PeriodoUpdate, db: Session = Depends(get_db)):
    p = db.query(PeriodoAcademico).filter(PeriodoAcademico.id == id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Periodo no encontrado.")
    if data.codigo is not None:
        clean_code = data.codigo.strip()
        dup = db.query(PeriodoAcademico).filter(func.lower(PeriodoAcademico.codigo) == clean_code.lower(), PeriodoAcademico.id != id).first()
        if dup:
            raise HTTPException(status_code=400, detail=f"Ya existe otro periodo con el código '{dup.codigo}'.")
        p.codigo = clean_code
    if data.activo:
        db.query(PeriodoAcademico).filter(PeriodoAcademico.id != id).update({PeriodoAcademico.activo: False})
    if data.nombre is not None:
        p.nombre = data.nombre.strip()
    if data.fecha_inicio is not None:
        p.fecha_inicio = data.fecha_inicio
    if data.fecha_cierre is not None:
        p.fecha_cierre = data.fecha_cierre
    if data.plazo_dias_reserva is not None:
        p.plazo_dias_reserva = data.plazo_dias_reserva
    if data.activo is not None:
        p.activo = data.activo
    db.commit()
    db.refresh(p)
    return p

@router.patch("/periodos/{id}/toggle")
def alternar_periodo(id: int, db: Session = Depends(get_db)):
    p = db.query(PeriodoAcademico).filter(PeriodoAcademico.id == id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Periodo no encontrado.")
    nuevo_estado = not p.activo
    if nuevo_estado:
        db.query(PeriodoAcademico).filter(PeriodoAcademico.id != id).update({PeriodoAcademico.activo: False})
    p.activo = nuevo_estado
    db.commit()
    return {"ok": True, "activo": p.activo}

@router.delete("/periodos/{id}")
def eliminar_periodo(id: int, db: Session = Depends(get_db)):
    p = db.query(PeriodoAcademico).filter(PeriodoAcademico.id == id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Periodo no encontrado.")
    db.delete(p)
    db.commit()
    return {"ok": True}

# ----------------- COSTOS OFICIALES -----------------
@router.get("/costos", response_model=CostoOut)
def obtener_costo_oficial(db: Session = Depends(get_db)):
    c = db.query(CostoConfig).first()
    if not c:
        raise HTTPException(status_code=404, detail="Configuración de costos no encontrada.")
    return c

@router.put("/costos", response_model=CostoOut)
def actualizar_costo_oficial(data: CostoUpdate, db: Session = Depends(get_db)):
    c = db.query(CostoConfig).first()
    if not c:
        c = CostoConfig()
        db.add(c)
    c.costo_total = data.costo_total
    c.pago_parcial_permitido = data.pago_parcial_permitido
    c.porcentaje_parcial = data.porcentaje_parcial
    c.monto_parcial = data.monto_parcial
    if data.aplicar_global:
        db.query(Carrera).update({Carrera.costo_modulo: data.costo_total})
        db.query(Modulo).update({Modulo.costo: data.costo_total})
    if data.plazo_dias_reserva is not None and data.plazo_dias_reserva > 0:
        db.query(PeriodoAcademico).filter(PeriodoAcademico.activo == True).update(
            {PeriodoAcademico.plazo_dias_reserva: data.plazo_dias_reserva}
        )
    db.commit()
    db.refresh(c)
    return c
