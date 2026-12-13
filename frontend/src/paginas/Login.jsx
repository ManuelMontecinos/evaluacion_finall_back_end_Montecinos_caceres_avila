import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../auth/AuthContext.jsx";
import Campo from "../componentes/Campo.jsx";
import Mensaje from "../componentes/Mensaje.jsx";

export default function Login() {
  const { usuario, iniciarSesion } = useAuth();
  const navegar = useNavigate();
  const lugar = useLocation();
  const [nombre, setNombre] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  if (usuario) {
    return <Navigate to="/" replace />;
  }

  const enviar = async (evento) => {
    evento.preventDefault();
    setError(null);
    setEnviando(true);
    try {
      await iniciarSesion(nombre, password);
      navegar(lugar.state?.desde?.pathname ?? "/", { replace: true });
    } catch (fallo) {
      setError(fallo);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="login">
      <form className="tarjeta" onSubmit={enviar}>
        <h1>Gimnasio Fuerza Austral</h1>
        <p className="sutil">Ingresa con tu usuario para continuar.</p>
        <Mensaje tipo="error">{error?.message}</Mensaje>
        <Campo etiqueta="Usuario" errores={error?.campos?.usuario}>
          <input value={nombre} onChange={(e) => setNombre(e.target.value)} autoFocus required />
        </Campo>
        <Campo etiqueta="Contraseña" errores={error?.campos?.password}>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </Campo>
        <button type="submit" disabled={enviando}>
          {enviando ? "Ingresando..." : "Ingresar"}
        </button>
      </form>
    </div>
  );
}
