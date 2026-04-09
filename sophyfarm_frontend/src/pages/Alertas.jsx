import { getAlerts } from "../api/endpoints";
import { useFetch } from "../hooks/useFetch";
import { Spinner, ErrorMsg, Badge } from "../components/shared";

export default function Alertas() {
  const { data: alertas, loading, error, refetch } = useFetch(getAlerts);

  const vencimiento = alertas?.filter(a => a.tipo === "vencimiento") || [];
  const stock = alertas?.filter(a => a.tipo === "stock_bajo") || [];

  return (
    <div style={{ maxWidth: 760, margin: "0 auto", padding: "1.5rem 1rem", fontFamily: "var(--font-sans)", color: "var(--color-text-primary)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
        <div style={{ fontSize: 20, fontWeight: 500 }}>Alertas de inventario</div>
        <button onClick={refetch} style={{ fontSize: 12, padding: "5px 14px" }}>Actualizar</button>
      </div>
      <ErrorMsg msg={error} />
      {loading && <Spinner />}
      {!loading && alertas && (
        <>
          <Section titulo="Próximos a vencer" items={vencimiento} empty="No hay productos próximos a vencer." />
          <Section titulo="Stock bajo" items={stock} empty="No hay alertas de stock bajo." />
        </>
      )}
    </div>
  );
}

function Section({ titulo, items, empty }) {
  return (
    <div style={{ marginBottom: "1.5rem" }}>
      <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 10, color: "var(--color-text-secondary)" }}>{titulo} ({items.length})</div>
      {items.length === 0
        ? <div style={{ fontSize: 13, color: "var(--color-text-secondary)", padding: "8px 0" }}>{empty}</div>
        : items.map((a, i) => (
          <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 14px", background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-md)", marginBottom: 8 }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 500 }}>{a.nombre}</div>
              <div style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>{a.detalle}</div>
            </div>
            <Badge tipo={a.tipo} />
          </div>
        ))
      }
    </div>
  );
}
