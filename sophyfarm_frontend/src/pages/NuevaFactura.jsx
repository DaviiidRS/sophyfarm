import { useState, useEffect } from "react";
import { getClientes, getProductos, crearFactura, descargarPdf } from "../api/endpoints";
import { formatCOP, today, Spinner, ErrorMsg } from "../components/shared";
import { useDebounce } from "../hooks/useDebounce";

const IVA = 0.19;
const STEPS = ["Cliente", "Productos", "Resumen", "Confirmación"];

export default function NuevaFactura() {
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");

  // Paso 0
  const [clienteBusq, setClienteBusq] = useState("");
  const [clientes, setClientes] = useState([]);
  const [loadingClientes, setLoadingClientes] = useState(false);
  const [clienteSeleccionado, setClienteSeleccionado] = useState(null);
  const debouncedCliente = useDebounce(clienteBusq);

  // Paso 1
  const [prodBusq, setProdBusq] = useState("");
  const [productos, setProductos] = useState([]);
  const [loadingProds, setLoadingProds] = useState(false);
  const [items, setItems] = useState([]);
  const debouncedProd = useDebounce(prodBusq);

  // Paso 3
  const [facturaGenerada, setFacturaGenerada] = useState(null);
  const [generando, setGenerando] = useState(false);
  const [descargando, setDescargando] = useState(false);

  useEffect(() => {
    if (step !== 0) return;
    setLoadingClientes(true);
    getClientes(debouncedCliente)
      .then(setClientes)
      .catch(e => setError(e.message))
      .finally(() => setLoadingClientes(false));
  }, [debouncedCliente, step]);

  useEffect(() => {
    if (step !== 1) return;
    setLoadingProds(true);
    getProductos(debouncedProd)
      .then(setProductos)
      .catch(e => setError(e.message))
      .finally(() => setLoadingProds(false));
  }, [debouncedProd, step]);

  function addItem(prod) {
    if (items.find(i => i.id === prod.id)) return;
    setItems(prev => [...prev, { ...prod, cantidad: 1 }]);
  }

  function updateCantidad(id, val) {
    const prod = productos.find(p => p.id === id);
    const max = prod?.stock_actual ?? 999;
    setItems(prev => prev.map(i => i.id === id ? { ...i, cantidad: Math.max(1, Math.min(Number(val), max)) } : i));
  }

  const subtotal = items.reduce((s, i) => s + Number(i.precio_unitario) * i.cantidad, 0);
  const iva = subtotal * IVA;
  const total = subtotal + iva;

  function siguiente() {
    setError("");
    if (step === 0 && !clienteSeleccionado) { setError("Selecciona un cliente para continuar."); return; }
    if (step === 1 && items.length === 0) { setError("Agrega al menos un producto."); return; }
    setStep(s => s + 1);
  }

  async function handleGenerarFactura() {
    setGenerando(true);
    setError("");
    try {
      const payload = {
        cliente_id: clienteSeleccionado.id,
        detalles: items.map(i => ({ producto_id: i.id, cantidad: i.cantidad })),
      };
      const factura = await crearFactura(payload);
      setFacturaGenerada(factura);
      setStep(3);
    } catch (e) {
      setError(e.message);
    } finally {
      setGenerando(false);
    }
  }

  async function handleDescargarPdf() {
    setDescargando(true);
    try {
      await descargarPdf(facturaGenerada.id, facturaGenerada.numero_factura);
    } catch (e) {
      setError(e.message);
    } finally {
      setDescargando(false);
    }
  }

  function nueva() {
    setStep(0); setClienteSeleccionado(null); setClienteBusq("");
    setItems([]); setProdBusq(""); setFacturaGenerada(null); setError("");
  }

  return (
    <div style={{ maxWidth: 820, margin: "0 auto", padding: "1.5rem 1rem", fontFamily: "var(--font-sans)", color: "var(--color-text-primary)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1.5rem" }}>
        <div>
          <div style={{ fontSize: 20, fontWeight: 500 }}>Generar factura electrónica</div>
          <div style={{ fontSize: 13, color: "var(--color-text-secondary)", marginTop: 2 }}>{today()}</div>
        </div>
      </div>

      {step < 3 && (
        <div style={{ display: "flex", alignItems: "center", marginBottom: "2rem" }}>
          {STEPS.slice(0, 3).map((label, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", flex: i < 2 ? 1 : "none" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{
                  width: 28, height: 28, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 12, fontWeight: 500, flexShrink: 0,
                  background: i < step ? "#1D9E75" : i === step ? "#185FA5" : "var(--color-background-secondary)",
                  color: i <= step ? "#fff" : "var(--color-text-secondary)",
                }}>{i < step ? "✓" : i + 1}</div>
                <span style={{ fontSize: 13, fontWeight: i === step ? 500 : 400, color: i === step ? "var(--color-text-primary)" : "var(--color-text-secondary)", whiteSpace: "nowrap" }}>{label}</span>
              </div>
              {i < 2 && <div style={{ flex: 1, height: 1, background: i < step ? "#1D9E75" : "var(--color-border-tertiary)", margin: "0 12px" }} />}
            </div>
          ))}
        </div>
      )}

      <ErrorMsg msg={error} />

      {/* PASO 0 */}
      {step === 0 && (
        <div>
          <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-lg)", padding: "1.25rem" }}>
            <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 12 }}>Buscar cliente</div>
            <input type="text" placeholder="Nombre o NIT..." value={clienteBusq}
              onChange={e => setClienteBusq(e.target.value)}
              style={{ width: "100%", marginBottom: 12, boxSizing: "border-box" }} />
            {loadingClientes ? <Spinner /> : (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {clientes.map(c => (
                  <div key={c.id} onClick={() => setClienteSeleccionado(c)} style={{
                    padding: "10px 14px", borderRadius: "var(--border-radius-md)", cursor: "pointer",
                    border: clienteSeleccionado?.id === c.id ? "2px solid #185FA5" : "0.5px solid var(--color-border-tertiary)",
                    background: clienteSeleccionado?.id === c.id ? "#E6F1FB" : "var(--color-background-secondary)",
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                  }}>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 500, color: clienteSeleccionado?.id === c.id ? "#0C447C" : "var(--color-text-primary)" }}>{c.nombre}</div>
                      <div style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>{c.tipo_documento}: {c.numero_documento} · {c.email}</div>
                    </div>
                    {clienteSeleccionado?.id === c.id && (
                      <span style={{ fontSize: 11, background: "#185FA5", color: "#fff", padding: "3px 10px", borderRadius: "var(--border-radius-md)" }}>Seleccionado</span>
                    )}
                  </div>
                ))}
                {!loadingClientes && clientes.length === 0 && (
                  <div style={{ fontSize: 13, color: "var(--color-text-secondary)", padding: "8px 0" }}>No se encontraron clientes.</div>
                )}
              </div>
            )}
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 16 }}>
            <button onClick={siguiente} style={{ padding: "8px 24px" }}>Siguiente →</button>
          </div>
        </div>
      )}

      {/* PASO 1 */}
      {step === 1 && (
        <div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-lg)", padding: "1.25rem" }}>
              <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 12 }}>Catálogo de productos</div>
              <input type="text" placeholder="Buscar..." value={prodBusq}
                onChange={e => setProdBusq(e.target.value)}
                style={{ width: "100%", marginBottom: 12, boxSizing: "border-box" }} />
              {loadingProds ? <Spinner /> : (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {productos.map(p => {
                    const agregado = !!items.find(i => i.id === p.id);
                    return (
                      <div key={p.id} style={{
                        padding: "10px 12px", borderRadius: "var(--border-radius-md)",
                        border: agregado ? "2px solid #1D9E75" : "0.5px solid var(--color-border-tertiary)",
                        background: agregado ? "#E1F5EE" : "var(--color-background-secondary)",
                      }}>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                          <div style={{ fontSize: 13, fontWeight: 500, color: agregado ? "#085041" : "var(--color-text-primary)" }}>{p.nombre}</div>
                          <div style={{ display: "flex", gap: 4 }}>
                            {p.alerta_stock && <span style={{ fontSize: 11, background: "#FAEEDA", color: "#633806", padding: "2px 7px", borderRadius: "var(--border-radius-md)" }}>Stock bajo</span>}
                            {p.alerta_vencimiento && <span style={{ fontSize: 11, background: "#FCEBEB", color: "#791F1F", padding: "2px 7px", borderRadius: "var(--border-radius-md)" }}>Vence en {p.dias_para_vencer}d</span>}
                          </div>
                        </div>
                        <div style={{ fontSize: 11, color: "var(--color-text-secondary)", marginBottom: 8 }}>
                          {p.principio_activo} · Lote {p.lote} · Stock: {p.stock_actual}
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <span style={{ fontSize: 13, fontWeight: 500 }}>{formatCOP(p.precio_unitario)}</span>
                          <button onClick={() => addItem(p)} disabled={agregado}
                            style={{ fontSize: 12, padding: "4px 12px", opacity: agregado ? 0.5 : 1 }}>
                            {agregado ? "Agregado" : "+ Agregar"}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-lg)", padding: "1.25rem" }}>
              <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 12 }}>Factura en construcción</div>
              {items.length === 0
                ? <div style={{ fontSize: 13, color: "var(--color-text-secondary)" }}>Sin productos aún.</div>
                : <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {items.map(item => (
                      <div key={item.id} style={{ padding: "10px 12px", background: "var(--color-background-secondary)", borderRadius: "var(--border-radius-md)", border: "0.5px solid var(--color-border-tertiary)" }}>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <div style={{ fontSize: 13, fontWeight: 500 }}>{item.nombre}</div>
                          <button onClick={() => setItems(prev => prev.filter(i => i.id !== item.id))}
                            style={{ fontSize: 11, padding: "2px 8px", color: "var(--color-text-danger)" }}>Quitar</button>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <span style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>Cant:</span>
                            <input type="number" min={1} max={item.stock_actual} value={item.cantidad}
                              onChange={e => updateCantidad(item.id, e.target.value)}
                              style={{ width: 60, textAlign: "center", fontSize: 13 }} />
                          </div>
                          <span style={{ fontSize: 13, fontWeight: 500 }}>{formatCOP(Number(item.precio_unitario) * item.cantidad)}</span>
                        </div>
                      </div>
                    ))}
                    <div style={{ borderTop: "0.5px solid var(--color-border-tertiary)", paddingTop: 12, marginTop: 4 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "var(--color-text-secondary)", marginBottom: 4 }}><span>Subtotal</span><span>{formatCOP(subtotal)}</span></div>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "var(--color-text-secondary)", marginBottom: 4 }}><span>IVA 19%</span><span>{formatCOP(iva)}</span></div>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 15, fontWeight: 500 }}><span>Total</span><span>{formatCOP(total)}</span></div>
                    </div>
                  </div>
              }
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 16 }}>
            <button onClick={() => setStep(0)} style={{ padding: "8px 20px" }}>← Atrás</button>
            <button onClick={siguiente} style={{ padding: "8px 24px" }}>Siguiente →</button>
          </div>
        </div>
      )}

      {/* PASO 2 */}
      {step === 2 && clienteSeleccionado && (
        <div>
          <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-lg)", padding: "1.5rem", marginBottom: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "1.25rem" }}>
              <div>
                <div style={{ fontSize: 18, fontWeight: 500 }}>Vista previa de factura</div>
                <div style={{ fontSize: 13, color: "var(--color-text-secondary)" }}>{today()}</div>
              </div>
              <span style={{ background: "#E6F1FB", color: "#0C447C", fontSize: 12, padding: "4px 12px", borderRadius: "var(--border-radius-md)", fontWeight: 500 }}>Borrador</span>
            </div>
            <div style={{ background: "var(--color-background-secondary)", borderRadius: "var(--border-radius-md)", padding: "12px 14px", marginBottom: "1.25rem" }}>
              <div style={{ fontSize: 12, color: "var(--color-text-secondary)", fontWeight: 500, marginBottom: 6 }}>Cliente</div>
              <div style={{ fontSize: 14, fontWeight: 500 }}>{clienteSeleccionado.nombre}</div>
              <div style={{ fontSize: 13, color: "var(--color-text-secondary)" }}>{clienteSeleccionado.tipo_documento}: {clienteSeleccionado.numero_documento}</div>
              <div style={{ fontSize: 13, color: "var(--color-text-secondary)" }}>{clienteSeleccionado.email} · {clienteSeleccionado.telefono}</div>
            </div>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, tableLayout: "fixed" }}>
              <colgroup><col style={{ width: "42%" }} /><col style={{ width: "16%" }} /><col style={{ width: "20%" }} /><col style={{ width: "22%" }} /></colgroup>
              <thead>
                <tr style={{ borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
                  {["Producto", "Cant.", "Precio unit.", "Subtotal"].map(h => (
                    <th key={h} style={{ padding: "6px 8px", textAlign: h === "Producto" ? "left" : "right", color: "var(--color-text-secondary)", fontWeight: 500 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {items.map(item => (
                  <tr key={item.id} style={{ borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
                    <td style={{ padding: "8px", fontWeight: 500 }}>{item.nombre}</td>
                    <td style={{ padding: "8px", textAlign: "right" }}>{item.cantidad}</td>
                    <td style={{ padding: "8px", textAlign: "right" }}>{formatCOP(item.precio_unitario)}</td>
                    <td style={{ padding: "8px", textAlign: "right" }}>{formatCOP(Number(item.precio_unitario) * item.cantidad)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 16 }}>
              <div style={{ minWidth: 220 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "var(--color-text-secondary)", marginBottom: 4 }}><span>Subtotal</span><span>{formatCOP(subtotal)}</span></div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "var(--color-text-secondary)", marginBottom: 8 }}><span>IVA 19%</span><span>{formatCOP(iva)}</span></div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 16, fontWeight: 500, borderTop: "0.5px solid var(--color-border-secondary)", paddingTop: 8 }}><span>Total</span><span>{formatCOP(total)}</span></div>
              </div>
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <button onClick={() => setStep(1)} style={{ padding: "8px 20px" }}>← Atrás</button>
            <button onClick={handleGenerarFactura} disabled={generando}
              style={{ padding: "8px 28px", background: generando ? "var(--color-background-secondary)" : "#185FA5", color: generando ? "var(--color-text-secondary)" : "#fff", border: "none", borderRadius: "var(--border-radius-md)", fontWeight: 500, cursor: generando ? "not-allowed" : "pointer" }}>
              {generando ? "Generando..." : "Generar factura electrónica"}
            </button>
          </div>
        </div>
      )}

      {/* PASO 3 */}
      {step === 3 && facturaGenerada && (
        <div>
          <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-lg)", padding: "2rem", textAlign: "center", marginBottom: 20 }}>
            <div style={{ width: 52, height: 52, borderRadius: "50%", background: "#E1F5EE", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1rem", fontSize: 22, color: "#1D9E75" }}>✓</div>
            <div style={{ fontSize: 20, fontWeight: 500, marginBottom: 6 }}>Factura generada con éxito</div>
            <div style={{ fontSize: 14, color: "var(--color-text-secondary)", marginBottom: "1.5rem" }}>
              La factura <strong>{facturaGenerada.numero_factura}</strong> fue emitida y almacenada en el sistema.
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: "1.5rem" }}>
              {[
                { label: "Número", value: facturaGenerada.numero_factura },
                { label: "Cliente", value: facturaGenerada.nombre_cliente },
                { label: "Total", value: formatCOP(facturaGenerada.total) },
              ].map(m => (
                <div key={m.label} style={{ background: "var(--color-background-secondary)", borderRadius: "var(--border-radius-md)", padding: "12px" }}>
                  <div style={{ fontSize: 12, color: "var(--color-text-secondary)", marginBottom: 4 }}>{m.label}</div>
                  <div style={{ fontSize: 14, fontWeight: 500 }}>{m.value}</div>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
              <button onClick={handleDescargarPdf} disabled={descargando} style={{ padding: "8px 20px" }}>
                {descargando ? "Descargando..." : "Descargar PDF"}
              </button>
              <button onClick={nueva} style={{ padding: "8px 20px" }}>+ Nueva factura</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
