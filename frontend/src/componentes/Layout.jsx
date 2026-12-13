import { NavLink, Outlet, useNavigate } from "react-router-dom";

import { useAuth } from "../auth/AuthContext.jsx";
import operacion from "../rutasOperacion.jsx";

const MENU = [
  { to: "/planes", texto: "Planes" },
  { to: "/instructores", texto: "Instructores" },
  ...operacion.menu,
  { to: "/reporte", texto: "Reporte" },
];

export default function Layout() {
  const { usuario, cerrarSesion } = useAuth();
  const navegar = useNavigate();

  const salir = async () => {
    await cerrarSesion();
    navegar("/login", { replace: true });
  };

  return (
    <div className="aplicacion">
      <header className="barra-superior">
        <strong className="marca">Fuerza Austral</strong>
        <nav>
          {MENU.map((item) => (
            <NavLink key={item.to} to={item.to}>
              {item.texto}
            </NavLink>
          ))}
        </nav>
        <div className="sesion">
          <span>
            {usuario.usuario} · <em>{usuario.rol ?? "sin rol"}</em>
          </span>
          <button type="button" className="secundario" onClick={salir}>
            Cerrar sesión
          </button>
        </div>
      </header>
      <main className="contenido">
        <Outlet />
      </main>
    </div>
  );
}
