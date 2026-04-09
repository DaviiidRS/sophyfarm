from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import date, timedelta
from app.database import get_db
from app.models.models import Producto
from app.schemas.schemas import ProductoCreate, ProductoUpdate, ProductoOut
from app.routers.deps import get_current_user, require_admin

router = APIRouter(prefix="/productos", tags=["Productos"])


def _enriquecer(p: Producto) -> dict:
    hoy = date.today()
    dias = (p.fecha_vencimiento - hoy).days if p.fecha_vencimiento else None
    return {
        **{c.name: getattr(p, c.name) for c in p.__table__.columns},
        "dias_para_vencer": dias,
        "alerta_stock": p.stock_actual <= p.stock_minimo,
        "alerta_vencimiento": dias is not None and dias <= 30,
    }


@router.get("/", response_model=List[ProductoOut])
def listar_productos(busqueda: str = "", db: Session = Depends(get_db), _=Depends(get_current_user)):
    q = db.query(Producto).filter(Producto.activo == True)
    if busqueda:
        q = q.filter(
            Producto.nombre.ilike(f"%{busqueda}%") | Producto.principio_activo.ilike(f"%{busqueda}%")
        )
    return [_enriquecer(p) for p in q.all()]


@router.post("/", response_model=ProductoOut, status_code=201)
def crear_producto(data: ProductoCreate, db: Session = Depends(get_db), _=Depends(require_admin)):
    prod = Producto(**data.model_dump())
    db.add(prod)
    db.commit()
    db.refresh(prod)
    return _enriquecer(prod)


@router.put("/{producto_id}", response_model=ProductoOut)
def actualizar_producto(producto_id: int, data: ProductoUpdate, db: Session = Depends(get_db), _=Depends(require_admin)):
    prod = db.query(Producto).filter(Producto.id == producto_id, Producto.activo == True).first()
    if not prod:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    for field, value in data.model_dump(exclude_none=True).items():
        setattr(prod, field, value)
    db.commit()
    db.refresh(prod)
    return _enriquecer(prod)


@router.delete("/{producto_id}", status_code=204)
def eliminar_producto(producto_id: int, db: Session = Depends(get_db), _=Depends(require_admin)):
    prod = db.query(Producto).filter(Producto.id == producto_id, Producto.activo == True).first()
    if not prod:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    prod.activo = False
    db.commit()
