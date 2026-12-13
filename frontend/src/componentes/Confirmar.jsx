import Mensaje from "./Mensaje.jsx";

export default function Confirmar({ titulo, texto, error, trabajando, onConfirmar, onCancelar }) {
  return (
    <div className="fondo-modal">
      <div className="modal" role="dialog" aria-modal="true">
        <h3>{titulo}</h3>
        <p>{texto}</p>
        <Mensaje tipo="error">{error}</Mensaje>
        <div className="acciones">
          <button type="button" className="secundario" onClick={onCancelar} disabled={trabajando}>
            Cancelar
          </button>
          <button type="button" className="peligro" onClick={onConfirmar} disabled={trabajando}>
            {trabajando ? "Eliminando..." : "Eliminar"}
          </button>
        </div>
      </div>
    </div>
  );
}
