export default function Campo({ etiqueta, errores, children }) {
  return (
    <label className="campo">
      <span>{etiqueta}</span>
      {children}
      {errores && errores.length > 0 && <small className="error-campo">{errores.join(" ")}</small>}
    </label>
  );
}
