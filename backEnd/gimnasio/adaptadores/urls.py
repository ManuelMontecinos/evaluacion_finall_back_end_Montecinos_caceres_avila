from django.urls import include, path

from . import views

urlpatterns = [
    path("auth/csrf/", views.CsrfView.as_view(), name="auth-csrf"),
    path("auth/login/", views.LoginView.as_view(), name="auth-login"),
    path("auth/me/", views.MeView.as_view(), name="auth-me"),
    path("auth/logout/", views.LogoutView.as_view(), name="auth-logout"),
    path("planes/", views.PlanListCreateView.as_view(), name="plan-list-create"),
    path("planes/<int:plan_id>/", views.PlanDetailView.as_view(), name="plan-detail"),
    path("instructores/", views.InstructorListCreateView.as_view(), name="instructor-list-create"),
    path("instructores/<int:instructor_id>/", views.InstructorDetailView.as_view(), name="instructor-detail"),
    path("reportes/semana/", views.ReporteSemanalView.as_view(), name="reporte-semanal"),
    path("", include("gimnasio.adaptadores.urls_operacion")),
]
