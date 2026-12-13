export default function Mensaje({ tipo = "error", children }) {
  if (!children) {
    return null;
  }
  return (
    <div className={`mensaje mensaje-${tipo}`} role={tipo === "error" ? "alert" : "status"}>
      {children}
    </div>
  );
}
