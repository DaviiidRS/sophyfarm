# SophyFarm — Backend de Facturación Electrónica

API REST construida con **FastAPI** y **MySQL** para el módulo de facturación electrónica de SophyFarm.

## Estructura del proyecto

```
sophyfarm_backend/
├── app/
│   ├── main.py              # Punto de entrada FastAPI
│   ├── database.py          # Configuración SQLAlchemy + variables de entorno
│   ├── models/
│   │   └── models.py        # Modelos ORM (tablas MySQL)
│   ├── schemas/
│   │   └── schemas.py       # Esquemas Pydantic (validación y serialización)
│   ├── services/
│   │   ├── auth_service.py  # JWT, bcrypt, autenticación
│   │   ├── factura_service.py # Lógica de negocio: crear, anular, nota crédito
│   │   ├── reporte_service.py # Reportes y alertas de inventario
│   │   └── pdf_service.py   # Generación de PDF con ReportLab
│   └── routers/
│       ├── auth.py          # POST /auth/login
│       ├── clientes.py      # CRUD clientes
│       ├── productos.py     # CRUD productos + alertas
│       ├── facturas.py      # Generar, consultar, anular, nota crédito, PDF
│       └── reportes.py      # Ventas, productos más vendidos, alertas
├── sql/
│   └── schema.sql           # DDL completo + datos iniciales
├── seed_admin.py            # Script para crear usuarios iniciales
├── requirements.txt
└── .env.example
```

## Instalación

```bash
# 1. Clonar e instalar dependencias
pip install -r requirements.txt

# 2. Configurar variables de entorno
cp .env.example .env
# Editar .env con tus credenciales de MySQL

# 3. Crear la base de datos
mysql -u root -p < sql/schema.sql

# 4. Crear usuarios iniciales
python seed_admin.py

# 5. Iniciar el servidor
uvicorn app.main:app --reload --port 8000
```

## Endpoints principales

| Método | Ruta | Descripción | Rol |
|--------|------|-------------|-----|
| POST | `/auth/login` | Obtener token JWT | Todos |
| GET | `/clientes/` | Listar / buscar clientes | Autenticado |
| POST | `/clientes/` | Registrar cliente | Autenticado |
| GET | `/productos/` | Listar productos con alertas | Autenticado |
| POST | `/productos/` | Crear producto | Administrador |
| PUT | `/productos/{id}` | Actualizar producto | Administrador |
| POST | `/facturas/` | **Generar factura** | Autenticado |
| GET | `/facturas/` | Consultar facturas (filtros) | Autenticado |
| PATCH | `/facturas/{id}/anular` | Anular factura | Autenticado |
| POST | `/facturas/{id}/nota-credito` | Registrar nota crédito | Autenticado |
| GET | `/facturas/{id}/pdf` | Descargar factura en PDF | Autenticado |
| GET | `/reportes/ventas` | Reporte ventas por fecha | Administrador |
| GET | `/reportes/productos-mas-vendidos` | Top productos | Administrador |
| GET | `/reportes/alertas` | Alertas stock y vencimiento | Autenticado |

## Documentación interactiva

Con el servidor activo, visita:  
`http://localhost:8000/docs` — Swagger UI  
`http://localhost:8000/redoc` — ReDoc

## Usuarios por defecto (seed_admin.py)

| Usuario | Contraseña | Rol |
|---------|-----------|-----|
| `admin` | `sophyfarm2026` | Administrador |
| `auxiliar` | `auxiliar2026` | Auxiliar de facturación |

> **Importante:** Cambia las contraseñas y el `SECRET_KEY` en `.env` antes de desplegar en producción.
