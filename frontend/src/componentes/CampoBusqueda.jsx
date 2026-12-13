import { useEffect, useState } from "react";

export default function CampoBusqueda({ valor, onCambiar, placeholder = "Buscar..." }) {
  const [texto, setTexto] = useState(valor);

  useEffect(() => {
    const espera = setTimeout(() => {
      if (texto !== valor) {
        onCambiar(texto);
      }
    }, 400);
    return () => clearTimeout(espera);
  }, [texto]);

  return (
    <input
      type="search"
      value={texto}
      placeholder={placeholder}
      onChange={(evento) => setTexto(evento.target.value)}
    />
  );
}
