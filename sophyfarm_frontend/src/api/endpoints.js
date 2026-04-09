import { api } from "./client";

// Auth
export const login = (username, password) =>
  api.post("/auth/login", { username, password });

// Clientes
export const getClientes = (busqueda = "") =>
  api.get(`/clientes/${busqueda ? `?busqueda=${encodeURIComponent(busqueda)}` : ""}`);
export const crearCliente = (data) => api.post("/clientes/", data);
export const getCliente = (id) => api.get(`/clientes/${id}`);

// Productos
export const getProductos = (busqueda = "") =>
  api.get(`/productos/${busqueda ? `?busqueda=${encodeURIComponent(busqueda)}` : ""}`);
export const crearProducto = (data) => api.post("/productos/", data);
export const actualizarProducto = (id, data) => api.put(`/productos/${id}`, data);
export const eliminarProducto = (id) => api.delete(`/productos/${id}`);

// Facturas
export const crearFactura = (data) => api.post("/facturas/", data);
export const getFacturas = (params = {}) => {
  const q = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== "")
  ).toString();
  return api.get(`/facturas/${q ? `?${q}` : ""}`);
};
export const getFactura = (id) => api.get(`/facturas/${id}`);
export const anularFactura = (id, motivo) =>
  api.patch(`/facturas/${id}/anular`, { motivo });
export const registrarNotaCredito = (id, motivo) =>
  api.post(`/facturas/${id}/nota-credito`, { motivo });
export const descargarPdf = (id, numero) => api.downloadPdf(id, numero);

// Reportes
export const getAlerts = () => api.get("/reportes/alertas");
export const getReporteVentas = (fecha_inicio, fecha_fin) =>
  api.get(`/reportes/ventas?fecha_inicio=${fecha_inicio}&fecha_fin=${fecha_fin}`);
export const getProductosMasVendidos = (fecha_inicio, fecha_fin) =>
  api.get(`/reportes/productos-mas-vendidos?fecha_inicio=${fecha_inicio}&fecha_fin=${fecha_fin}`);
