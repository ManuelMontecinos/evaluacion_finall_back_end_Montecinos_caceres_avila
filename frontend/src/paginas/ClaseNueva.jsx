import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { api } from "../api/cliente.js";
import { useAuth } from "../auth/AuthContext.jsx";
import Campo from "../componentes/Campo.jsx";
import Mensaje from "../componentes/Mensaje.jsx";
import { useOpciones } from "../hooks/useOpciones.js";

export default function ClaseNueva() {
  const { esAdministrador } = useAuth();
  const navegar = useNavigate();
  const instructores = useOpciones("/instructores/", esAdministrador);
  const socios = useOpciones("/socios/", esAdministrador);

  const [valores, setValores] = useState({
    instructor_id: "",
    nombre: "",
    descripcion: "",
    fecha_hora: "",
    cupo_maximo: "",
  });
  const [lineas, setLineas] = useState([]);
  const [socioElegido, setSocioElegido] = useState("");
  const [error, setError] = useState(null);
  const [guardando, setGuardando] = useState(false);

  if (!esAdministrador) {
    return <Mensaje tipo="error">Solo el administrador puede crear clases.</Mensaje>;
  }

  const cambiar = (campo) => (evento) => setValores({ ...valores, [campo]: evento.target.value });

  const cupo = Number(valores.cupo_maximo) || 0;
  const excedido = cupo > 0 && lineas.length > cupo;
  const porcentaje = cupo > 0 ? Math.round((lineas.length * 100) / cupo) : 0;
  const disponibles = socios.opciones.filter((socio) => !lineas.some((linea) => linea.id === socio.id));

  const agregar = () => {
    const socio = socios.opciones.find((item) => String(item.id) === socioElegido);
    if (socio) {
      setLineas([...lineas, { id: socio.id, nombre: socio.nombre }]);
      setSocioElegido("");
    }
  };

  const quitar = (id) => setLineas(lineas.filter((linea) => linea.id !== id));

  const enviar = async (evento) => {
    evento.preventDefault();
    setError(null);
    setGuardando(true);
    const cuerpo = {
      instructor_id: valores.instructor_id === "" ? "" : Number(valores.instructor_id),
      nombre: valores.nombre,
      descripcion: valores.descripcion,
      fecha_hora: valores.fecha_hora,
      cupo_maximo: valores.cupo_maximo === "" ? "" : Number(valores.cupo_maximo),
      socio_ids: lineas.map((linea) => linea.id),
    };
    try {
      const clase = await api("/clases/", { metodo: "POST", cuerpo });
      navegar(`/clases/${clase.id}`, { state: { exito: "Clase creada correctamente" } });
    } catch (fallo) {
      setError(fallo);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <section>
      <div className="encabezado">
        <h2>Nueva clase</h2>
        <Link className="enlace" to="/clases">
          Volver a las clases
        </Link>
      </div>

      <form className="tarjeta formulario formulario-ancho" onSubmit={enviar}>
        <Mensaje tipo="error">{error?.message}</Mensaje>
        <Campo etiqueta="Instructor" errores={error?.campos?.instructor_id}>
          <select value={valores.instructor_id} onChange={cambiar("instructor_id")}>
            <option value="">Selecciona un instructor</option>
            {instructores.opciones.map((instructor) => (
              <option key={instructor.id} value={instructor.id}>
                {instructor.nombre} · {instructor.especialidad}
              </option>
            ))}
          </select>
        </Campo>
        <Campo etiqueta="Nombre de la clase" errores={error?.campos?.nombre}>
          <input value={valores.nombre} onChange={cambiar("nombre")} maxLength={100} />
        </Campo>
        <Campo etiqueta="Descripción" errores={error?.campos?.descripcion}>
          <input value={valores.descripcion} onChange={cambiar("descripcion")} maxLength={200} />
        </Campo>
        <Campo etiqueta="Fecha y hora" errores={error?.campos?.fecha_hora}>
          <input type="datetime-local" value={valores.fecha_hora} onChange={cambiar("fecha_hora")} />
        </Campo>
        <Campo etiqueta="Cupo máximo" errores={error?.campos?.cupo_maximo}>
          <input type="number" min="1" value={valores.cupo_maximo} onChange={cambiar("cupo_maximo")} />
        </Campo>

        <h3>Socios inscritos desde el inicio (opcional)</h3>
        <div className="fila-inscribir">
          <label>
            Socio
            <select value={socioElegido} onChange={(evento) => setSocioElegido(evento.target.value)}>
              <option value="">Selecciona un socio</option>
              {disponibles.map((socio) => (
                <option key={socio.id} value={socio.id}>
                  {socio.nombre}
                </option>
              ))}
            </select>
          </label>
          <button type="button" className="secundario" onClick={agregar} disabled={!socioElegido}>
            Agregar
          </button>
        </div>
        {error?.campos?.socio_ids && <small className="error-campo">{error.campos.socio_ids.join(" ")}</small>}

        {lineas.length > 0 && (
          <div className="tabla-contenedor">
            <table>
              <thead>
                <tr>
                  <th>Socio</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {lineas.map((linea) => (
                  <tr key={linea.id}>
                    <td>{linea.nombre}</td>
                    <td>
                      <button type="button" className="secundario" onClick={() => quitar(linea.id)}>
                        Quitar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="totales">
          <span className={excedido ? "excedido" : ""}>
            Socios agregados: {lineas.length} de {cupo || "?"} cupos
            {excedido && " (supera el cupo máximo)"}
          </span>
          <div className="barra">
            <div className="barra-relleno" style={{ width: `${Math.min(100, porcentaje)}%` }} />
          </div>
        </div>

        <div className="acciones">
          <button type="button" className="secundario" onClick={() => navegar("/clases")} disabled={guardando}>
            Cancelar
          </button>
          <button type="submit" disabled={guardando || excedido}>
            {guardando ? "Guardando..." : "Crear clase"}
          </button>
        </div>
      </form>
    </section>
  );
}
