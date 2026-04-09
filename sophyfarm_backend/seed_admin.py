"""
Ejecutar una vez para crear el usuario administrador inicial.
Uso: python seed_admin.py
"""
from app.database import SessionLocal
from app.models.models import Usuario, Rol
from app.services.auth_service import hash_password

db = SessionLocal()

rol_admin = db.query(Rol).filter(Rol.nombre == "administrador").first()
if not rol_admin:
    print("ERROR: Ejecuta primero el schema.sql en tu base de datos MySQL.")
    db.close()
    exit(1)

existe = db.query(Usuario).filter(Usuario.username == "admin").first()
if existe:
    print("El usuario admin ya existe.")
else:
    admin = Usuario(
        nombre_completo="Administrador SophyFarm",
        username="admin",
        password_hash=hash_password("sophyfarm2026"),
        rol_id=rol_admin.id,
        activo=True,
    )
    db.add(admin)

    rol_aux = db.query(Rol).filter(Rol.nombre == "auxiliar_facturacion").first()
    aux = Usuario(
        nombre_completo="Auxiliar de Facturación",
        username="auxiliar",
        password_hash=hash_password("auxiliar2026"),
        rol_id=rol_aux.id,
        activo=True,
    )
    db.add(aux)
    db.commit()
    print("Usuarios creados exitosamente:")
    print("  admin / sophyfarm2026  (administrador)")
    print("  auxiliar / auxiliar2026  (auxiliar_facturacion)")

db.close()
