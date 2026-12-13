import { Navigate, Route, Routes } from "react-router-dom";

import RutaProtegida from "./auth/RutaProtegida.jsx";
import Layout from "./componentes/Layout.jsx";
import Instructores from "./paginas/Instructores.jsx";
import Login from "./paginas/Login.jsx";
import Planes from "./paginas/Planes.jsx";
import Reporte from "./paginas/Reporte.jsx";
import operacion from "./rutasOperacion.jsx";

function NoEncontrada() {
  return <p className="vacio">Esta página no existe.</p>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        element={
          <RutaProtegida>
            <Layout />
          </RutaProtegida>
        }
      >
        <Route index element={<Navigate to="/planes" replace />} />
        <Route path="planes" element={<Planes />} />
        <Route path="instructores" element={<Instructores />} />
        {operacion.rutas.map((ruta) => (
          <Route key={ruta.path} path={ruta.path} element={ruta.element} />
        ))}
        <Route path="reporte" element={<Reporte />} />
        <Route path="*" element={<NoEncontrada />} />
      </Route>
    </Routes>
  );
}
