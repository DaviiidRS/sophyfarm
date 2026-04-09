import { useState, useCallback } from "react";
import { getClientes, crearCliente } from "../api/endpoints";
import { useFetch } from "../hooks/useFetch";
import { useDebounce } from "../hooks/useDebounce";
import { Spinner, ErrorMsg } from "../components/shared";

const TIPO_DOC_OPTS = ["NIT", "CC", "CE", "PASAPORTE"];

const FORM_VACIO = {
  nombre: "",
  tipo_documento: "NIT",
  numero_documento: "",
  email: "",
  telefono: "",
  direccion: "",
};

function validar(form) {
  const errs = {};
  if (!form.nombre.trim()) errs.nombre = "El nombre es obligatorio.";
  if (!form.numero_documento.trim()) errs.numero_documento = "El número de documento es obligatorio.";
  if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
    errs.email = "Correo electrónico inválido.";
  return errs;
}

export default function Clientes() {
  const [busqueda, setBusqueda] = useState("");
  const debouncedBusqueda = useDebounce(busqueda);

  const fetchClientes = useCallback(
    () => getClientes(debouncedBusqueda),
    [debouncedBusqueda]
  );
  const { data: clientes, loading, error: fetchError, refetch } = useFetch(fetchClientes, [debouncedBusqueda]);

  const [vista, setVista] = useState("lista"); // "lista" | "nuevo" | "detalle"
  const [clienteDetalle, setClienteDetalle] = useState(null);

  const [form, setForm] = useState(FORM_VACIO);
  const [formErrors, setFormErrors] = useState({});
  const [guardando, setGuardando] = useState(false);
  const [errorGuardar, setErrorGuardar] = useState("");
  const [exito, setExito] = useState("");

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
    if (formErrors[name]) setFormErrors(fe => ({ ...fe, [name]: "" }));
  }

  async function handleGuardar(e) {
    e.preventDefault();
    const errs = validar(form);
    if (Object.keys(errs).length > 0) { setFormErrors(errs); return; }
    setGuardando(true); setErrorGuardar(""); setExito("");
    try {
      await crearCliente(form);
      setExito(`Cliente "${form.nombre}" registrado exitosamente.`);
      setForm(FORM_VACIO);
      setFormErrors({});
      refetch();
      setTimeout(() => { setVista("lista"); setExito(""); }, 1800);
    } catch (e) {
      setErrorGuardar(e.message);
    } finally {
      setGuardando(false);
    }
  }

  function cancelar() {
    setForm(FORM_VACIO);
    setFormErrors({});
    setErrorGuardar("");
    setExito("");
    setVista("lista");
  }

  return (
    <div style={{ maxWidth: 860, margin: "0 auto", padding: "1.5rem 1rem", fontFamily: "var(--font-sans)", color: "var(--color-text-primary)" }}>

      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
        <div>
          <div style={{ fontSize: 20, fontWeight: 500 }}>
            {vista === "lista" && "Clientes"}
            {vista === "nuevo" && "Registrar cliente"}
            {vista === "detalle" && "Detalle del cliente"}
          </div>
          {vista === "lista" && (
            <div style={{ fontSize: 13, color: "var(--color-text-secondary)", marginTop: 2 }}>
              {clientes ? `${clientes.length} cliente${clientes.length !== 1 ? "s" : ""} registrado${clientes.length !== 1 ? "s" : ""}` : ""}
            </div>
          )}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {vista !== "lista" && (
            <button onClick={cancelar} style={{ padding: "7px 16px", fontSize: 13 }}>← Volver</button>
          )}
          {vista === "lista" && (
            <button
              onClick={() => { setVista("nuevo"); setForm(FORM_VACIO); setFormErrors({}); setErrorGuardar(""); setExito(""); }}
              style={{ padding: "7px 18px", fontSize: 13, background: "#185FA5", color: "#fff", border: "none", borderRadius: "var(--border-radius-md)", fontWeight: 500, cursor: "pointer" }}
            >
              + Nuevo cliente
            </button>
          )}
        </div>
      </div>

      {/* VISTA: lista */}
      {vista === "lista" && (
        <>
          <div style={{ marginBottom: 16 }}>
            <input
              type="text"
              placeholder="Buscar por nombre o número de documento..."
              value={busqueda}
              onChange={e => setBusqueda(e.target.value)}
              style={{ width: "100%", boxSizing: "border-box" }}
            />
          </div>

          <ErrorMsg msg={fetchError} />

          {loading && <Spinner />}

          {!loading && clientes && clientes.length === 0 && (
            <div style={{ textAlign: "center", padding: "3rem 1rem", background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-lg)" }}>
              <div style={{ fontSize: 14, color: "var(--color-text-secondary)", marginBottom: 12 }}>
                {busqueda ? "No se encontraron clientes con esa búsqueda." : "Aún no hay clientes registrados."}
              </div>
              {!busqueda && (
                <button
                  onClick={() => setVista("nuevo")}
                  style={{ padding: "7px 18px", background: "#185FA5", color: "#fff", border: "none", borderRadius: "var(--border-radius-md)", fontWeight: 500, cursor: "pointer", fontSize: 13 }}
                >
                  Registrar primer cliente
                </button>
              )}
            </div>
          )}

          {!loading && clientes && clientes.length > 0 && (
            <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-lg)", overflow: "hidden" }}>
              {/* Cabecera tabla */}
              <div style={{ display: "grid", gridTemplateColumns: "2fr 1.2fr 1.5fr 1fr 80px", gap: 0, padding: "10px 16px", borderBottom: "0.5px solid var(--color-border-tertiary)", background: "var(--color-background-secondary)" }}>
                {["Nombre", "Documento", "Correo", "Teléfono", ""].map(h => (
                  <div key={h} style={{ fontSize: 12, fontWeight: 500, color: "var(--color-text-secondary)" }}>{h}</div>
                ))}
              </div>
              {/* Filas */}
              {clientes.map((c, idx) => (
                <div
                  key={c.id}
                  style={{
                    display: "grid", gridTemplateColumns: "2fr 1.2fr 1.5fr 1fr 80px", gap: 0,
                    padding: "12px 16px", alignItems: "center",
                    borderBottom: idx < clientes.length - 1 ? "0.5px solid var(--color-border-tertiary)" : "none",
                    background: "var(--color-background-primary)",
                    transition: "background 0.1s",
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = "var(--color-background-secondary)"}
                  onMouseLeave={e => e.currentTarget.style.background = "var(--color-background-primary)"}
                >
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>{c.nombre}</div>
                    <div style={{ fontSize: 11, color: "var(--color-text-secondary)", marginTop: 2 }}>
                      {c.direccion || "Sin dirección registrada"}
                    </div>
                  </div>
                  <div>
                    <span style={{ fontSize: 11, background: "#E6F1FB", color: "#0C447C", padding: "2px 7px", borderRadius: "var(--border-radius-md)", marginRight: 5 }}>{c.tipo_documento}</span>
                    <span style={{ fontSize: 13 }}>{c.numero_documento}</span>
                  </div>
                  <div style={{ fontSize: 13, color: "var(--color-text-secondary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {c.email || "—"}
                  </div>
                  <div style={{ fontSize: 13, color: "var(--color-text-secondary)" }}>{c.telefono || "—"}</div>
                  <div>
                    <button
                      onClick={() => { setClienteDetalle(c); setVista("detalle"); }}
                      style={{ fontSize: 12, padding: "4px 12px" }}
                    >
                      Ver
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* VISTA: nuevo cliente */}
      {vista === "nuevo" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: 20, alignItems: "start" }}>
          {/* Formulario */}
          <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-lg)", padding: "1.5rem" }}>

            {exito && (
              <div style={{ padding: "10px 14px", background: "#E1F5EE", color: "#085041", borderRadius: "var(--border-radius-md)", fontSize: 13, marginBottom: 16, fontWeight: 500 }}>
                {exito}
              </div>
            )}
            <ErrorMsg msg={errorGuardar} />

            <form onSubmit={handleGuardar} noValidate>
              {/* Nombre */}
              <Campo label="Nombre o razón social *" error={formErrors.nombre}>
                <input
                  name="nombre" type="text" value={form.nombre}
                  onChange={handleChange} placeholder="Ej: Ganadería El Rancho Ltda"
                  style={{ width: "100%", boxSizing: "border-box", borderColor: formErrors.nombre ? "var(--color-border-danger)" : undefined }}
                />
              </Campo>

              {/* Tipo y número de documento */}
              <div style={{ display: "grid", gridTemplateColumns: "140px 1fr", gap: 12, marginBottom: 16 }}>
                <Campo label="Tipo de doc. *" error="">
                  <select name="tipo_documento" value={form.tipo_documento} onChange={handleChange} style={{ width: "100%", boxSizing: "border-box" }}>
                    {TIPO_DOC_OPTS.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </Campo>
                <Campo label="Número de documento *" error={formErrors.numero_documento}>
                  <input
                    name="numero_documento" type="text" value={form.numero_documento}
                    onChange={handleChange} placeholder="900.123.456-7"
                    style={{ width: "100%", boxSizing: "border-box", borderColor: formErrors.numero_documento ? "var(--color-border-danger)" : undefined }}
                  />
                </Campo>
              </div>

              {/* Email */}
              <Campo label="Correo electrónico" error={formErrors.email}>
                <input
                  name="email" type="email" value={form.email}
                  onChange={handleChange} placeholder="contacto@empresa.com"
                  style={{ width: "100%", boxSizing: "border-box", borderColor: formErrors.email ? "var(--color-border-danger)" : undefined }}
                />
              </Campo>

              {/* Teléfono */}
              <Campo label="Teléfono" error="">
                <input
                  name="telefono" type="text" value={form.telefono}
                  onChange={handleChange} placeholder="310 555 0101"
                  style={{ width: "100%", boxSizing: "border-box" }}
                />
              </Campo>

              {/* Dirección */}
              <Campo label="Dirección" error="">
                <input
                  name="direccion" type="text" value={form.direccion}
                  onChange={handleChange} placeholder="Cra 5 #10-20, Bogotá"
                  style={{ width: "100%", boxSizing: "border-box" }}
                />
              </Campo>

              <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
                <button type="button" onClick={cancelar} style={{ padding: "8px 20px", fontSize: 13 }}>Cancelar</button>
                <button
                  type="submit"
                  disabled={guardando}
                  style={{ padding: "8px 24px", fontSize: 13, background: guardando ? "var(--color-background-secondary)" : "#185FA5", color: guardando ? "var(--color-text-secondary)" : "#fff", border: "none", borderRadius: "var(--border-radius-md)", fontWeight: 500, cursor: guardando ? "not-allowed" : "pointer" }}
                >
                  {guardando ? "Guardando..." : "Registrar cliente"}
                </button>
              </div>
            </form>
          </div>

          {/* Panel de ayuda */}
          <div style={{ background: "var(--color-background-secondary)", borderRadius: "var(--border-radius-lg)", padding: "1.25rem" }}>
            <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 12, color: "var(--color-text-secondary)" }}>Campos requeridos</div>
            {[
              { campo: "Nombre / razón social", desc: "Nombre completo de la persona o empresa." },
              { campo: "Tipo de documento", desc: "NIT para empresas, CC/CE/Pasaporte para personas naturales." },
              { campo: "Número de documento", desc: "Debe ser único en el sistema. Para NIT incluye el dígito de verificación." },
            ].map(item => (
              <div key={item.campo} style={{ marginBottom: 14 }}>
                <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 2 }}>{item.campo}</div>
                <div style={{ fontSize: 12, color: "var(--color-text-secondary)", lineHeight: 1.5 }}>{item.desc}</div>
              </div>
            ))}
            <div style={{ borderTop: "0.5px solid var(--color-border-tertiary)", marginTop: 16, paddingTop: 14 }}>
              <div style={{ fontSize: 12, color: "var(--color-text-secondary)", lineHeight: 1.6 }}>
                Los campos de correo, teléfono y dirección son opcionales pero se recomienda registrarlos para facilitar el envío de facturas.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VISTA: detalle */}
      {vista === "detalle" && clienteDetalle && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 20, alignItems: "start" }}>
          {/* Card principal */}
          <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-lg)", padding: "1.5rem" }}>
            {/* Avatar + nombre */}
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: "1.5rem", paddingBottom: "1.25rem", borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
              <div style={{
                width: 52, height: 52, borderRadius: "50%", background: "#E6F1FB",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 18, fontWeight: 500, color: "#0C447C", flexShrink: 0,
              }}>
                {clienteDetalle.nombre.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <div style={{ fontSize: 18, fontWeight: 500 }}>{clienteDetalle.nombre}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}>
                  <span style={{ fontSize: 11, background: "#E6F1FB", color: "#0C447C", padding: "2px 8px", borderRadius: "var(--border-radius-md)", fontWeight: 500 }}>{clienteDetalle.tipo_documento}</span>
                  <span style={{ fontSize: 13, color: "var(--color-text-secondary)" }}>{clienteDetalle.numero_documento}</span>
                </div>
              </div>
            </div>

            {/* Datos de contacto */}
            <div style={{ marginBottom: "1.25rem" }}>
              <div style={{ fontSize: 12, fontWeight: 500, color: "var(--color-text-secondary)", marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.06em" }}>Información de contacto</div>
              <table style={{ width: "100%", fontSize: 13, borderCollapse: "collapse" }}>
                {[
                  { label: "Correo", value: clienteDetalle.email || "No registrado" },
                  { label: "Teléfono", value: clienteDetalle.telefono || "No registrado" },
                  { label: "Dirección", value: clienteDetalle.direccion || "No registrada" },
                ].map(row => (
                  <tr key={row.label} style={{ borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
                    <td style={{ padding: "9px 0", color: "var(--color-text-secondary)", width: 100 }}>{row.label}</td>
                    <td style={{ padding: "9px 0", fontWeight: row.value.startsWith("No") ? 400 : 500, color: row.value.startsWith("No") ? "var(--color-text-secondary)" : "var(--color-text-primary)" }}>{row.value}</td>
                  </tr>
                ))}
              </table>
            </div>

            {/* Estado */}
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>Estado:</span>
              <span style={{ fontSize: 12, background: clienteDetalle.activo ? "#E1F5EE" : "#FCEBEB", color: clienteDetalle.activo ? "#085041" : "#791F1F", padding: "3px 10px", borderRadius: "var(--border-radius-md)", fontWeight: 500 }}>
                {clienteDetalle.activo ? "Activo" : "Inactivo"}
              </span>
            </div>
          </div>

          {/* Panel lateral acciones */}
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-lg)", padding: "1.25rem" }}>
              <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 12 }}>Acciones</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <button
                  onClick={() => {
                    setForm({
                      nombre: clienteDetalle.nombre,
                      tipo_documento: clienteDetalle.tipo_documento,
                      numero_documento: clienteDetalle.numero_documento,
                      email: clienteDetalle.email || "",
                      telefono: clienteDetalle.telefono || "",
                      direccion: clienteDetalle.direccion || "",
                    });
                    setVista("editar");
                  }}
                  style={{ width: "100%", padding: "8px", fontSize: 13, textAlign: "left" }}
                >
                  Editar información
                </button>
              </div>
            </div>

            <div style={{ background: "var(--color-background-secondary)", borderRadius: "var(--border-radius-lg)", padding: "1.25rem" }}>
              <div style={{ fontSize: 12, color: "var(--color-text-secondary)", lineHeight: 1.6 }}>
                Para ver las facturas asociadas a este cliente, usa el módulo de <strong>Consultar facturas</strong> y filtra por nombre o documento.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VISTA: editar (misma estructura que nuevo) */}
      {vista === "editar" && clienteDetalle && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: 20, alignItems: "start" }}>
          <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-lg)", padding: "1.5rem" }}>
            <div style={{ fontSize: 13, color: "var(--color-text-secondary)", marginBottom: 16, padding: "8px 12px", background: "var(--color-background-secondary)", borderRadius: "var(--border-radius-md)" }}>
              Editando: <strong>{clienteDetalle.nombre}</strong>
            </div>
            <ErrorMsg msg={errorGuardar} />
            {exito && (
              <div style={{ padding: "10px 14px", background: "#E1F5EE", color: "#085041", borderRadius: "var(--border-radius-md)", fontSize: 13, marginBottom: 16 }}>{exito}</div>
            )}
            <form onSubmit={async (e) => {
              e.preventDefault();
              const errs = validar(form);
              if (Object.keys(errs).length > 0) { setFormErrors(errs); return; }
              setGuardando(true); setErrorGuardar(""); setExito("");
              try {
                const { api } = await import("../api/client");
                await api.put(`/clientes/${clienteDetalle.id}`, form);
                setExito("Cliente actualizado correctamente.");
                refetch();
                setTimeout(() => { setVista("lista"); setExito(""); }, 1600);
              } catch (err) {
                setErrorGuardar(err.message);
              } finally {
                setGuardando(false);
              }
            }} noValidate>
              <Campo label="Nombre o razón social *" error={formErrors.nombre}>
                <input name="nombre" value={form.nombre} onChange={handleChange} style={{ width: "100%", boxSizing: "border-box" }} />
              </Campo>
              <div style={{ display: "grid", gridTemplateColumns: "140px 1fr", gap: 12, marginBottom: 16 }}>
                <Campo label="Tipo de doc." error="">
                  <select name="tipo_documento" value={form.tipo_documento} onChange={handleChange} style={{ width: "100%", boxSizing: "border-box" }}>
                    {TIPO_DOC_OPTS.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </Campo>
                <Campo label="Número de documento *" error={formErrors.numero_documento}>
                  <input name="numero_documento" value={form.numero_documento} onChange={handleChange} style={{ width: "100%", boxSizing: "border-box" }} />
                </Campo>
              </div>
              <Campo label="Correo electrónico" error={formErrors.email}>
                <input name="email" type="email" value={form.email} onChange={handleChange} style={{ width: "100%", boxSizing: "border-box" }} />
              </Campo>
              <Campo label="Teléfono" error="">
                <input name="telefono" value={form.telefono} onChange={handleChange} style={{ width: "100%", boxSizing: "border-box" }} />
              </Campo>
              <Campo label="Dirección" error="">
                <input name="direccion" value={form.direccion} onChange={handleChange} style={{ width: "100%", boxSizing: "border-box" }} />
              </Campo>
              <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
                <button type="button" onClick={() => setVista("detalle")} style={{ padding: "8px 20px" }}>Cancelar</button>
                <button type="submit" disabled={guardando} style={{ padding: "8px 24px", background: guardando ? "var(--color-background-secondary)" : "#185FA5", color: guardando ? "var(--color-text-secondary)" : "#fff", border: "none", borderRadius: "var(--border-radius-md)", fontWeight: 500, cursor: guardando ? "not-allowed" : "pointer" }}>
                  {guardando ? "Guardando..." : "Guardar cambios"}
                </button>
              </div>
            </form>
          </div>
          <div style={{ background: "var(--color-background-secondary)", borderRadius: "var(--border-radius-lg)", padding: "1.25rem" }}>
            <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 8 }}>Nota</div>
            <div style={{ fontSize: 12, color: "var(--color-text-secondary)", lineHeight: 1.6 }}>
              El número de documento solo puede modificarse si no existen facturas emitidas a este cliente. De lo contrario contacta al administrador.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Campo({ label, error, children }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: "block", fontSize: 13, color: "var(--color-text-secondary)", marginBottom: 5 }}>{label}</label>
      {children}
      {error && <div style={{ fontSize: 12, color: "var(--color-text-danger)", marginTop: 4 }}>{error}</div>}
    </div>
  );
}
