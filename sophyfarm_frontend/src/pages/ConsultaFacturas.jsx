import { useState } from "react";
import { getFacturas, anularFactura, registrarNotaCredito, descargarPdf } from "../api/endpoints";
import { formatCOP, Spinner, ErrorMsg, Badge } from "../components/shared";

export default function ConsultaFacturas() {
  const [filtros, setFiltros] = useState({ numero: "", fecha_inicio: "", fecha_fin: "", estado: "" });
  const [facturas, setFacturas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [buscado, setBuscado] = useState(false);

  const [modal, setModal] = useState(null);
  const [motivoInput, setMotivoInput] = useState("");
  const [procesando, setProcesando] = useState(false);

  async function buscar(e) {
    e.preventDefault();
    setLoading(true); setError(""); setBuscado(true);
    try {
      const data = await getFacturas(filtros);
      setFacturas(data);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }

  async function confirmarAccion() {
    if (!motivoInput.trim()) { setError("Ingresa un motivo."); return; }
    setProcesando(true); setError("");
    try {
      if (modal.tipo === "anular") await anularFactura(modal.factura.id, motivoInput);
      else await registrarNotaCredito(modal.factura.id, motivoInput);
      setModal(null); setMotivoInput("");
      const data = await getFacturas(filtros);
      setFacturas(data);
    } catch (e) { setError(e.message); }
    finally { setProcesando(false); }
  }

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: "1.5rem 1rem", fontFamily: "var(--font-sans)", color: "var(--color-text-primary)" }}>
      <div style={{ fontSize: 20, fontWeight: 500, marginBottom: "1.5rem" }}>Consultar facturas</div>
      <ErrorMsg msg={error} />

      <form onSubmit={buscar} style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-lg)", padding: "1.25rem", marginBottom: 20 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 12, marginBottom: 12 }}>
          <div>
            <label style={{ display: "block", fontSize: 12, color: "var(--color-text-secondary)", marginBottom: 4 }}>N° factura</label>
            <input type="text" value={filtros.numero} onChange={e => setFiltros(f => ({ ...f, numero: e.target.value }))} placeholder="FE-000001" style={{ width: "100%", boxSizing: "border-box" }} />
          </div>
          <div>
            <label style={{ display: "block", fontSize: 12, color: "var(--color-text-secondary)", marginBottom: 4 }}>Fecha inicio</label>
            <input type="date" value={filtros.fecha_inicio} onChange={e => setFiltros(f => ({ ...f, fecha_inicio: e.target.value }))} style={{ width: "100%", boxSizing: "border-box" }} />
          </div>
          <div>
            <label style={{ display: "block", fontSize: 12, color: "var(--color-text-secondary)", marginBottom: 4 }}>Fecha fin</label>
            <input type="date" value={filtros.fecha_fin} onChange={e => setFiltros(f => ({ ...f, fecha_fin: e.target.value }))} style={{ width: "100%", boxSizing: "border-box" }} />
          </div>
          <div>
            <label style={{ display: "block", fontSize: 12, color: "var(--color-text-secondary)", marginBottom: 4 }}>Estado</label>
            <select value={filtros.estado} onChange={e => setFiltros(f => ({ ...f, estado: e.target.value }))} style={{ width: "100%", boxSizing: "border-box" }}>
              <option value="">Todos</option>
              <option value="generada">Generada</option>
              <option value="anulada">Anulada</option>
            </select>
          </div>
        </div>
        <button type="submit" style={{ padding: "8px 24px" }}>Buscar</button>
      </form>

      {loading && <Spinner />}

      {!loading && buscado && (
        facturas.length === 0
          ? <div style={{ fontSize: 13, color: "var(--color-text-secondary)", padding: "1rem 0" }}>No se encontraron facturas con los criterios ingresados.</div>
          : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {facturas.map(f => (
                <div key={f.id} style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-lg)", padding: "1rem 1.25rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                    <div>
                      <div style={{ fontSize: 15, fontWeight: 500 }}>{f.numero_factura}</div>
                      <div style={{ fontSize: 13, color: "var(--color-text-secondary)" }}>{f.nombre_cliente} · {f.fecha}</div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <Badge tipo={f.estado} />
                      <span style={{ fontSize: 15, fontWeight: 500 }}>{formatCOP(f.total)}</span>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button onClick={() => descargarPdf(f.id, f.numero_factura)} style={{ fontSize: 12, padding: "4px 12px" }}>PDF</button>
                    {f.estado === "generada" && (
                      <>
                        <button onClick={() => { setModal({ tipo: "anular", factura: f }); setMotivoInput(""); setError(""); }} style={{ fontSize: 12, padding: "4px 12px" }}>Anular</button>
                        <button onClick={() => { setModal({ tipo: "nota", factura: f }); setMotivoInput(""); setError(""); }} style={{ fontSize: 12, padding: "4px 12px" }}>Nota crédito</button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )
      )}

      {modal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 }}>
          <div style={{ background: "var(--color-background-primary)", borderRadius: "var(--border-radius-lg)", padding: "1.5rem", width: 400, border: "0.5px solid var(--color-border-tertiary)" }}>
            <div style={{ fontSize: 16, fontWeight: 500, marginBottom: 8 }}>
              {modal.tipo === "anular" ? "Anular factura" : "Registrar nota crédito"}
            </div>
            <div style={{ fontSize: 13, color: "var(--color-text-secondary)", marginBottom: 14 }}>
              {modal.factura.numero_factura} — {modal.factura.nombre_cliente}
            </div>
            <ErrorMsg msg={error} />
            <label style={{ display: "block", fontSize: 13, color: "var(--color-text-secondary)", marginBottom: 6 }}>Motivo *</label>
            <textarea value={motivoInput} onChange={e => setMotivoInput(e.target.value)} rows={3}
              style={{ width: "100%", boxSizing: "border-box", marginBottom: 16, fontSize: 13, padding: 8, borderRadius: "var(--border-radius-md)", border: "0.5px solid var(--color-border-tertiary)", background: "var(--color-background-primary)", color: "var(--color-text-primary)" }} />
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
              <button onClick={() => setModal(null)} style={{ padding: "7px 16px" }}>Cancelar</button>
              <button onClick={confirmarAccion} disabled={procesando}
                style={{ padding: "7px 16px", background: "#185FA5", color: "#fff", border: "none", borderRadius: "var(--border-radius-md)", fontWeight: 500, cursor: procesando ? "not-allowed" : "pointer" }}>
                {procesando ? "Procesando..." : "Confirmar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
