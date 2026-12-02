from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session
from datetime import datetime
from database import get_db
from models.usuario import Usuario
from schemas.auth import LoginRequest, TokenResponse, UsuarioOut, UsuarioCreate, UsuarioUpdate
from services.auth_service import verify_password, get_password_hash, create_access_token

router = APIRouter(prefix="/api/auth", tags=["🔐 Autenticación & Usuarios"])

@router.post("/login", response_model=TokenResponse)
def login(creds: LoginRequest, db: Session = Depends(get_db)):
    identifier = creds.username_or_email.strip().lower()

    # Buscar por email o username sin distinguir mayúsculas/minúsculas
    user = db.query(Usuario).filter(
        (func.lower(Usuario.email) == identifier) | (func.lower(Usuario.username) == identifier)
    ).first()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Credenciales incorrectas: Usuario o correo no registrado."
        )

    raw_pass = creds.password or ""
    if not (verify_password(raw_pass, user.password) or verify_password(raw_pass.strip(), user.password)):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Credenciales incorrectas: Contraseña no válida."
        )

    if not user.activo:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Cuenta desactivada: Comuníquese con la Dirección General del CETPRO."
        )

    # Actualizar fecha de último acceso
    user.ultimo_acceso = datetime.now()
    db.commit()

    # Generar Token JWT
    token_data = {
        "sub": user.username,
        "email": user.email,
        "rol": user.rol,
        "id": user.id
    }
    access_token = create_access_token(data=token_data)

    return TokenResponse(
        id=user.id,
        access_token=access_token,
        token_type="bearer",
        rol=user.rol,
        nombre_completo=user.nombre_completo,
        cargo=user.cargo,
        username=user.username,
        email=user.email
    )

@router.get("/usuarios", response_model=list[UsuarioOut])
def listar_usuarios(db: Session = Depends(get_db)):
    return db.query(Usuario).order_by(Usuario.id.asc()).all()

@router.post("/usuarios", response_model=UsuarioOut, status_code=status.HTTP_201_CREATED)
def crear_usuario(data: UsuarioCreate, db: Session = Depends(get_db)):
    clean_user = data.username.strip().lower()
    clean_email = data.email.strip().lower()
    if not clean_user or not clean_email or not data.password.strip():
        raise HTTPException(status_code=400, detail="Usuario, correo y contraseña obligatorios.")

    dup = db.query(Usuario).filter(
        (func.lower(Usuario.username) == clean_user) | (func.lower(Usuario.email) == clean_email)
    ).first()
    if dup:
        raise HTTPException(status_code=400, detail="El usuario o correo ya está registrado.")

    nuevo = Usuario(
        username=clean_user,
        email=clean_email,
        password=get_password_hash(data.password.strip()),
        nombre_completo=data.nombre_completo.strip(),
        cargo=(data.cargo or "Secretaria Académica y Caja").strip(),
        rol=data.rol or "secretaria",
        activo=data.activo,
    )
    db.add(nuevo)
    db.commit()
    db.refresh(nuevo)
    return nuevo

@router.put("/usuarios/{user_id}", response_model=UsuarioOut)
def actualizar_usuario(user_id: int, data: UsuarioUpdate, db: Session = Depends(get_db)):
    user = db.query(Usuario).filter(Usuario.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado.")

    if data.username is not None:
        clean_u = data.username.strip().lower()
        dup_u = db.query(Usuario).filter(func.lower(Usuario.username) == clean_u, Usuario.id != user_id).first()
        if dup_u:
            raise HTTPException(status_code=400, detail="El nombre de usuario ya está en uso por otra cuenta.")
        user.username = clean_u
    if data.email is not None:
        clean_e = data.email.strip().lower()
        dup_e = db.query(Usuario).filter(func.lower(Usuario.email) == clean_e, Usuario.id != user_id).first()
        if dup_e:
            raise HTTPException(status_code=400, detail="El correo ya está registrado en otra cuenta.")
        user.email = clean_e
    if data.nombre_completo is not None:
        user.nombre_completo = data.nombre_completo.strip()
    if data.cargo is not None:
        user.cargo = data.cargo.strip()
    if data.rol is not None:
        user.rol = data.rol
    if data.activo is not None:
        user.activo = data.activo
    if data.password is not None and data.password.strip():
        user.password = get_password_hash(data.password.strip())

    db.commit()
    db.refresh(user)
    return user

@router.patch("/usuarios/{user_id}/toggle", response_model=UsuarioOut)
def toggle_usuario(user_id: int, db: Session = Depends(get_db)):
    user = db.query(Usuario).filter(Usuario.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado.")
    user.activo = not user.activo
    db.commit()
    db.refresh(user)
    return user

@router.delete("/usuarios/{user_id}")
def eliminar_usuario(user_id: int, db: Session = Depends(get_db)):
    user = db.query(Usuario).filter(Usuario.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado.")
    if user.rol == "directorado":
        raise HTTPException(status_code=400, detail="No se puede eliminar la cuenta del Directorado.")
    db.delete(user)
    db.commit()
    return {"ok": True, "mensaje": f"Usuario '{user.username}' eliminado correctamente."}
