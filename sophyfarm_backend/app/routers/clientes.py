from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.models import Cliente
from app.schemas.schemas import ClienteCreate, ClienteOut
from app.routers.deps import get_current_user

router = APIRouter(prefix="/clientes", tags=["Clientes"])


@router.get("/", response_model=List[ClienteOut])
def listar_clientes(busqueda: str = "", db: Session = Depends(get_db), _=Depends(get_current_user)):
    q = db.query(Cliente).filter(Cliente.activo == True)
    if busqueda:
        q = q.filter(
            Cliente.nombre.ilike(f"%{busqueda}%") | Cliente.numero_documento.ilike(f"%{busqueda}%")
        )
    return q.all()


@router.post("/", response_model=ClienteOut, status_code=201)
def crear_cliente(data: ClienteCreate, db: Session = Depends(get_db), _=Depends(get_current_user)):
    existe = db.query(Cliente).filter(Cliente.numero_documento == data.numero_documento).first()
    if existe:
        raise HTTPException(status_code=400, detail="Ya existe un cliente con ese número de documento")
    cliente = Cliente(**data.model_dump())
    db.add(cliente)
    db.commit()
    db.refresh(cliente)
    return cliente


@router.get("/{cliente_id}", response_model=ClienteOut)
def obtener_cliente(cliente_id: int, db: Session = Depends(get_db), _=Depends(get_current_user)):
    cliente = db.query(Cliente).filter(Cliente.id == cliente_id, Cliente.activo == True).first()
    if not cliente:
        raise HTTPException(status_code=404, detail="Cliente no encontrado")
    return cliente


@router.put("/{cliente_id}", response_model=ClienteOut)
def actualizar_cliente(cliente_id: int, data: ClienteCreate, db: Session = Depends(get_db), _=Depends(get_current_user)):
    cliente = db.query(Cliente).filter(Cliente.id == cliente_id, Cliente.activo == True).first()
    if not cliente:
        raise HTTPException(status_code=404, detail="Cliente no encontrado")
    doc_existe = db.query(Cliente).filter(
        Cliente.numero_documento == data.numero_documento,
        Cliente.id != cliente_id
    ).first()
    if doc_existe:
        raise HTTPException(status_code=400, detail="Ya existe otro cliente con ese número de documento")
    for field, value in data.model_dump().items():
        setattr(cliente, field, value)
    db.commit()
    db.refresh(cliente)
    return cliente
