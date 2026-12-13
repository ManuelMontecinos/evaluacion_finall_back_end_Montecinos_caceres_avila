import { useEffect, useState } from "react";

import { api } from "../api/cliente.js";

export function useListado(ruta, filtrosIniciales = {}) {
  const [filtros, setFiltros] = useState({ q: "", ...filtrosIniciales });
  const [pagina, setPagina] = useState(1);
  const [tamano, setTamano] = useState(5);
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let vigente = true;
    setCargando(true);
    api(ruta, { params: { ...filtros, page: pagina, page_size: tamano } })
      .then((respuesta) => {
        if (vigente) {
          setDatos(respuesta);
          setError(null);
        }
      })
      .catch((fallo) => {
        if (!vigente) {
          return;
        }
        if (fallo.status === 404 && pagina > 1) {
          setPagina(1);
        } else {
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
  }, [ruta, filtros, pagina, tamano, version]);

  const cambiarFiltro = (campo, valor) => {
    setFiltros((actuales) => ({ ...actuales, [campo]: valor }));
    setPagina(1);
  };

  const cambiarTamano = (nuevo) => {
    setTamano(nuevo);
    setPagina(1);
  };

  const recargar = () => setVersion((actual) => actual + 1);

  return { datos, cargando, error, filtros, cambiarFiltro, pagina, setPagina, cambiarTamano, recargar };
}
