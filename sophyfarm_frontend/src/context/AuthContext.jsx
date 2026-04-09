import { createContext, useContext, useState, useEffect } from "react";
import { login as loginApi } from "../api/endpoints";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("sf_user")); } catch { return null; }
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function login(username, password) {
    setLoading(true);
    setError("");
    try {
      const data = await loginApi(username, password);
      localStorage.setItem("sf_token", data.access_token);
      localStorage.setItem("sf_user", JSON.stringify({ id: data.usuario_id, nombre: data.nombre, rol: data.rol }));
      setUser({ id: data.usuario_id, nombre: data.nombre, rol: data.rol });
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    localStorage.removeItem("sf_token");
    localStorage.removeItem("sf_user");
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, loading, error }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
