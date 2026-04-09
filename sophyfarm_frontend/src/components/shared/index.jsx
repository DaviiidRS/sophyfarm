export function formatCOP(val) {
  return new Intl.NumberFormat("es-CO", {
    style: "currency", currency: "COP", minimumFractionDigits: 0,
  }).format(Number(val));
}

export function today() {
  return new Date().toLocaleDateString("es-CO", { year: "numeric", month: "long", day: "numeric" });
}

export function Spinner() {
  return (
    <div style={{ display: "flex", justifyContent: "center", padding: "2rem" }}>
      <div style={{
        width: 28, height: 28, border: "2px solid var(--color-border-tertiary)",
        borderTopColor: "#185FA5", borderRadius: "50%", animation: "spin 0.7s linear infinite",
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

export function ErrorMsg({ msg }) {
  if (!msg) return null;
  return (
    <div style={{ padding: "10px 14px", background: "var(--color-background-danger)", color: "var(--color-text-danger)", borderRadius: "var(--border-radius-md)", fontSize: 13, marginBottom: 12 }}>
      {msg}
    </div>
  );
}

export function Badge({ tipo }) {
  const map = {
    generada: { bg: "#E1F5EE", color: "#085041", label: "Generada" },
    anulada: { bg: "#FCEBEB", color: "#791F1F", label: "Anulada" },
    rechazada_dian: { bg: "#FAEEDA", color: "#633806", label: "Rechazada DIAN" },
    vencimiento: { bg: "#FCEBEB", color: "#791F1F", label: "Próx. vencimiento" },
    stock_bajo: { bg: "#FAEEDA", color: "#633806", label: "Stock bajo" },
  };
  const s = map[tipo] || { bg: "#F1EFE8", color: "#444441", label: tipo };
  return (
    <span style={{ fontSize: 11, background: s.bg, color: s.color, padding: "3px 9px", borderRadius: "var(--border-radius-md)", fontWeight: 500 }}>
      {s.label}
    </span>
  );
}
