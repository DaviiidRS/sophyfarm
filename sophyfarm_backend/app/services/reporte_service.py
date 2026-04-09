from sqlalchemy.orm import Session
from sqlalchemy import func, text
from app.models.models import Factura, DetalleFactura, Producto
from datetime import date


def reporte_ventas_por_fecha(db: Session, fecha_inicio: date, fecha_fin: date):
    rows = (
        db.query(
            Factura.fecha,
            func.count(Factura.id).label("total_facturas"),
            func.sum(Factura.total).label("total_ventas"),
        )
        .filter(Factura.fecha.between(fecha_inicio, fecha_fin), Factura.estado == "generada")
        .group_by(Factura.fecha)
        .order_by(Factura.fecha)
        .all()
    )
    return [{"fecha": r.fecha, "total_facturas": r.total_facturas, "total_ventas": float(r.total_ventas)} for r in rows]


def productos_mas_vendidos(db: Session, fecha_inicio: date, fecha_fin: date, limite: int = 10):
    rows = (
        db.query(
            Producto.id.label("producto_id"),
            Producto.nombre,
            func.sum(DetalleFactura.cantidad).label("total_unidades"),
            func.sum(DetalleFactura.subtotal).label("total_ingresos"),
        )
        .join(DetalleFactura, DetalleFactura.producto_id == Producto.id)
        .join(Factura, Factura.id == DetalleFactura.factura_id)
        .filter(Factura.fecha.between(fecha_inicio, fecha_fin), Factura.estado == "generada")
        .group_by(Producto.id, Producto.nombre)
        .order_by(func.sum(DetalleFactura.cantidad).desc())
        .limit(limite)
        .all()
    )
    return [
        {"producto_id": r.producto_id, "nombre": r.nombre, "total_unidades": r.total_unidades, "total_ingresos": float(r.total_ingresos)}
        for r in rows
    ]


def alertas_inventario(db: Session):
    from datetime import timedelta
    hoy = date.today()
    umbral_venc = hoy + timedelta(days=30)
    alertas = []

    prox_vencer = db.query(Producto).filter(
        Producto.activo == True,
        Producto.fecha_vencimiento != None,
        Producto.fecha_vencimiento <= umbral_venc,
        Producto.fecha_vencimiento >= hoy,
    ).all()

    for p in prox_vencer:
        dias = (p.fecha_vencimiento - hoy).days
        alertas.append({"tipo": "vencimiento", "producto_id": p.id, "nombre": p.nombre, "detalle": f"Vence en {dias} días ({p.fecha_vencimiento})"})

    stock_bajo = db.query(Producto).filter(
        Producto.activo == True,
        Producto.stock_actual <= Producto.stock_minimo,
    ).all()

    for p in stock_bajo:
        alertas.append({"tipo": "stock_bajo", "producto_id": p.id, "nombre": p.nombre, "detalle": f"Stock actual {p.stock_actual} <= mínimo {p.stock_minimo}"})

    return alertas
