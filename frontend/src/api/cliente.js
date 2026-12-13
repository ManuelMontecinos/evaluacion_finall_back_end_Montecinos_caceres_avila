const BASE = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

export class ErrorApi extends Error {
  constructor(status, datos) {
    super(datos?.detail || "No se pudo completar la operación");
    this.status = status;
    this.campos = { ...(datos?.errors || {}) };
    if (datos?.campo) {
      this.campos[datos.campo] = [this.message];
    }
  }
}

let tokenCsrf = null;

async function pedirCsrf() {
  const respuesta = await fetch(`${BASE}/api/auth/csrf/`, { credentials: "include" });
  const datos = await respuesta.json();
  tokenCsrf = datos.csrfToken;
}

async function enviar(ruta, metodo, cuerpo) {
  const cabeceras = {};
  if (cuerpo !== undefined) {
    cabeceras["Content-Type"] = "application/json";
  }
  if (metodo !== "GET") {
    if (!tokenCsrf) {
      await pedirCsrf();
    }
    cabeceras["X-CSRFToken"] = tokenCsrf;
  }
  return fetch(`${BASE}/api${ruta}`, {
    method: metodo,
    headers: cabeceras,
    credentials: "include",
    body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined,
  });
}

function conParametros(ruta, params) {
  if (!params) {
    return ruta;
  }
  const consulta = new URLSearchParams();
  Object.entries(params).forEach(([clave, valor]) => {
    if (valor !== "" && valor !== null && valor !== undefined) {
      consulta.set(clave, valor);
    }
  });
  const texto = consulta.toString();
  return texto ? `${ruta}?${texto}` : ruta;
}

export async function api(ruta, { metodo = "GET", cuerpo, params } = {}) {
  const url = conParametros(ruta, params);
  let respuesta;
  try {
    respuesta = await enviar(url, metodo, cuerpo);
  } catch {
    throw new ErrorApi(0, { detail: "No se pudo conectar con el servidor" });
  }

  if (respuesta.status === 403 && metodo !== "GET") {
    const datos = await respuesta.clone().json().catch(() => null);
    if (datos?.detail?.includes("CSRF")) {
      tokenCsrf = null;
      respuesta = await enviar(url, metodo, cuerpo);
    }
  }

  if (respuesta.status === 204) {
    return null;
  }
  const datos = await respuesta.json().catch(() => null);
  if (!respuesta.ok) {
    throw new ErrorApi(respuesta.status, datos);
  }
  return datos;
}
