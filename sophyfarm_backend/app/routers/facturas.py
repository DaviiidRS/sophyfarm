from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import date
import io
from app.database import get_db
from app.models.models import Factura, Cliente
from app.schemas.schemas import FacturaCreate, FacturaOut, AnularFacturaRequest, NotaCreditoCreate, NotaCreditoOut
from app.routers.deps import get_current_user
from app.services.factura_service import crear_factura, anular_factura, registrar_nota_credito
from app.services.pdf_service import generar_pdf_factura

router = APIRouter(prefix="/facturas", tags=["Facturas"])


def _serializar(f: Factura) -> dict:
    return {
        "id": f.id,
        "numero_factura": f.numero_factura,
        "fecha": f.fecha,
        "hora": f.hora,
        "cliente_id": f.cliente_id,
        "nombre_cliente": f.cliente.nombre,
        "usuario_id": f.usuario_id,
        "subtotal": f.subtotal,
        "iva": f.iva,
        "total": f.total,
        "estado": f.estado,
        "detalles": [
            {
                "id": d.id,
                "producto_id": d.producto_id,
                "nombre_producto": d.producto.nombre,
                "cantidad": d.cantidad,
                "precio_unitario": d.precio_unitario,
                "subtotal": d.subtotal,
            }
            for d in f.detalles
        ],
    }


@router.post("/", response_model=FacturaOut, status_code=201)
def generar_factura(data: FacturaCreate, db: Session = Depends(get_db), usuario=Depends(get_current_user)):
    factura = crear_factura(db, data, usuario.id)
    return _serializar(factura)


@router.get("/", response_model=List[FacturaOut])
def consultar_facturas(
    numero: Optional[str] = None,
    cliente_id: Optional[int] = None,
    fecha_inicio: Optional[date] = None,
    fecha_fin: Optional[date] = None,
    estado: Optional[str] = None,
    db: Session = Depends(get_db),
    _=Depends(get_current_user),
):
    q = db.query(Factura)
    if numero:
        q = q.filter(Factura.numero_factura.ilike(f"%{numero}%"))
    if cliente_id:
        q = q.filter(Factura.cliente_id == cliente_id)
    if fecha_inicio:
        q = q.filter(Factura.fecha >= fecha_inicio)
    if fecha_fin:
        q = q.filter(Factura.fecha <= fecha_fin)
    if estado:
        q = q.filter(Factura.estado == estado)
    facturas = q.order_by(Factura.fecha.desc(), Factura.hora.desc()).all()
    return [_serializar(f) for f in facturas]


@router.get("/{factura_id}", response_model=FacturaOut)
def obtener_factura(factura_id: int, db: Session = Depends(get_db), _=Depends(get_current_user)):
    f = db.query(Factura).filter(Factura.id == factura_id).first()
    if not f:
        raise HTTPException(status_code=404, detail="Factura no encontrada")
    return _serializar(f)


@router.patch("/{factura_id}/anular", response_model=FacturaOut)
def anular(factura_id: int, req: AnularFacturaRequest, db: Session = Depends(get_db), _=Depends(get_current_user)):
    f = anular_factura(db, factura_id, req)
    return _serializar(f)


@router.post("/{factura_id}/nota-credito", response_model=NotaCreditoOut, status_code=201)
def nota_credito(factura_id: int, data: NotaCreditoCreate, db: Session = Depends(get_db), _=Depends(get_current_user)):
    nota = registrar_nota_credito(db, factura_id, data.motivo)
    return {
        "id": nota.id,
        "numero_nota": nota.numero_nota,
        "factura_id": str(nota.factura_id),
        "motivo": nota.motivo,
        "fecha": nota.fecha,
        "total": nota.total,
        "estado": nota.estado,
    }


@router.get("/{factura_id}/pdf")
def descargar_pdf(factura_id: int, db: Session = Depends(get_db), _=Depends(get_current_user)):
    f = db.query(Factura).filter(Factura.id == factura_id).first()
    if not f:
        raise HTTPException(status_code=404, detail="Factura no encontrada")
    factura_data = {
        **_serializar(f),
        "cliente": {
            "nombre": f.cliente.nombre,
            "numero_documento": f.cliente.numero_documento,
            "email": f.cliente.email or "",
            "telefono": f.cliente.telefono or "",
        },
    }
    pdf_bytes = generar_pdf_factura(factura_data)
    return StreamingResponse(
        io.BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="factura_{f.numero_factura}.pdf"'},
    )
