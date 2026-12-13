const TAMANOS = [3, 5, 10, 20];

export default function Paginacion({ datos, onPagina, onTamano }) {
  if (!datos) {
    return null;
  }
  return (
    <div className="paginacion">
      <span>
        Página {datos.page} de {datos.total_pages} · {datos.count} registros
      </span>
      <div className="paginacion-botones">
        <button type="button" onClick={() => onPagina(datos.page - 1)} disabled={datos.page <= 1}>
          Anterior
        </button>
        <button
          type="button"
          onClick={() => onPagina(datos.page + 1)}
          disabled={datos.page >= datos.total_pages}
        >
          Siguiente
        </button>
        <label className="tamano">
          Por página
          <select value={datos.page_size} onChange={(evento) => onTamano(Number(evento.target.value))}>
            {TAMANOS.map((tamano) => (
              <option key={tamano} value={tamano}>
                {tamano}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}
