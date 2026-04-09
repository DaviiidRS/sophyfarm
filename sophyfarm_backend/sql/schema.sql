CREATE DATABASE IF NOT EXISTS sophyfarm CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE sophyfarm;

CREATE TABLE roles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL UNIQUE
);

INSERT INTO roles (nombre) VALUES ('administrador'), ('auxiliar_facturacion');

CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre_completo VARCHAR(150) NOT NULL,
    username VARCHAR(80) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    rol_id INT NOT NULL,
    activo BOOLEAN DEFAULT TRUE,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (rol_id) REFERENCES roles(id)
);

CREATE TABLE clientes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(200) NOT NULL,
    tipo_documento ENUM('NIT','CC','CE','PASAPORTE') DEFAULT 'NIT',
    numero_documento VARCHAR(30) NOT NULL UNIQUE,
    email VARCHAR(150),
    telefono VARCHAR(30),
    direccion VARCHAR(255),
    activo BOOLEAN DEFAULT TRUE,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE productos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(200) NOT NULL,
    principio_activo VARCHAR(150),
    lote VARCHAR(80),
    fecha_vencimiento DATE,
    stock_actual INT NOT NULL DEFAULT 0,
    stock_minimo INT NOT NULL DEFAULT 5,
    precio_unitario DECIMAL(12,2) NOT NULL,
    activo BOOLEAN DEFAULT TRUE,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE facturas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    numero_factura VARCHAR(30) NOT NULL UNIQUE,
    fecha DATE NOT NULL,
    hora TIME NOT NULL,
    cliente_id INT NOT NULL,
    usuario_id INT NOT NULL,
    subtotal DECIMAL(14,2) NOT NULL,
    iva DECIMAL(14,2) NOT NULL,
    total DECIMAL(14,2) NOT NULL,
    estado ENUM('generada','anulada','rechazada_dian') DEFAULT 'generada',
    motivo_anulacion TEXT,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (cliente_id) REFERENCES clientes(id),
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);

CREATE TABLE detalle_factura (
    id INT AUTO_INCREMENT PRIMARY KEY,
    factura_id INT NOT NULL,
    producto_id INT NOT NULL,
    cantidad INT NOT NULL,
    precio_unitario DECIMAL(12,2) NOT NULL,
    subtotal DECIMAL(14,2) NOT NULL,
    FOREIGN KEY (factura_id) REFERENCES facturas(id),
    FOREIGN KEY (producto_id) REFERENCES productos(id)
);

CREATE TABLE notas_credito (
    id INT AUTO_INCREMENT PRIMARY KEY,
    numero_nota VARCHAR(30) NOT NULL UNIQUE,
    factura_id INT NOT NULL,
    motivo TEXT NOT NULL,
    fecha DATE NOT NULL,
    total DECIMAL(14,2) NOT NULL,
    estado ENUM('generada','rechazada_dian') DEFAULT 'generada',
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (factura_id) REFERENCES facturas(id)
);

INSERT INTO clientes (nombre, tipo_documento, numero_documento, email, telefono, direccion) VALUES
('Agrícola Los Pinos S.A.S', 'NIT', '900123456-7', 'compras@lospinos.com', '3105550101', 'Cra 5 #10-20, Bogotá'),
('Ganadería El Rancho Ltda', 'NIT', '800987321-2', 'admin@elrancho.com.co', '3155550202', 'Km 3 vía Mosquera'),
('Veterinaria San Roque', 'NIT', '901456789-1', 'vet@sanroque.co', '3205550303', 'Cll 12 #8-45, Facatativá');

INSERT INTO productos (nombre, principio_activo, lote, fecha_vencimiento, stock_actual, stock_minimo, precio_unitario) VALUES
('Amoxicilina 500mg', 'Amoxicilina', 'L-2024-001', '2026-08-15', 120, 10, 4500.00),
('Ivermectina 1%', 'Ivermectina', 'L-2024-002', '2025-12-31', 8, 10, 18000.00),
('Enrofloxacina 10%', 'Enrofloxacina', 'L-2024-003', '2027-03-20', 55, 10, 32000.00),
('Vitamina B12', 'Cianocobalamina', 'L-2024-004', '2026-11-10', 3, 5, 9800.00),
('Oxitetraciclina 20%', 'Oxitetraciclina', 'L-2024-005', '2026-06-01', 40, 10, 27500.00);
