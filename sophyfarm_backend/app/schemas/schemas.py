from pydantic import BaseModel, EmailStr, field_validator
from typing import Optional, List
from datetime import date, time, datetime
from decimal import Decimal
from enum import Enum


class TipoDocumento(str, Enum):
    NIT = "NIT"
    CC = "CC"
    CE = "CE"
    PASAPORTE = "PASAPORTE"


class EstadoFactura(str, Enum):
    generada = "generada"
    anulada = "anulada"
    rechazada_dian = "rechazada_dian"


# --- Auth ---
class LoginRequest(BaseModel):
    username: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str
    usuario_id: int
    nombre: str
    rol: str


# --- Clientes ---
class ClienteCreate(BaseModel):
    nombre: str
    tipo_documento: TipoDocumento = TipoDocumento.NIT
    numero_documento: str
    email: Optional[str] = None
    telefono: Optional[str] = None
    direccion: Optional[str] = None

class ClienteOut(ClienteCreate):
    id: int
    activo: bool
    class Config:
        from_attributes = True


# --- Productos ---
class ProductoCreate(BaseModel):
    nombre: str
    principio_activo: Optional[str] = None
    lote: Optional[str] = None
    fecha_vencimiento: Optional[date] = None
    stock_actual: int = 0
    stock_minimo: int = 5
    precio_unitario: Decimal

class ProductoUpdate(BaseModel):
    nombre: Optional[str] = None
    principio_activo: Optional[str] = None
    lote: Optional[str] = None
    fecha_vencimiento: Optional[date] = None
    stock_actual: Optional[int] = None
    stock_minimo: Optional[int] = None
    precio_unitario: Optional[Decimal] = None

class ProductoOut(ProductoCreate):
    id: int
    activo: bool
    dias_para_vencer: Optional[int] = None
    alerta_stock: bool = False
    alerta_vencimiento: bool = False
    class Config:
        from_attributes = True


# --- Facturas ---
class DetalleFacturaIn(BaseModel):
    producto_id: int
    cantidad: int

    @field_validator("cantidad")
    @classmethod
    def cantidad_positiva(cls, v):
        if v <= 0:
            raise ValueError("La cantidad debe ser mayor a 0")
        return v

class DetalleFacturaOut(BaseModel):
    id: int
    producto_id: int
    nombre_producto: str
    cantidad: int
    precio_unitario: Decimal
    subtotal: Decimal
    class Config:
        from_attributes = True

class FacturaCreate(BaseModel):
    cliente_id: int
    detalles: List[DetalleFacturaIn]

    @field_validator("detalles")
    @classmethod
    def al_menos_un_detalle(cls, v):
        if not v:
            raise ValueError("La factura debe tener al menos un producto")
        return v

class FacturaOut(BaseModel):
    id: int
    numero_factura: str
    fecha: date
    hora: time
    cliente_id: int
    nombre_cliente: str
    usuario_id: int
    subtotal: Decimal
    iva: Decimal
    total: Decimal
    estado: EstadoFactura
    detalles: List[DetalleFacturaOut]
    class Config:
        from_attributes = True

class AnularFacturaRequest(BaseModel):
    motivo: str


# --- Notas Crédito ---
class NotaCreditoCreate(BaseModel):
    motivo: str

class NotaCreditoOut(BaseModel):
    id: int
    numero_nota: str
    factura_id: str
    motivo: str
    fecha: date
    total: Decimal
    estado: str
    class Config:
        from_attributes = True


# --- Reportes ---
class ReporteVentasOut(BaseModel):
    fecha: date
    total_facturas: int
    total_ventas: Decimal

class ProductoMasVendidoOut(BaseModel):
    producto_id: int
    nombre: str
    total_unidades: int
    total_ingresos: Decimal

class AlertaOut(BaseModel):
    tipo: str
    producto_id: int
    nombre: str
    detalle: str
