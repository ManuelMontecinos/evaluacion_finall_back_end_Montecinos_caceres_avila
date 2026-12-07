from django.urls import path

from .views.clase_views import ClaseDetailView, ClaseListCreateView
from .views.inscripcion_views import InscripcionDetailView, InscripcionListCreateView
from .views.socio_views import SocioDetailView, SocioListCreateView

urlpatterns = [
    path("socios/", SocioListCreateView.as_view(), name="socio-list-create"),
    path("socios/<int:socio_id>/", SocioDetailView.as_view(), name="socio-detail"),
    path("clases/", ClaseListCreateView.as_view(), name="clase-list-create"),
    path("clases/<int:clase_id>/", ClaseDetailView.as_view(), name="clase-detail"),
    path("inscripciones/", InscripcionListCreateView.as_view(), name="inscripcion-list-create"),
    path(
        "inscripciones/<int:clase_id>/<int:socio_id>/",
        InscripcionDetailView.as_view(),
        name="inscripcion-detail",
    ),
]
