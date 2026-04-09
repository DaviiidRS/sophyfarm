from datetime import date, datetime
from decimal import Decimal
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.models.models import Factura, DetalleFactura, Producto, NotaCredito
from app.schemas.schemas import FacturaCreate, AnularFacturaRequest
from app.database import IVA_RATE, PREFIJO_FACTURA, PREFIJO_NOTA
from fastapi import HTTPException


def _generar_numero_factura(db: Session) -> str:
    ultimo = db.query(Factura).order_by(Factura.id.desc()).first()
    consecutivo = (ultimo.id + 1) if ultimo else 1
    return f"{PREFIJO_FACTURA}-{consecutivo:06d}"


def _generar_numero_nota(db: Session) -> str:
    ultimo = db.query(NotaCredito).order_by(NotaCredito.id.desc()).first()
    consecutivo = (ultimo.id + 1) if ultimo else 1
    return f"{PREFIJO_NOTA}-{consecutivo:06d}"


def crear_factura(db: Session, data: FacturaCreate, usuario_id: int) -> Factura:
    subtotal = Decimal("0")
    detalles_preparados = []

    for item in data.detalles:
        prod = db.query(Producto).filter(Producto.id == item.producto_id, Producto.activo == True).first()
        if not prod:
            raise HTTPException(status_code=404, detail=f"Producto {item.producto_id} no encontrado")
        if prod.stock_actual < item.cantidad:
            raise HTTPException(
                status_code=400,
                detail=f"Stock insuficiente para '{prod.nombre}'. Disponible: {prod.stock_actual}"
            )
        linea = Decimal(str(prod.precio_unitario)) * item.cantidad
        subtotal += linea
        detalles_preparados.append((prod, item.cantidad, Decimal(str(prod.precio_unitario)), linea))

    iva = subtotal * Decimal(str(IVA_RATE))
    total = subtotal + iva
    ahora = datetime.now()

    factura = Factura(
        numero_factura=_generar_numero_factura(db),
        fecha=ahora.date(),
        hora=ahora.time(),
        cliente_id=data.cliente_id,
        usuario_id=usuario_id,
        subtotal=subtotal,
        iva=iva,
        total=total,
        estado="generada",
    )
    db.add(factura)
    db.flush()

    for prod, cant, precio, sub in detalles_preparados:
        detalle = DetalleFactura(
            factura_id=factura.id,
            producto_id=prod.id,
            cantidad=cant,
            precio_unitario=precio,
            subtotal=sub,
        )
        db.add(detalle)
        prod.stock_actual -= cant

    db.commit()
    db.refresh(factura)
    return factura


def anular_factura(db: Session, factura_id: int, req: AnularFacturaRequest) -> Factura:
    factura = db.query(Factura).filter(Factura.id == factura_id).first()
    if not factura:
        raise HTTPException(status_code=404, detail="Factura no encontrada")
    if factura.estado == "anulada":
        raise HTTPException(status_code=400, detail="La factura ya está anulada")
    factura.estado = "anulada"
    factura.motivo_anulacion = req.motivo
    for det in factura.detalles:
        det.producto.stock_actual += det.cantidad
    db.commit()
    db.refresh(factura)
    return factura


def registrar_nota_credito(db: Session, factura_id: int, motivo: str) -> NotaCredito:
    factura = db.query(Factura).filter(Factura.id == factura_id).first()
    if not factura:
        raise HTTPException(status_code=404, detail="Factura no encontrada")
    if factura.estado == "anulada":
        raise HTTPException(status_code=400, detail="No se puede emitir nota crédito sobre una factura anulada")

    nota = NotaCredito(
        numero_nota=_generar_numero_nota(db),
        factura_id=factura_id,
        motivo=motivo,
        fecha=date.today(),
        total=factura.total,
        estado="generada",
    )
    db.add(nota)
    db.commit()
    db.refresh(nota)
    return nota
