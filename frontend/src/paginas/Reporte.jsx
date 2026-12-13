import { useEffect, useState } from "react";

import { api } from "../api/cliente.js";
import Cargando from "../componentes/Cargando.jsx";
import Mensaje from "../componentes/Mensaje.jsx";
import { formatoFecha, formatoFechaHora } from "../utilidades/formatos.js";

export default function Reporte() {
  const [fecha, setFecha] = useState("");
  const [reporte, setReporte] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let vigente = true;
    setCargando(true);
    api("/reportes/semana/", { params: { fecha } })
      .then((datos) => {
        if (vigente) {
          setReporte(datos);
          setError(null);
        }
      })
      .catch((fallo) => {
        if (vigente) {
          setError(fallo);
        }
      })
      .finally(() => {
        if (vigente) {
          setCargando(false);
        }
      });
    return () => {
      vigente = false;
    };
  }, [fecha]);

  return (
    <section>
      <div className="encabezado">
        <h2>Reporte semanal</h2>
      </div>

      <div className="filtros">
        <label>
          Semana que contiene el día
          <input type="date" value={fecha} onChange={(evento) => setFecha(evento.target.value)} />
        </label>
        {fecha && (
          <button type="button" className="secundario" onClick={() => setFecha("")}>
            Semana actual
          </button>
        )}
      </div>

      <Mensaje tipo="error">{error?.campos?.fecha?.join(" ") || error?.message}</Mensaje>
      {cargando && !reporte && <Cargando />}

      {reporte && (
        <>
          <p className="sutil">
            Semana del {formatoFecha(reporte.desde)} al {formatoFecha(reporte.hasta)}
          </p>

          <h3>Ocupación de las clases</h3>
          <div className={cargando ? "tabla-contenedor ocupado" : "tabla-contenedor"}>
            <table>
              <thead>
                <tr>
                  <th>Clase</th>
                  <th>Fecha y hora</th>
                  <th>Estado</th>
                  <th>Inscritos</th>
                  <th>Ocupación</th>
                </tr>
              </thead>
              <tbody>
                {reporte.ocupacion_clases.map((clase) => (
                  <tr key={clase.clase_id}>
                    <td>{clase.nombre}</td>
                    <td>{formatoFechaHora(clase.fecha_hora)}</td>
                    <td>{clase.estado}</td>
                    <td>
                      {clase.inscritos} / {clase.cupo_maximo}
                    </td>
                    <td>
                      <div className="barra">
                        <div className="barra-relleno" style={{ width: `${Math.min(100, clase.ocupacion_porcentaje)}%` }} />
                      </div>
                      <small>{clase.ocupacion_porcentaje}%</small>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {reporte.ocupacion_clases.length === 0 && <p className="vacio">No hay clases en esta semana.</p>}
          </div>

          <h3>Socios con membresía por vencer (7 días)</h3>
          <div className={cargando ? "tabla-contenedor ocupado" : "tabla-contenedor"}>
            <table>
              <thead>
                <tr>
                  <th>Socio</th>
                  <th>Plan</th>
                  <th>Vence</th>
                  <th>Días restantes</th>
                </tr>
              </thead>
              <tbody>
                {reporte.socios_por_vencer.map((socio) => (
                  <tr key={socio.socio_id}>
                    <td>{socio.nombre}</td>
                    <td>{socio.plan}</td>
                    <td>{formatoFecha(socio.fecha_vencimiento)}</td>
                    <td>{socio.dias_restantes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {reporte.socios_por_vencer.length === 0 && <p className="vacio">No hay membresías por vencer.</p>}
          </div>
        </>
      )}
    </section>
  );
}
