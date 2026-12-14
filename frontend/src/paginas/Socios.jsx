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
import { useOpciones } from "../hooks/useOpciones.js";
import { formatoFecha } from "../utilidades/formatos.js";

const VACIO = { rut: "", nombre: "", email: "", telefono: "", plan_id: "", fecha_vencimiento: "", activo: true };

function FormularioSocio({ socio, planes, onGuardado, onCancelar }) {
  const [valores, setValores] = useState(
    socio
      ? {
          rut: socio.rut,
          nombre: socio.nombre,
          email: socio.email ?? "",
          telefono: socio.telefono ?? "",
          plan_id: socio.plan?.id ?? "",
          fecha_vencimiento: socio.fecha_vencimiento,
          activo: socio.activo,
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
    const cuerpo = { ...valores, plan_id: valores.plan_id === "" ? "" : Number(valores.plan_id) };
    try {
      if (socio) {
        await api(`/socios/${socio.id}/`, { metodo: "PUT", cuerpo });
        onGuardado("Socio actualizado correctamente");
      } else {
        await api("/socios/", { metodo: "POST", cuerpo });
        onGuardado("Socio creado correctamente");
      }
    } catch (fallo) {
      setError(fallo);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <form className="tarjeta formulario" onSubmit={enviar}>
      <h3>{socio ? "Editar socio" : "Nuevo socio"}</h3>
      <Mensaje tipo="error">{error?.message}</Mensaje>
      <Campo etiqueta="RUT" errores={error?.campos?.rut}>
        <input value={valores.rut} onChange={cambiar("rut")} placeholder="12345678-9" maxLength={12} />
      </Campo>
      <Campo etiqueta="Nombre" errores={error?.campos?.nombre}>
        <input value={valores.nombre} onChange={cambiar("nombre")} maxLength={100} />
      </Campo>
      <Campo etiqueta="Email" errores={error?.campos?.email}>
        <input value={valores.email} onChange={cambiar("email")} maxLength={100} />
      </Campo>
      <Campo etiqueta="Teléfono" errores={error?.campos?.telefono}>
        <input value={valores.telefono} onChange={cambiar("telefono")} maxLength={20} />
      </Campo>
      <Campo etiqueta="Plan" errores={error?.campos?.plan_id}>
        <select value={valores.plan_id} onChange={cambiar("plan_id")}>
          <option value="">Selecciona un plan</option>
          {planes.map((plan) => (
            <option key={plan.id} value={plan.id}>
              {plan.nombre}
            </option>
          ))}
        </select>
      </Campo>
      <Campo etiqueta="Vencimiento de la membresía" errores={error?.campos?.fecha_vencimiento}>
        <input type="date" value={valores.fecha_vencimiento} onChange={cambiar("fecha_vencimiento")} />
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

export default function Socios() {
  const { esAdministrador } = useAuth();
  const lista = useListado("/socios/", { plan_id: "", activo: "" });
  const planes = useOpciones("/planes/");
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
      await api(`/socios/${porEliminar.id}/`, { metodo: "DELETE" });
      setPorEliminar(null);
      setExito("Socio eliminado correctamente");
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
        <h2>Socios</h2>
        {esAdministrador && !editando && (
          <button type="button" onClick={() => { setExito(""); setEditando("nuevo"); }}>
            Nuevo socio
          </button>
        )}
      </div>

      <Mensaje tipo="exito">{exito}</Mensaje>

      {editando && (
        <FormularioSocio
          socio={editando === "nuevo" ? null : editando}
          planes={planes.opciones}
          onGuardado={guardado}
          onCancelar={() => setEditando(null)}
        />
      )}

      <div className="filtros">
        <CampoBusqueda
          valor={lista.filtros.q}
          onCambiar={(valor) => lista.cambiarFiltro("q", valor)}
          placeholder="Buscar por nombre, RUT o email"
        />
        <label>
          Plan
          <select value={lista.filtros.plan_id} onChange={(evento) => lista.cambiarFiltro("plan_id", evento.target.value)}>
            <option value="">Todos</option>
            {planes.opciones.map((plan) => (
              <option key={plan.id} value={plan.id}>
                {plan.nombre}
              </option>
            ))}
          </select>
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
                  <th>Plan</th>
                  <th>Vence</th>
                  <th>Estado</th>
                  {esAdministrador && <th>Acciones</th>}
                </tr>
              </thead>
              <tbody>
                {lista.datos?.results.map((socio) => (
                  <tr key={socio.id}>
                    <td>{socio.nombre}</td>
                    <td>{socio.rut}</td>
                    <td>{socio.plan?.nombre}</td>
                    <td>{formatoFecha(socio.fecha_vencimiento)}</td>
                    <td>{socio.activo ? "Activo" : "Inactivo"}</td>
                    {esAdministrador && (
                      <td className="acciones-fila">
                        <button type="button" className="secundario" onClick={() => { setExito(""); setEditando(socio); }}>
                          Editar
                        </button>
                        <button type="button" className="peligro" onClick={() => { setErrorEliminar(""); setPorEliminar(socio); }}>
                          Eliminar
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
            {lista.datos?.results.length === 0 && <p className="vacio">No hay socios con esos criterios.</p>}
          </div>
          <Paginacion datos={lista.datos} onPagina={lista.setPagina} onTamano={lista.cambiarTamano} />
        </>
      )}

      {porEliminar && (
        <Confirmar
          titulo="Eliminar socio"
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
