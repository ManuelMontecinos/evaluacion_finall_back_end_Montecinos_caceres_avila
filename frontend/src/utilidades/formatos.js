export function formatoPeso(valor) {
  return Number(valor).toLocaleString("es-CL", { style: "currency", currency: "CLP" });
}

export function formatoFechaHora(texto) {
  if (!texto) {
    return "";
  }
  return new Date(texto).toLocaleString("es-CL", { dateStyle: "short", timeStyle: "short" });
}

export function formatoFecha(texto) {
  if (!texto) {
    return "";
  }
  const [anio, mes, dia] = texto.slice(0, 10).split("-");
  return `${dia}-${mes}-${anio}`;
}
