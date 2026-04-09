from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from datetime import date
from app.database import get_db
from app.routers.deps import get_current_user, require_admin
from app.services.reporte_service import reporte_ventas_por_fecha, productos_mas_vendidos, alertas_inventario

router = APIRouter(prefix="/reportes", tags=["Reportes"])


@router.get("/ventas")
def ventas_por_fecha(
    fecha_inicio: date = Query(...),
    fecha_fin: date = Query(...),
    db: Session = Depends(get_db),
    _=Depends(require_admin),
):
    return reporte_ventas_por_fecha(db, fecha_inicio, fecha_fin)


@router.get("/productos-mas-vendidos")
def mas_vendidos(
    fecha_inicio: date = Query(...),
    fecha_fin: date = Query(...),
    limite: int = Query(default=10, ge=1, le=50),
    db: Session = Depends(get_db),
    _=Depends(require_admin),
):
    return productos_mas_vendidos(db, fecha_inicio, fecha_fin, limite)


@router.get("/alertas")
def alertas(db: Session = Depends(get_db), _=Depends(get_current_user)):
    return alertas_inventario(db)
