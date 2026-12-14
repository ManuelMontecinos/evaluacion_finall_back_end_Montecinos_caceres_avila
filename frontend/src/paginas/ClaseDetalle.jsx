import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";

import { api } from "../api/cliente.js";
import { useAuth } from "../auth/AuthContext.jsx";
import Cargando from "../componentes/Cargando.jsx";
import Confirmar from "../componentes/Confirmar.jsx";
import Mensaje from "../componentes/Mensaje.jsx";
import { useOpciones } from "../hooks/useOpciones.js";
import { formatoFechaHora } from "../utilidades/formatos.js";

export default function ClaseDetalle() {
  const { claseId } = useParams();
  const { usuario, esAdministrador } = useAuth();
  const navegar = useNavigate();
  const lugar = useLocation();

  const [clase, setClase] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState(null);
  const [exito, setExito] = useState(lugar.state?.exito ?? "");
  const [errorAccion, setErrorAccion] = useState("");
  const [trabajando, setTrabajando] = useState(false);
  const [socioElegido, setSocioElegido] = useState("");
  const [confirmarEliminar, setConfirmarEliminar] = useState(false);

  const socios = useOpciones("/socios/", esAdministrador);
  const instructores = useOpciones("/instructores/", usuario.rol === "instructor");

  const cargar = useCallback(async () => {
    try {
      setClase(await api(`/clases/${claseId}/`));
      setErrorCarga(null);
    } catch (fallo) {
      setErrorCarga(fallo);
    } finally {
      setCargando(false);
    }
  }, [claseId]);

  useEffect(() => {
    setCargando(true);
    cargar();
  }, [cargar]);

  const ejecutar = async (accion, mensajeExito) => {
    setErrorAccion("");
    setExito("");
    setTrabajando(true);
    try {
      await accion();
      await cargar();
      setExito(mensajeExito);
    } catch (fallo) {
      setErrorAccion(fallo.message);
    } finally {
      setTrabajando(false);
    }
  };

  if (cargando) {
    return <Cargando />;
  }
  if (errorCarga) {
    return (
      <section>
        <Mensaje tipo="error">{errorCarga.message}</Mensaje>
        <Link className="enlace" to="/clases">
          Volver a las clases
        </Link>
      </section>
    );
  }

  const programada = clase.estado === "programada";
  const miInstructor = instructores.opciones.find((instructor) => instructor.usuario === usuario.usuario);
  const puedeMarcarAsistencia = esAdministrador || (miInstructor && miInstructor.id === clase.instructor?.id);
  const porcentaje = clase.cupo_maximo > 0 ? Math.round((clase.inscritos * 100) / clase.cupo_maximo) : 0;
  const disponibles = socios.opciones.filter(
    (socio) => !clase.inscripciones.some((inscrito) => inscrito.socio_id === socio.id)
  );

  const cambiarEstado = (estado, texto) =>
    ejecutar(() => api(`/clases/${clase.id}/`, { metodo: "PUT", cuerpo: { estado } }), texto);

  const inscribir = () =>
    ejecutar(async () => {
      await api("/inscripciones/", {
        metodo: "POST",
        cuerpo: { clase_id: clase.id, socio_id: Number(socioElegido) },
      });
      setSocioElegido("");
    }, "Socio inscrito correctamente");

  const quitar = (socioId) =>
    ejecutar(() => api(`/inscripciones/${clase.id}/${socioId}/`, { metodo: "DELETE" }), "Inscripción eliminada");

  const marcar = (socioId, asistio) =>
    ejecutar(
      () => api(`/inscripciones/${clase.id}/${socioId}/`, { metodo: "PATCH", cuerpo: { asistio } }),
      "Asistencia actualizada"
    );

  const eliminarClase = async () => {
    setTrabajando(true);
    setErrorAccion("");
    try {
      await api(`/clases/${clase.id}/`, { metodo: "DELETE" });
      navegar("/clases", { state: { exito: "Clase eliminada correctamente" } });
    } catch (fallo) {
      setErrorAccion(fallo.message);
    } finally {
      setTrabajando(false);
    }
  };

  return (
    <section>
      <div className="encabezado">
        <h2>{clase.nombre}</h2>
        <Link className="enlace" to="/clases">
          Volver a las clases
        </Link>
      </div>

      <Mensaje tipo="exito">{exito}</Mensaje>
      <Mensaje tipo="error">{errorAccion}</Mensaje>

      <div className="tarjeta">
        <div className="datos-clase">
          <span>
            <span className={`insignia insignia-${clase.estado}`}>{clase.estado}</span>
          </span>
          <span>Instructor: {clase.instructor?.nombre}</span>
          <span>Fecha y hora: {formatoFechaHora(clase.fecha_hora)}</span>
          {clase.descripcion && <span>{clase.descripcion}</span>}
          <span>
            Inscritos: {clase.inscritos} de {clase.cupo_maximo}
          </span>
          <div className="barra">
            <div className="barra-relleno" style={{ width: `${Math.min(100, porcentaje)}%` }} />
          </div>
        </div>

        {esAdministrador && programada && (
          <div className="acciones">
            <button type="button" onClick={() => cambiarEstado("realizada", "La clase quedó como realizada")} disabled={trabajando}>
              Marcar como realizada
            </button>
            <button type="button" className="secundario" onClick={() => cambiarEstado("suspendida", "La clase quedó suspendida")} disabled={trabajando}>
              Suspender
            </button>
            <button type="button" className="peligro" onClick={() => { setErrorAccion(""); setConfirmarEliminar(true); }} disabled={trabajando}>
              Eliminar clase
            </button>
          </div>
        )}
      </div>

      <h3>Inscritos</h3>
      {esAdministrador && programada && (
        <div className="fila-inscribir">
          <label>
            Inscribir a un socio
            <select value={socioElegido} onChange={(evento) => setSocioElegido(evento.target.value)}>
              <option value="">Selecciona un socio</option>
              {disponibles.map((socio) => (
                <option key={socio.id} value={socio.id}>
                  {socio.nombre}
                </option>
              ))}
            </select>
          </label>
          <button type="button" onClick={inscribir} disabled={!socioElegido || trabajando}>
            Inscribir
          </button>
        </div>
      )}

      <div className="tabla-contenedor">
        <table>
          <thead>
            <tr>
              <th>Socio</th>
              <th>Inscrito el</th>
              <th>Asistió</th>
              {(puedeMarcarAsistencia || esAdministrador) && <th>Acciones</th>}
            </tr>
          </thead>
          <tbody>
            {clase.inscripciones.map((inscrito) => (
              <tr key={inscrito.socio_id}>
                <td>{inscrito.socio_nombre}</td>
                <td>{formatoFechaHora(inscrito.fecha_inscripcion)}</td>
                <td>{inscrito.asistio ? "Sí" : "No"}</td>
                {(puedeMarcarAsistencia || esAdministrador) && (
                  <td className="acciones-fila">
                    {puedeMarcarAsistencia && (
                      <button
                        type="button"
                        className="secundario"
                        onClick={() => marcar(inscrito.socio_id, !inscrito.asistio)}
                        disabled={trabajando}
                      >
                        {inscrito.asistio ? "Quitar asistencia" : "Marcar asistencia"}
                      </button>
                    )}
                    {esAdministrador && (
                      <button type="button" className="peligro" onClick={() => quitar(inscrito.socio_id)} disabled={trabajando}>
                        Quitar
                      </button>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        {clase.inscripciones.length === 0 && <p className="vacio">Esta clase todavía no tiene inscritos.</p>}
      </div>

      {confirmarEliminar && (
        <Confirmar
          titulo="Eliminar clase"
          texto={`¿Eliminar la clase "${clase.nombre}"? Esta acción no se puede deshacer.`}
          error={errorAccion}
          trabajando={trabajando}
          onConfirmar={eliminarClase}
          onCancelar={() => setConfirmarEliminar(false)}
        />
      )}
    </section>
  );
}
