from math import ceil

from rest_framework.exceptions import NotFound, ValidationError

TAMANO_PAGINA = 5
TAMANO_MAXIMO = 100


def _entero(request, nombre, defecto):
    valor = request.query_params.get(nombre)
    if valor is None or valor == "":
        return defecto
    try:
        numero = int(valor)
    except ValueError:
        raise ValidationError({nombre: ["Debe ser un número entero"]})
    if numero < 1:
        raise ValidationError({nombre: ["Debe ser mayor o igual a 1"]})
    return numero


def _texto(valor):
    if isinstance(valor, bool):
        return "true" if valor else "false"
    return str(valor).strip().lower()


def armar_pagina(request, items, serializar, buscar=(), filtros=()):
    consulta = request.query_params.get("q", "").strip().lower()
    if consulta:
        items = [
            i for i in items
            if any(consulta in _texto(getattr(i, campo, None) or "") for campo in buscar)
        ]

    for campo in filtros:
        valor = request.query_params.get(campo)
        if valor is None or valor == "":
            continue
        buscado = {"1": "true", "0": "false"}.get(valor.strip().lower(), valor.strip().lower())
        items = [i for i in items if _texto(getattr(i, campo, None)) == buscado]

    tamano = min(_entero(request, "page_size", TAMANO_PAGINA), TAMANO_MAXIMO)
    pagina = _entero(request, "page", 1)
    total = len(items)
    total_paginas = max(1, ceil(total / tamano))
    if pagina > total_paginas:
        raise NotFound(f"La página {pagina} no existe (hay {total_paginas})")

    inicio = (pagina - 1) * tamano
    return {
        "count": total,
        "page": pagina,
        "page_size": tamano,
        "total_pages": total_paginas,
        "results": [serializar(i) for i in items[inicio:inicio + tamano]],
    }
