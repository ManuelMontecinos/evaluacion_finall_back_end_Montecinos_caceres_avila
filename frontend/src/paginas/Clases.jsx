import { Link, useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../auth/AuthContext.jsx";
import CampoBusqueda from "../componentes/CampoBusqueda.jsx";
import Cargando from "../componentes/Cargando.jsx";
import Mensaje from "../componentes/Mensaje.jsx";
import Paginacion from "../componentes/Paginacion.jsx";
import { useListado } from "../hooks/useListado.js";
import { useOpciones } from "../hooks/useOpciones.js";
import { formatoFechaHora } from "../utilidades/formatos.js";

export default function Clases() {
  const { esAdministrador } = useAuth();
  const navegar = useNavigate();
  const lugar = useLocation();
  const lista = useListado("/clases/", { estado: "", instructor_id: "" });
  const instructores = useOpciones("/instructores/");

  return (
    <section>
      <div className="encabezado">
        <h2>Clases</h2>
        {esAdministrador && (
          <button type="button" onClick={() => navegar("/clases/nueva")}>
            Nueva clase
          </button>
        )}
      </div>

      <Mensaje tipo="exito">{lugar.state?.exito}</Mensaje>

      <div className="filtros">
        <CampoBusqueda
          valor={lista.filtros.q}
          onCambiar={(valor) => lista.cambiarFiltro("q", valor)}
          placeholder="Buscar por nombre o descripción"
        />
        <label>
          Estado
          <select value={lista.filtros.estado} onChange={(evento) => lista.cambiarFiltro("estado", evento.target.value)}>
            <option value="">Todos</option>
            <option value="programada">Programada</option>
            <option value="realizada">Realizada</option>
            <option value="suspendida">Suspendida</option>
          </select>
        </label>
        <label>
          Instructor
          <select
            value={lista.filtros.instructor_id}
            onChange={(evento) => lista.cambiarFiltro("instructor_id", evento.target.value)}
          >
            <option value="">Todos</option>
            {instructores.opciones.map((instructor) => (
              <option key={instructor.id} value={instructor.id}>
                {instructor.nombre}
              </option>
            ))}
          </select>
        </label>
      </div>

      <Mensaje tipo="error">{lista.error?.message}</Mensaje>
      {lista.cargando && !lista.datos ? (
        <Cargando />
      ) : (
        <>
          <div className={lista.cargando ? "tabla-contenedor ocupado" : "tabla-contenedor"}>
            <table>
              <thead>
                <tr>
                  <th>Clase</th>
                  <th>Instructor</th>
                  <th>Fecha y hora</th>
                  <th>Cupo</th>
                  <th>Estado</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {lista.datos?.results.map((clase) => (
                  <tr key={clase.id}>
                    <td>{clase.nombre}</td>
                    <td>{clase.instructor?.nombre}</td>
                    <td>{formatoFechaHora(clase.fecha_hora)}</td>
                    <td>{clase.cupo_maximo}</td>
                    <td>
                      <span className={`insignia insignia-${clase.estado}`}>{clase.estado}</span>
                    </td>
                    <td>
                      <Link className="enlace" to={`/clases/${clase.id}`}>
                        Ver detalle
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {lista.datos?.results.length === 0 && <p className="vacio">No hay clases con esos criterios.</p>}
          </div>
          <Paginacion datos={lista.datos} onPagina={lista.setPagina} onTamano={lista.cambiarTamano} />
        </>
      )}
    </section>
  );
}
