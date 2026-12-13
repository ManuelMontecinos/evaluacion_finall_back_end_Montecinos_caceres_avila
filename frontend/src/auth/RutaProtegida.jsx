import { Navigate, useLocation } from "react-router-dom";

import Cargando from "../componentes/Cargando.jsx";
import { useAuth } from "./AuthContext.jsx";

export default function RutaProtegida({ children }) {
  const { usuario, cargando } = useAuth();
  const lugar = useLocation();

  if (cargando) {
    return <Cargando texto="Recuperando la sesión..." />;
  }
  if (!usuario) {
    return <Navigate to="/login" replace state={{ desde: lugar }} />;
  }
  return children;
}
