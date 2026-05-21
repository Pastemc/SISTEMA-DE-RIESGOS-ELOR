# riesgos/urls.py
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    AreaViewSet,
    ProcesoViewSet,
    CategoriaRiesgoViewSet,
    RiesgoViewSet,
    ControlViewSet,
    MatrizRiesgoViewSet
)

router = DefaultRouter()
router.register(r'areas', AreaViewSet, basename='area')
router.register(r'procesos', ProcesoViewSet, basename='proceso')
router.register(r'categorias', CategoriaRiesgoViewSet, basename='categoria')
router.register(r'riesgos', RiesgoViewSet, basename='riesgo')
router.register(r'controles', ControlViewSet, basename='control')
router.register(r'matrices', MatrizRiesgoViewSet, basename='matriz')

urlpatterns = [
    path('', include(router.urls)),
]