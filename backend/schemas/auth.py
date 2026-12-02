from pydantic import BaseModel
from typing import Optional

class LoginRequest(BaseModel):
    username_or_email: str
    password: str

class TokenResponse(BaseModel):
    id: Optional[int] = None
    access_token: str
    token_type: str = "bearer"
    rol: str
    nombre_completo: str
    cargo: Optional[str] = None
    username: str
    email: str

class UsuarioCreate(BaseModel):
    username: str
    email: str
    password: str
    nombre_completo: str
    cargo: Optional[str] = "Secretaria Académica y Caja"
    rol: str = "secretaria"
    activo: bool = True

class UsuarioUpdate(BaseModel):
    username: Optional[str] = None
    email: Optional[str] = None
    password: Optional[str] = None
    nombre_completo: Optional[str] = None
    cargo: Optional[str] = None
    rol: Optional[str] = None
    activo: Optional[bool] = None

class UsuarioOut(BaseModel):
    id: int
    username: str
    email: str
    nombre_completo: str
    cargo: str
    rol: str
    activo: bool

    class Config:
        from_attributes = True
