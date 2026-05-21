from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Count, Q
from .models import Area, Proceso, CategoriaRiesgo, Riesgo, Control, MatrizRiesgo
from .serializers import (
    AreaSerializer,
    ProcesoSerializer,
    CategoriaRiesgoSerializer,
    RiesgoSerializer,
    RiesgoCreateSerializer,
    ControlSerializer,
    MatrizRiesgoSerializer,
    EstadisticasRiesgoSerializer
)


class AreaViewSet(viewsets.ModelViewSet):
    queryset = Area.objects.filter(activo=True)
    serializer_class = AreaSerializer
    permission_classes = [IsAuthenticated]


class ProcesoViewSet(viewsets.ModelViewSet):
    queryset = Proceso.objects.filter(activo=True)
    serializer_class = ProcesoSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        queryset = super().get_queryset()
        area_id = self.request.query_params.get('area', None)
        if area_id:
            queryset = queryset.filter(area_id=area_id)
        return queryset


class CategoriaRiesgoViewSet(viewsets.ModelViewSet):
    queryset = CategoriaRiesgo.objects.filter(activo=True)
    serializer_class = CategoriaRiesgoSerializer
    permission_classes = [IsAuthenticated]


class RiesgoViewSet(viewsets.ModelViewSet):
    queryset = Riesgo.objects.filter(activo=True)
    permission_classes = [IsAuthenticated]
    
    def get_serializer_class(self):
        if self.action in ['create', 'update', 'partial_update']:
            return RiesgoCreateSerializer
        return RiesgoSerializer
    
    def get_queryset(self):
        queryset = super().get_queryset()
        
        # Filtros
        area_id = self.request.query_params.get('area', None)
        categoria_id = self.request.query_params.get('categoria', None)
        nivel = self.request.query_params.get('nivel', None)
        tipo = self.request.query_params.get('tipo', None)
        
        if area_id:
            queryset = queryset.filter(area_id=area_id)
        if categoria_id:
            queryset = queryset.filter(categoria_id=categoria_id)
        if nivel:
            queryset = queryset.filter(
                Q(nivel_riesgo_inherente=nivel) | Q(nivel_riesgo_residual=nivel)
            )
        if tipo:
            queryset = queryset.filter(tipo_riesgo=tipo)
        
        return queryset.select_related(
            'area', 'proceso', 'categoria', 'responsable'
        ).prefetch_related('controles_asociados')
    
    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)
    
    @action(detail=False, methods=['get'])
    def estadisticas(self, request):
        """
        Obtener estadísticas generales de riesgos
        """
        riesgos = Riesgo.objects.filter(activo=True)
        
        # Conteo por nivel de riesgo residual
        total = riesgos.count()
        extremos = riesgos.filter(nivel_riesgo_residual='EXTREMO').count()
        altos = riesgos.filter(nivel_riesgo_residual='ALTO').count()
        moderados = riesgos.filter(nivel_riesgo_residual='MODERADO').count()
        bajos = riesgos.filter(nivel_riesgo_residual='BAJO').count()
        
        # Por categoría
        por_categoria = {}
        categorias = CategoriaRiesgo.objects.filter(activo=True)
        for cat in categorias:
            por_categoria[cat.nombre] = riesgos.filter(categoria=cat).count()
        
        # Por área
        por_area = {}
        areas = Area.objects.filter(activo=True)
        for area in areas:
            por_area[area.nombre] = riesgos.filter(area=area).count()
        
        # Por tipo
        por_tipo = {}
        tipos = dict(Riesgo.TIPO_CHOICES)
        for tipo_key, tipo_nombre in tipos.items():
            por_tipo[tipo_nombre] = riesgos.filter(tipo_riesgo=tipo_key).count()
        
        data = {
            'total_riesgos': total,
            'riesgos_extremos': extremos,
            'riesgos_altos': altos,
            'riesgos_moderados': moderados,
            'riesgos_bajos': bajos,
            'por_categoria': por_categoria,
            'por_area': por_area,
            'por_tipo': por_tipo,
        }
        
        serializer = EstadisticasRiesgoSerializer(data)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def duplicar(self, request, pk=None):
        """
        Duplicar un riesgo existente
        """
        riesgo = self.get_object()
        riesgo.pk = None
        riesgo.codigo = f"{riesgo.codigo}_COPIA"
        riesgo.save()
        
        serializer = self.get_serializer(riesgo)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    
    @action(detail=False, methods=['get'])
    def matriz_calor(self, request):
        """
        Generar datos para la matriz de calor
        """
        riesgos = self.get_queryset()
        
        matriz = {
            'inherente': [],
            'residual': []
        }
        
        for riesgo in riesgos:
            matriz['inherente'].append({
                'codigo': riesgo.codigo,
                'probabilidad': float(riesgo.probabilidad_inherente),
                'impacto': float(riesgo.impacto_inherente),
                'severidad': float(riesgo.severidad_inherente),
                'nivel': riesgo.nivel_riesgo_inherente,
                'color': riesgo.get_color_nivel(riesgo.nivel_riesgo_inherente)
            })
            
            matriz['residual'].append({
                'codigo': riesgo.codigo,
                'probabilidad': float(riesgo.probabilidad_residual),
                'impacto': float(riesgo.impacto_residual),
                'severidad': float(riesgo.severidad_residual),
                'nivel': riesgo.nivel_riesgo_residual,
                'color': riesgo.get_color_nivel(riesgo.nivel_riesgo_residual)
            })
        
        return Response(matriz)


class ControlViewSet(viewsets.ModelViewSet):
    queryset = Control.objects.filter(activo=True)
    serializer_class = ControlSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        queryset = super().get_queryset()
        riesgo_id = self.request.query_params.get('riesgo', None)
        if riesgo_id:
            queryset = queryset.filter(riesgo_id=riesgo_id)
        return queryset.select_related('riesgo', 'area_responsable', 'responsable')


class MatrizRiesgoViewSet(viewsets.ModelViewSet):
    queryset = MatrizRiesgo.objects.filter(activo=True)
    serializer_class = MatrizRiesgoSerializer
    permission_classes = [IsAuthenticated]
    
    @action(detail=True, methods=['get'])
    def exportar_excel(self, request, pk=None):
        """
        Exportar matriz a Excel
        """
        matriz = self.get_object()
        
        # Aquí implementarías la lógica de exportación a Excel
        # usando openpyxl o xlsxwriter
        
        return Response({
            'mensaje': 'Funcionalidad de exportación pendiente de implementar'
        })
    
    @action(detail=True, methods=['get'])
    def exportar_pdf(self, request, pk=None):
        """
        Exportar matriz a PDF
        """
        matriz = self.get_object()
        
        # Aquí implementarías la lógica de exportación a PDF
        # usando reportlab o weasyprint
        
        return Response({
            'mensaje': 'Funcionalidad de exportación pendiente de implementar'
        })