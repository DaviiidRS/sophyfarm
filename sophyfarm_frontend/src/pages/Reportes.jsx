import { useState } from "react";
import { getReporteVentas, getProductosMasVendidos } from "../api/endpoints";
import { formatCOP, Spinner, ErrorMsg } from "../components/shared";

function hoy() { return new Date().toISOString().split("T")[0]; }
function inicioMes() { const d = new Date(); d.setDate(1); return d.toISOString().split("T")[0]; }

export default function Reportes() {
  const [fechaInicio, setFechaInicio] = useState(inicioMes());
  const [fechaFin, setFechaFin] = useState(hoy());
  const [ventas, setVentas] = useState(null);
  const [topProd, setTopProd] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function generar(e) {
    e.preventDefault();
    setLoading(true); setError("");
    try {
      const [v, p] = await Promise.all([
        getReporteVentas(fechaInicio, fechaFin),
        getProductosMasVendidos(fechaInicio, fechaFin),
      ]);
      setVentas(v); setTopProd(p);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }

  const totalGeneral = ventas?.reduce((s, r) => s + Number(r.total_ventas), 0) || 0;
  const totalFacturas = ventas?.reduce((s, r) => s + r.total_facturas, 0) || 0;

  return (
    <div style={{ maxWidth: 860, margin: "0 auto", padding: "1.5rem 1rem", fontFamily: "var(--font-sans)", color: "var(--color-text-primary)" }}>
      <div style={{ fontSize: 20, fontWeight: 500, marginBottom: "1.5rem" }}>Reportes de facturación</div>
      <ErrorMsg msg={error} />

      <form onSubmit={generar} style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-lg)", padding: "1.25rem", marginBottom: 20, display: "flex", gap: 16, alignItems: "flex-end" }}>
        <div>
          <label style={{ display: "block", fontSize: 12, color: "var(--color-text-secondary)", marginBottom: 4 }}>Fecha inicio</label>
          <input type="date" value={fechaInicio} onChange={e => setFechaInicio(e.target.value)} />
        </div>
        <div>
          <label style={{ display: "block", fontSize: 12, color: "var(--color-text-secondary)", marginBottom: 4 }}>Fecha fin</label>
          <input type="date" value={fechaFin} onChange={e => setFechaFin(e.target.value)} />
        </div>
        <button type="submit" style={{ padding: "8px 24px" }}>Generar reporte</button>
      </form>

      {loading && <Spinner />}

      {!loading && ventas && (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
            {[
              { label: "Total facturado", value: formatCOP(totalGeneral) },
              { label: "Facturas emitidas", value: totalFacturas },
            ].map(m => (
              <div key={m.label} style={{ background: "var(--color-background-secondary)", borderRadius: "var(--border-radius-md)", padding: "1rem" }}>
                <div style={{ fontSize: 12, color: "var(--color-text-secondary)", marginBottom: 4 }}>{m.label}</div>
                <div style={{ fontSize: 24, fontWeight: 500 }}>{m.value}</div>
              </div>
            ))}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-lg)", padding: "1.25rem" }}>
              <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 12 }}>Ventas por fecha</div>
              {ventas.length === 0
                ? <div style={{ fontSize: 13, color: "var(--color-text-secondary)" }}>Sin datos en el período.</div>
                : ventas.map(r => (
                  <div key={r.fecha} style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", borderBottom: "0.5px solid var(--color-border-tertiary)", fontSize: 13 }}>
                    <span style={{ color: "var(--color-text-secondary)" }}>{r.fecha}</span>
                    <div style={{ display: "flex", gap: 16 }}>
                      <span>{r.total_facturas} fact.</span>
                      <span style={{ fontWeight: 500 }}>{formatCOP(r.total_ventas)}</span>
                    </div>
                  </div>
                ))
              }
            </div>

            <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-lg)", padding: "1.25rem" }}>
              <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 12 }}>Productos más vendidos</div>
              {topProd?.length === 0
                ? <div style={{ fontSize: 13, color: "var(--color-text-secondary)" }}>Sin datos en el período.</div>
                : topProd?.map((p, i) => (
                  <div key={p.producto_id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "7px 0", borderBottom: "0.5px solid var(--color-border-tertiary)", fontSize: 13 }}>
                    <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                      <span style={{ fontSize: 11, background: "var(--color-background-secondary)", color: "var(--color-text-secondary)", width: 20, height: 20, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</span>
                      <span>{p.nombre}</span>
                    </div>
                    <div style={{ display: "flex", gap: 12 }}>
                      <span style={{ color: "var(--color-text-secondary)" }}>{p.total_unidades} ud.</span>
                      <span style={{ fontWeight: 500 }}>{formatCOP(p.total_ingresos)}</span>
                    </div>
                  </div>
                ))
              }
            </div>
          </div>
        </>
      )}
    </div>
  );
}
