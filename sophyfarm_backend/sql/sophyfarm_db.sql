-- ============================================================
-- SophyFarm - Script de base de datos MySQL
-- Ejecutar como: mysql -u root -p < sophyfarm_db.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS sophyfarm_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE sophyfarm_db;

-- Usuario de aplicación (ajustar contraseña en producción)
CREATE USER IF NOT EXISTS 'sophyfarm_user'@'localhost' IDENTIFIED BY 'sophyfarm_pass';
GRANT ALL PRIVILEGES ON sophyfarm_db.* TO 'sophyfarm_user'@'localhost';
FLUSH PRIVILEGES;

-- ─── Tablas ───────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS usuarios (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    nombre          VARCHAR(100)  NOT NULL,
    email           VARCHAR(120)  NOT NULL UNIQUE,
    username        VARCHAR(60)   NOT NULL UNIQUE,
    hashed_password VARCHAR(255)  NOT NULL,
    rol             ENUM('administrador','auxiliar_facturacion') NOT NULL DEFAULT 'auxiliar_facturacion',
    activo          BOOLEAN NOT NULL DEFAULT TRUE,
    creado_en       DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS clientes (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    nombre      VARCHAR(150) NOT NULL,
    nit         VARCHAR(20)  NOT NULL UNIQUE,
    email       VARCHAR(120),
    telefono    VARCHAR(20),
    direccion   VARCHAR(200),
    activo      BOOLEAN NOT NULL DEFAULT TRUE,
    creado_en   DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS productos (
    id                 INT AUTO_INCREMENT PRIMARY KEY,
    nombre             VARCHAR(150) NOT NULL,
    principio_activo   VARCHAR(100),
    lote               VARCHAR(50),
    fecha_vencimiento  DATE,
    stock_actual       INT          NOT NULL DEFAULT 0,
    stock_minimo       INT          NOT NULL DEFAULT 10,
    precio_unitario    DECIMAL(12,2) NOT NULL,
    activo             BOOLEAN NOT NULL DEFAULT TRUE,
    creado_en          DATETIME DEFAULT CURRENT_TIMESTAMP,
    actualizado_en     DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS facturas (
    id               INT AUTO_INCREMENT PRIMARY KEY,
    numero           VARCHAR(20)   NOT NULL UNIQUE,
    fecha_emision    DATE          NOT NULL,
    cliente_id       INT           NOT NULL,
    usuario_id       INT           NOT NULL,
    subtotal         DECIMAL(14,2) NOT NULL DEFAULT 0,
    iva              DECIMAL(14,2) NOT NULL DEFAULT 0,
    total            DECIMAL(14,2) NOT NULL DEFAULT 0,
    estado           ENUM('borrador','generada','anulada') NOT NULL DEFAULT 'generada',
    estado_dian      ENUM('pendiente','enviada','validada','rechazada') NOT NULL DEFAULT 'pendiente',
    motivo_anulacion TEXT,
    pdf_path         VARCHAR(255),
    creado_en        DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (cliente_id) REFERENCES clientes(id),
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS detalle_factura (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    factura_id      INT           NOT NULL,
    producto_id     INT           NOT NULL,
    cantidad        INT           NOT NULL,
    precio_unitario DECIMAL(12,2) NOT NULL,
    subtotal        DECIMAL(14,2) NOT NULL,
    FOREIGN KEY (factura_id) REFERENCES facturas(id) ON DELETE CASCADE,
    FOREIGN KEY (producto_id) REFERENCES productos(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS notas_credito (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    numero      VARCHAR(20)   NOT NULL UNIQUE,
    factura_id  INT           NOT NULL,
    motivo      TEXT          NOT NULL,
    valor       DECIMAL(14,2) NOT NULL,
    fecha       DATE          NOT NULL,
    estado_dian ENUM('pendiente','enviada','validada','rechazada') NOT NULL DEFAULT 'pendiente',
    creado_en   DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (factura_id) REFERENCES facturas(id)
) ENGINE=InnoDB;

-- ─── Índices adicionales ──────────────────────────────────────────────────────

CREATE INDEX idx_facturas_fecha    ON facturas(fecha_emision);
CREATE INDEX idx_facturas_cliente  ON facturas(cliente_id);
CREATE INDEX idx_detalle_factura   ON detalle_factura(factura_id);
CREATE INDEX idx_detalle_producto  ON detalle_factura(producto_id);

-- ─── Datos iniciales ──────────────────────────────────────────────────────────

-- Contraseña: Admin2026! (bcrypt hash generado con passlib)
INSERT INTO usuarios (nombre, email, username, hashed_password, rol) VALUES
('Administrador SophyFarm', 'admin@sophyfarm.com', 'admin',
 '$2b$12$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'administrador'),
('Auxiliar Facturación', 'auxiliar@sophyfarm.com', 'auxiliar',
 '$2b$12$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'auxiliar_facturacion');

INSERT INTO clientes (nombre, nit, email, telefono, direccion) VALUES
('Agrícola Los Pinos S.A.S',    '900123456-7', 'compras@lospinos.com',    '310 555 0101', 'Cra. 15 #40-20, Bogotá'),
('Ganadería El Rancho Ltda',    '800987321-2', 'admin@elrancho.com.co',   '315 555 0202', 'Km 5 vía Villavicencio'),
('Veterinaria San Roque',       '901456789-1', 'vet@sanroque.co',         '320 555 0303', 'Cl. 8 #12-34, Fusagasugá');

INSERT INTO productos (nombre, principio_activo, lote, fecha_vencimiento, stock_actual, stock_minimo, precio_unitario) VALUES
('Amoxicilina 500mg',  'Amoxicilina',     'L-2024-001', '2026-08-15', 120, 20, 4500.00),
('Ivermectina 1%',     'Ivermectina',     'L-2024-002', '2025-12-31', 8,   10, 18000.00),
('Enrofloxacina 10%',  'Enrofloxacina',   'L-2024-003', '2027-03-20', 55,  15, 32000.00),
('Vitamina B12',       'Cianocobalamina', 'L-2024-004', '2026-11-10', 3,   10, 9800.00),
('Oxitetraciclina 20%','Oxitetraciclina', 'L-2024-005', '2026-06-01', 40,  10, 27500.00);
