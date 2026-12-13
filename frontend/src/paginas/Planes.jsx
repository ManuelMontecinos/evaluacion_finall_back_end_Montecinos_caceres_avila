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
import { formatoPeso } from "../utilidades/formatos.js";

const VACIO = { nombre: "", descripcion: "", precio_mensual: "", clases_por_semana: "" };

function FormularioPlan({ plan, onGuardado, onCancelar }) {
  const [valores, setValores] = useState(
    plan
      ? {
          nombre: plan.nombre,
          descripcion: plan.descripcion ?? "",
          precio_mensual: plan.precio_mensual,
          clases_por_semana: plan.clases_por_semana,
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
    const cuerpo = {
      ...valores,
      clases_por_semana: valores.clases_por_semana === "" ? "" : Number(valores.clases_por_semana),
    };
    try {
      if (plan) {
        await api(`/planes/${plan.id}/`, { metodo: "PUT", cuerpo });
        onGuardado("Plan actualizado correctamente");
      } else {
        await api("/planes/", { metodo: "POST", cuerpo });
        onGuardado("Plan creado correctamente");
      }
    } catch (fallo) {
      setError(fallo);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <form className="tarjeta formulario" onSubmit={enviar}>
      <h3>{plan ? "Editar plan" : "Nuevo plan"}</h3>
      <Mensaje tipo="error">{error?.message}</Mensaje>
      <Campo etiqueta="Nombre" errores={error?.campos?.nombre}>
        <input value={valores.nombre} onChange={cambiar("nombre")} maxLength={50} />
      </Campo>
      <Campo etiqueta="Descripción" errores={error?.campos?.descripcion}>
        <input value={valores.descripcion} onChange={cambiar("descripcion")} maxLength={200} />
      </Campo>
      <Campo etiqueta="Precio mensual" errores={error?.campos?.precio_mensual}>
        <input type="number" step="0.01" value={valores.precio_mensual} onChange={cambiar("precio_mensual")} />
      </Campo>
      <Campo etiqueta="Clases por semana" errores={error?.campos?.clases_por_semana}>
        <input type="number" value={valores.clases_por_semana} onChange={cambiar("clases_por_semana")} />
      </Campo>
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

export default function Planes() {
  const { esAdministrador } = useAuth();
  const lista = useListado("/planes/", { clases_por_semana: "" });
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
      await api(`/planes/${porEliminar.id}/`, { metodo: "DELETE" });
      setPorEliminar(null);
      setExito("Plan eliminado correctamente");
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
        <h2>Planes</h2>
        {esAdministrador && !editando && (
          <button type="button" onClick={() => { setExito(""); setEditando("nuevo"); }}>
            Nuevo plan
          </button>
        )}
      </div>

      <Mensaje tipo="exito">{exito}</Mensaje>

      {editando && (
        <FormularioPlan
          plan={editando === "nuevo" ? null : editando}
          onGuardado={guardado}
          onCancelar={() => setEditando(null)}
        />
      )}

      <div className="filtros">
        <CampoBusqueda
          valor={lista.filtros.q}
          onCambiar={(valor) => lista.cambiarFiltro("q", valor)}
          placeholder="Buscar por nombre o descripción"
        />
        <label>
          Clases por semana
          <input
            type="number"
            min="1"
            value={lista.filtros.clases_por_semana}
            onChange={(evento) => lista.cambiarFiltro("clases_por_semana", evento.target.value)}
          />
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
                  <th>Descripción</th>
                  <th>Precio mensual</th>
                  <th>Clases por semana</th>
                  <th>Precio anual</th>
                  {esAdministrador && <th>Acciones</th>}
                </tr>
              </thead>
              <tbody>
                {lista.datos?.results.map((plan) => (
                  <tr key={plan.id}>
                    <td>{plan.nombre}</td>
                    <td>{plan.descripcion}</td>
                    <td>{formatoPeso(plan.precio_mensual)}</td>
                    <td>{plan.clases_por_semana}</td>
                    <td>{formatoPeso(plan.precio_anual)}</td>
                    {esAdministrador && (
                      <td className="acciones-fila">
                        <button type="button" className="secundario" onClick={() => { setExito(""); setEditando(plan); }}>
                          Editar
                        </button>
                        <button type="button" className="peligro" onClick={() => { setErrorEliminar(""); setPorEliminar(plan); }}>
                          Eliminar
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
            {lista.datos?.results.length === 0 && <p className="vacio">No hay planes con esos criterios.</p>}
          </div>
          <Paginacion datos={lista.datos} onPagina={lista.setPagina} onTamano={lista.cambiarTamano} />
        </>
      )}

      {porEliminar && (
        <Confirmar
          titulo="Eliminar plan"
          texto={`¿Eliminar el plan "${porEliminar.nombre}"? Esta acción no se puede deshacer.`}
          error={errorEliminar}
          trabajando={eliminando}
          onConfirmar={eliminar}
          onCancelar={() => setPorEliminar(null)}
        />
      )}
    </section>
  );
}
