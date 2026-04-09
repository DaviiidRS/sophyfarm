import { useAuth } from "../../context/AuthContext";

export default function Navbar({ page, setPage }) {
  const { user, logout } = useAuth();

  const links = [
    { id: "factura",  label: "Nueva factura" },
    { id: "consulta", label: "Consultar facturas" },
    { id: "clientes", label: "Clientes" },
    { id: "alertas",  label: "Alertas" },
    ...(user?.rol === "administrador"
      ? [{ id: "reportes", label: "Reportes" }]
      : []),
  ];

  return (
    <nav style={{
      background: "var(--color-background-primary)",
      borderBottom: "0.5px solid var(--color-border-tertiary)",
      padding: "0 1.5rem",
      display: "flex", alignItems: "center", justifyContent: "space-between",
      height: 52,
    }}>
      {/* Izquierda: logo + links */}
      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        <div style={{ fontSize: 13, fontWeight: 500, color: "#1D9E75", letterSpacing: "0.06em", flexShrink: 0 }}>
          SophyFarm
        </div>
        <div style={{ display: "flex", gap: 2 }}>
          {links.map(l => (
            <button
              key={l.id}
              onClick={() => setPage(l.id)}
              style={{
                fontSize: 13, padding: "6px 12px",
                border: "none", borderRadius: "var(--border-radius-md)",
                background: page === l.id ? "var(--color-background-secondary)" : "transparent",
                color: page === l.id ? "var(--color-text-primary)" : "var(--color-text-secondary)",
                fontWeight: page === l.id ? 500 : 400,
                cursor: "pointer",
              }}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>

      {/* Derecha: usuario + salir */}
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ fontSize: 13, color: "var(--color-text-secondary)" }}>{user?.nombre}</span>
        <span style={{
          fontSize: 11, background: "#E1F5EE", color: "#085041",
          padding: "2px 8px", borderRadius: "var(--border-radius-md)", fontWeight: 500,
        }}>
          {user?.rol}
        </span>
        <button onClick={logout} style={{ fontSize: 12, padding: "4px 12px" }}>Salir</button>
      </div>
    </nav>
  );
}
