from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.schemas.schemas import LoginRequest, Token
from app.services.auth_service import autenticar_usuario, crear_token

router = APIRouter(prefix="/auth", tags=["Autenticación"])


@router.post("/login", response_model=Token)
def login(data: LoginRequest, db: Session = Depends(get_db)):
    usuario = autenticar_usuario(db, data.username, data.password)
    if not usuario:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Credenciales inválidas")
    token = crear_token({"sub": str(usuario.id), "rol": usuario.rol.nombre})
    return Token(
        access_token=token,
        token_type="bearer",
        usuario_id=usuario.id,
        nombre=usuario.nombre_completo,
        rol=usuario.rol.nombre,
    )
