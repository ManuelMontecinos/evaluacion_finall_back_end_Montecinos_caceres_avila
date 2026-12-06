def rol_de(user):
    if user.is_superuser or user.groups.filter(name="administrador").exists():
        return "administrador"
    if user.groups.filter(name="instructor").exists():
        return "instructor"
    return None
