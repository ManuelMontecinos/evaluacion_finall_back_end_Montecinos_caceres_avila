import { createContext, useContext, useEffect, useState } from "react";

import { api } from "../api/cliente.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    api("/auth/me/")
      .then(setUsuario)
      .catch(() => setUsuario(null))
      .finally(() => setCargando(false));
  }, []);

  const iniciarSesion = async (nombre, password) => {
    const datos = await api("/auth/login/", {
      metodo: "POST",
      cuerpo: { usuario: nombre, password },
    });
    setUsuario(datos);
    return datos;
  };

  const cerrarSesion = async () => {
    try {
      await api("/auth/logout/", { metodo: "POST" });
    } finally {
      setUsuario(null);
    }
  };

  const esAdministrador = usuario?.rol === "administrador";

  return (
    <AuthContext.Provider value={{ usuario, cargando, iniciarSesion, cerrarSesion, esAdministrador }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
