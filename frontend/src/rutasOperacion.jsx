import "./estilosOperacion.css";
import ClaseDetalle from "./paginas/ClaseDetalle.jsx";
import ClaseNueva from "./paginas/ClaseNueva.jsx";
import Clases from "./paginas/Clases.jsx";
import Socios from "./paginas/Socios.jsx";

const operacion = {
  rutas: [
    { path: "socios", element: <Socios /> },
    { path: "clases", element: <Clases /> },
    { path: "clases/nueva", element: <ClaseNueva /> },
    { path: "clases/:claseId", element: <ClaseDetalle /> },
  ],
  menu: [
    { to: "/socios", texto: "Socios" },
    { to: "/clases", texto: "Clases" },
  ],
};

export default operacion;
