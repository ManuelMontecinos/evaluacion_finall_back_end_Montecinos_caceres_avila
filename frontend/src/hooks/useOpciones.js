import { useEffect, useState } from "react";

import { api } from "../api/cliente.js";

export function useOpciones(ruta, habilitado = true) {
  const [opciones, setOpciones] = useState([]);
  const [cargando, setCargando] = useState(habilitado);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!habilitado) {
      return undefined;
    }
    let vigente = true;
    api(ruta, { params: { page_size: 100 } })
      .then((respuesta) => {
        if (vigente) {
          setOpciones(respuesta.results);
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
  }, [ruta, habilitado]);

  return { opciones, cargando, error };
}
