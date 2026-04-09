from sqlalchemy import Column, Integer, String, Boolean, Date, Time, Enum, Text, DECIMAL, ForeignKey, TIMESTAMP
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base


class Rol(Base):
    __tablename__ = "roles"
    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(50), unique=True, nullable=False)
    usuarios = relationship("Usuario", back_populates="rol")


class Usuario(Base):
    __tablename__ = "usuarios"
    id = Column(Integer, primary_key=True, index=True)
    nombre_completo = Column(String(150), nullable=False)
    username = Column(String(80), unique=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    rol_id = Column(Integer, ForeignKey("roles.id"), nullable=False)
    activo = Column(Boolean, default=True)
    creado_en = Column(TIMESTAMP, server_default=func.now())
    rol = relationship("Rol", back_populates="usuarios")
    facturas = relationship("Factura", back_populates="usuario")


class Cliente(Base):
    __tablename__ = "clientes"
    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(200), nullable=False)
    tipo_documento = Column(Enum("NIT", "CC", "CE", "PASAPORTE"), default="NIT")
    numero_documento = Column(String(30), unique=True, nullable=False)
    email = Column(String(150))
    telefono = Column(String(30))
    direccion = Column(String(255))
    activo = Column(Boolean, default=True)
    creado_en = Column(TIMESTAMP, server_default=func.now())
    facturas = relationship("Factura", back_populates="cliente")


class Producto(Base):
    __tablename__ = "productos"
    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(200), nullable=False)
    principio_activo = Column(String(150))
    lote = Column(String(80))
    fecha_vencimiento = Column(Date)
    stock_actual = Column(Integer, default=0)
    stock_minimo = Column(Integer, default=5)
    precio_unitario = Column(DECIMAL(12, 2), nullable=False)
    activo = Column(Boolean, default=True)
    creado_en = Column(TIMESTAMP, server_default=func.now())
    detalles = relationship("DetalleFactura", back_populates="producto")


class Factura(Base):
    __tablename__ = "facturas"
    id = Column(Integer, primary_key=True, index=True)
    numero_factura = Column(String(30), unique=True, nullable=False)
    fecha = Column(Date, nullable=False)
    hora = Column(Time, nullable=False)
    cliente_id = Column(Integer, ForeignKey("clientes.id"), nullable=False)
    usuario_id = Column(Integer, ForeignKey("usuarios.id"), nullable=False)
    subtotal = Column(DECIMAL(14, 2), nullable=False)
    iva = Column(DECIMAL(14, 2), nullable=False)
    total = Column(DECIMAL(14, 2), nullable=False)
    estado = Column(Enum("generada", "anulada", "rechazada_dian"), default="generada")
    motivo_anulacion = Column(Text)
    creado_en = Column(TIMESTAMP, server_default=func.now())
    cliente = relationship("Cliente", back_populates="facturas")
    usuario = relationship("Usuario", back_populates="facturas")
    detalles = relationship("DetalleFactura", back_populates="factura", cascade="all, delete-orphan")
    notas_credito = relationship("NotaCredito", back_populates="factura")


class DetalleFactura(Base):
    __tablename__ = "detalle_factura"
    id = Column(Integer, primary_key=True, index=True)
    factura_id = Column(Integer, ForeignKey("facturas.id"), nullable=False)
    producto_id = Column(Integer, ForeignKey("productos.id"), nullable=False)
    cantidad = Column(Integer, nullable=False)
    precio_unitario = Column(DECIMAL(12, 2), nullable=False)
    subtotal = Column(DECIMAL(14, 2), nullable=False)
    factura = relationship("Factura", back_populates="detalles")
    producto = relationship("Producto", back_populates="detalles")


class NotaCredito(Base):
    __tablename__ = "notas_credito"
    id = Column(Integer, primary_key=True, index=True)
    numero_nota = Column(String(30), unique=True, nullable=False)
    factura_id = Column(Integer, ForeignKey("facturas.id"), nullable=False)
    motivo = Column(Text, nullable=False)
    fecha = Column(Date, nullable=False)
    total = Column(DECIMAL(14, 2), nullable=False)
    estado = Column(Enum("generada", "rechazada_dian"), default="generada")
    creado_en = Column(TIMESTAMP, server_default=func.now())
    factura = relationship("Factura", back_populates="notas_credito")
