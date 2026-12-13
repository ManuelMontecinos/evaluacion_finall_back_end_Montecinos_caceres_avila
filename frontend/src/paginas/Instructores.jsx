import { useState } from "react";

import { api } from "../api/cliente.js";
import { useAuth } from "../auth/AuthContext.jsx";
import Campo from "../componentes/Campo.jsx";
import CampoBusqueda from "../componentes/CampoBusqueda.jsx";
import Cargando from "../componentes/Cargando.jsx";
import Confirmar from "../componentes/Confirmar.jsx";
import Mensaje from "../componentes/Mensaje.jsx";
import Paginacion from "../componentes/Paginacion.jsx";
import { useListado } from "../hooks/useListado.js";

const VACIO = { rut: "", nombre: "", especialidad: "", email: "", telefono: "", usuario: "", activo: true };

function FormularioInstructor({ instructor, onGuardado, onCancelar }) {
  const [valores, setValores] = useState(
    instructor
      ? {
          rut: instructor.rut,
          nombre: instructor.nombre,
          especialidad: instructor.especialidad,
          email: instructor.email ?? "",
          telefono: instructor.telefono ?? "",
          usuario: instructor.usuario ?? "",
          activo: instructor.activo,
        }
      : VACIO
  );
  const [error, setError] = useState(null);
  const [guardando, setGuardando] = useState(false);

  const cambiar = (campo) => (evento) => setValores({ ...valores, [campo]: evento.target.value });

  const enviar = async (evento) => {
    evento.preventDefault();
    setError(null);
    setGuardando(true);
    try {
      if (instructor) {
        await api(`/instructores/${instructor.id}/`, { metodo: "PUT", cuerpo: valores });
        onGuardado("Instructor actualizado correctamente");
      } else {
        await api("/instructores/", { metodo: "POST", cuerpo: valores });
        onGuardado("Instructor creado correctamente");
      }
    } catch (fallo) {
      setError(fallo);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <form className="tarjeta formulario" onSubmit={enviar}>
      <h3>{instructor ? "Editar instructor" : "Nuevo instructor"}</h3>
      <Mensaje tipo="error">{error?.message}</Mensaje>
      <Campo etiqueta="RUT" errores={error?.campos?.rut}>
        <input value={valores.rut} onChange={cambiar("rut")} placeholder="12345678-9" maxLength={12} />
      </Campo>
      <Campo etiqueta="Nombre" errores={error?.campos?.nombre}>
        <input value={valores.nombre} onChange={cambiar("nombre")} maxLength={100} />
      </Campo>
      <Campo etiqueta="Especialidad" errores={error?.campos?.especialidad}>
        <input value={valores.especialidad} onChange={cambiar("especialidad")} maxLength={80} />
      </Campo>
      <Campo etiqueta="Email" errores={error?.campos?.email}>
        <input value={valores.email} onChange={cambiar("email")} maxLength={100} />
      </Campo>
      <Campo etiqueta="Teléfono" errores={error?.campos?.telefono}>
        <input value={valores.telefono} onChange={cambiar("telefono")} maxLength={20} />
      </Campo>
      <Campo etiqueta="Usuario del sistema" errores={error?.campos?.usuario}>
        <input value={valores.usuario} onChange={cambiar("usuario")} maxLength={150} />
      </Campo>
      <label className="casilla">
        <input
          type="checkbox"
          checked={valores.activo}
          onChange={(evento) => setValores({ ...valores, activo: evento.target.checked })}
        />
        Activo
      </label>
      <div className="acciones">
        <button type="button" className="secundario" onClick={onCancelar} disabled={guardando}>
          Cancelar
        </button>
        <button type="submit" disabled={guardando}>
          {guardando ? "Guardando..." : "Guardar"}
        </button>
      </div>
    </form>
  );
}

export default function Instructores() {
  const { esAdministrador } = useAuth();
  const lista = useListado("/instructores/", { especialidad: "", activo: "" });
  const [editando, setEditando] = useState(null);
  const [exito, setExito] = useState("");
  const [porEliminar, setPorEliminar] = useState(null);
  const [errorEliminar, setErrorEliminar] = useState("");
  const [eliminando, setEliminando] = useState(false);

  const guardado = (mensaje) => {
    setEditando(null);
    setExito(mensaje);
    lista.recargar();
  };

  const eliminar = async () => {
    setEliminando(true);
    setErrorEliminar("");
    try {
      await api(`/instructores/${porEliminar.id}/`, { metodo: "DELETE" });
      setPorEliminar(null);
      setExito("Instructor eliminado correctamente");
      lista.recargar();
    } catch (fallo) {
      setErrorEliminar(fallo.message);
    } finally {
      setEliminando(false);
    }
  };

  return (
    <section>
      <div className="encabezado">
        <h2>Instructores</h2>
        {esAdministrador && !editando && (
          <button type="button" onClick={() => { setExito(""); setEditando("nuevo"); }}>
            Nuevo instructor
          </button>
        )}
      </div>

      <Mensaje tipo="exito">{exito}</Mensaje>

      {editando && (
        <FormularioInstructor
          instructor={editando === "nuevo" ? null : editando}
          onGuardado={guardado}
          onCancelar={() => setEditando(null)}
        />
      )}

      <div className="filtros">
        <CampoBusqueda
          valor={lista.filtros.q}
          onCambiar={(valor) => lista.cambiarFiltro("q", valor)}
          placeholder="Buscar por nombre, RUT, especialidad o email"
        />
        <label>
          Especialidad
          <input
            value={lista.filtros.especialidad}
            placeholder="Ej: Yoga"
            onChange={(evento) => lista.cambiarFiltro("especialidad", evento.target.value)}
          />
        </label>
        <label>
          Estado
          <select value={lista.filtros.activo} onChange={(evento) => lista.cambiarFiltro("activo", evento.target.value)}>
            <option value="">Todos</option>
            <option value="true">Activos</option>
            <option value="false">Inactivos</option>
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
                  <th>Nombre</th>
                  <th>RUT</th>
                  <th>Especialidad</th>
                  <th>Email</th>
                  <th>Usuario</th>
                  <th>Estado</th>
                  {esAdministrador && <th>Acciones</th>}
                </tr>
              </thead>
              <tbody>
                {lista.datos?.results.map((instructor) => (
                  <tr key={instructor.id}>
                    <td>{instructor.nombre}</td>
                    <td>{instructor.rut}</td>
                    <td>{instructor.especialidad}</td>
                    <td>{instructor.email}</td>
                    <td>{instructor.usuario}</td>
                    <td>{instructor.activo ? "Activo" : "Inactivo"}</td>
                    {esAdministrador && (
                      <td className="acciones-fila">
                        <button type="button" className="secundario" onClick={() => { setExito(""); setEditando(instructor); }}>
                          Editar
                        </button>
                        <button type="button" className="peligro" onClick={() => { setErrorEliminar(""); setPorEliminar(instructor); }}>
                          Eliminar
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
            {lista.datos?.results.length === 0 && <p className="vacio">No hay instructores con esos criterios.</p>}
          </div>
          <Paginacion datos={lista.datos} onPagina={lista.setPagina} onTamano={lista.cambiarTamano} />
        </>
      )}

      {porEliminar && (
        <Confirmar
          titulo="Eliminar instructor"
          texto={`¿Eliminar a "${porEliminar.nombre}"? Esta acción no se puede deshacer.`}
          error={errorEliminar}
          trabajando={eliminando}
          onConfirmar={eliminar}
          onCancelar={() => setPorEliminar(null)}
        />
      )}
    </section>
  );
}
