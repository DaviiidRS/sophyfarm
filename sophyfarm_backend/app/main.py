from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine
from app.models.models import Base
from app.routers import auth, clientes, productos, facturas, reportes

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="SophyFarm - API de Facturación Electrónica",
    description="Backend para el módulo de facturación electrónica de SophyFarm",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(clientes.router)
app.include_router(productos.router)
app.include_router(facturas.router)
app.include_router(reportes.router)


@app.get("/", tags=["Health"])
def root():
    return {"status": "ok", "sistema": "SophyFarm Facturación Electrónica v1.0"}
