import { useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Login from "./pages/Login";
import NuevaFactura from "./pages/NuevaFactura";
import ConsultaFacturas from "./pages/ConsultaFacturas";
import Clientes from "./pages/Clientes";
import Alertas from "./pages/Alertas";
import Reportes from "./pages/Reportes";
import Navbar from "./components/layout/Navbar";

function AppContent() {
  const { user } = useAuth();
  const [page, setPage] = useState("factura");

  if (!user) return <Login onSuccess={() => setPage("factura")} />;

  const pages = {
    factura: <NuevaFactura />,
    consulta: <ConsultaFacturas />,
    clientes: <Clientes />,
    alertas: <Alertas />,
    reportes: <Reportes />,
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--color-background-tertiary)" }}>
      <Navbar page={page} setPage={setPage} />
      <main style={{ padding: "1.5rem 1rem" }}>
        {pages[page] || <NuevaFactura />}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
