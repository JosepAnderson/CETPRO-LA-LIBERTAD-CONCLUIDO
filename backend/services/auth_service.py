import hashlib
import hmac
import os
import secrets
from datetime import datetime, timedelta
from jose import jwt

try:
    import bcrypt as _bcrypt
except Exception:
    _bcrypt = None

SECRET_KEY = os.getenv("SECRET_KEY", "cetpro_la_libertad_secret_token_key_2026_xyz")
ALGORITHM = os.getenv("ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "480"))
_PBKDF2_ITERATIONS = 120_000


def verify_password(plain_password: str, hashed_or_plain: str) -> bool:
    if not plain_password or not hashed_or_plain:
        return False

    # 1. Formato PBKDF2-SHA256 propio: pbkdf2_sha256$<salt_hex>$<digest_hex>
    if hashed_or_plain.startswith("pbkdf2_sha256$"):
        try:
            _, salt_hex, expected_hex = hashed_or_plain.split("$", 2)
            derived = hashlib.pbkdf2_hmac(
                "sha256",
                plain_password.encode("utf-8"),
                bytes.fromhex(salt_hex),
                _PBKDF2_ITERATIONS,
            ).hex()
            return hmac.compare_digest(derived, expected_hex)
        except Exception:
            return False

    # 2. Formato bcrypt ($2a$, $2b$, $2y$) verificado directamente sin passlib
    if hashed_or_plain.startswith(("$2a$", "$2b$", "$2y$")) and _bcrypt is not None:
        try:
            pw_bytes = plain_password.encode("utf-8")[:72]
            return bool(_bcrypt.checkpw(pw_bytes, hashed_or_plain.encode("utf-8")))
        except Exception:
            return False

    # 3. Compatibilidad con contraseñas iniciales de semilla (database.sql)
    return hmac.compare_digest(plain_password, hashed_or_plain)


def get_password_hash(password: str) -> str:
    salt_hex = secrets.token_hex(16)
    derived = hashlib.pbkdf2_hmac(
        "sha256",
        password.encode("utf-8"),
        bytes.fromhex(salt_hex),
        _PBKDF2_ITERATIONS,
    ).hex()
    return f"pbkdf2_sha256${salt_hex}${derived}"

def create_access_token(data: dict, expires_delta: timedelta = None) -> str:
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt
