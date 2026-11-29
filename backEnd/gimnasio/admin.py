from django.contrib import admin

from gimnasio.infrastructure.models import (
    ClaseModel,
    InscripcionModel,
    InstructorModel,
    PlanModel,
    SocioModel,
)


class InscripcionClaseInline(admin.TabularInline):
    model = InscripcionModel
    extra = 0
    fields = ("socio", "asistio", "fecha_inscripcion")
    readonly_fields = ("fecha_inscripcion",)


class InscripcionSocioInline(admin.TabularInline):
    model = InscripcionModel
    extra = 0
    fields = ("clase", "asistio", "fecha_inscripcion")
    readonly_fields = ("fecha_inscripcion",)


@admin.register(PlanModel)
class PlanAdmin(admin.ModelAdmin):
    list_display = ("id", "nombre", "precio_mensual", "clases_por_semana", "precio_anual")
    search_fields = ("nombre", "descripcion")
    list_filter = ("clases_por_semana",)


@admin.register(InstructorModel)
class InstructorAdmin(admin.ModelAdmin):
    list_display = ("id", "rut", "nombre", "especialidad", "usuario", "activo")
    search_fields = ("rut", "nombre", "especialidad", "email", "usuario")
    list_filter = ("especialidad", "activo")


@admin.register(SocioModel)
class SocioAdmin(admin.ModelAdmin):
    list_display = ("id", "rut", "nombre", "plan", "fecha_vencimiento", "activo")
    search_fields = ("rut", "nombre", "email")
    list_filter = ("activo", "plan")
    inlines = [InscripcionSocioInline]


@admin.register(ClaseModel)
class ClaseAdmin(admin.ModelAdmin):
    list_display = ("id", "nombre", "instructor", "fecha_hora", "cupo_maximo", "estado")
    search_fields = ("nombre", "descripcion", "instructor__nombre")
    list_filter = ("estado", "instructor")
    inlines = [InscripcionClaseInline]