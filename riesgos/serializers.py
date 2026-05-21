from rest_framework import serializers
from .models import Area, Proceso, CategoriaRiesgo, Riesgo, Control, MatrizRiesgo
from usuarios.models import Usuario


class AreaSerializer(serializers.ModelSerializer):
    responsable_nombre = serializers.SerializerMethodField()
    
    class Meta:
        model = Area
        fields = '__all__'
    
    def get_responsable_nombre(self, obj):
        if obj.responsable:
            return f"{obj.responsable.nombres} {obj.responsable.apellidos}"
        return None


class ProcesoSerializer(serializers.ModelSerializer):
    area_nombre = serializers.CharField(source='area.nombre', read_only=True)
    
    class Meta:
        model = Proceso
        fields = '__all__'


class CategoriaRiesgoSerializer(serializers.ModelSerializer):
    class Meta:
        model = CategoriaRiesgo
        fields = '__all__'


class ControlSerializer(serializers.ModelSerializer):
    responsable_nombre = serializers.SerializerMethodField()
    area_nombre = serializers.CharField(source='area_responsable.nombre', read_only=True)
    
    class Meta:
        model = Control
        fields = '__all__'
        read_only_fields = ['severidad_control', 'nivel_control']
    
    def get_responsable_nombre(self, obj):
        if obj.responsable:
            return f"{obj.responsable.nombres} {obj.responsable.apellidos}"
        return None


class RiesgoSerializer(serializers.ModelSerializer):
    area_nombre = serializers.CharField(source='area.nombre', read_only=True)
    proceso_nombre = serializers.CharField(source='proceso.nombre', read_only=True)
    categoria_nombre = serializers.CharField(source='categoria.nombre', read_only=True)
    responsable_nombre = serializers.SerializerMethodField()
    controles_asociados = ControlSerializer(many=True, read_only=True)
    
    # Campos calculados
    color_inherente = serializers.SerializerMethodField()
    color_residual = serializers.SerializerMethodField()
    
    class Meta:
        model = Riesgo
        fields = '__all__'
        read_only_fields = [
            'severidad_inherente',
            'nivel_riesgo_inherente',
            'severidad_residual',
            'nivel_riesgo_residual',
            'fecha_identificacion'
        ]
    
    def get_responsable_nombre(self, obj):
        if obj.responsable:
            return f"{obj.responsable.nombres} {obj.responsable.apellidos}"
        return None
    
    def get_color_inherente(self, obj):
        return obj.get_color_nivel(obj.nivel_riesgo_inherente)
    
    def get_color_residual(self, obj):
        return obj.get_color_nivel(obj.nivel_riesgo_residual)


class RiesgoCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Riesgo
        exclude = [
            'severidad_inherente',
            'nivel_riesgo_inherente',
            'severidad_residual',
            'nivel_riesgo_residual',
        ]


class MatrizRiesgoSerializer(serializers.ModelSerializer):
    area_nombre = serializers.CharField(source='area.nombre', read_only=True)
    aprobado_por_nombre = serializers.SerializerMethodField()
    total_riesgos = serializers.SerializerMethodField()
    
    class Meta:
        model = MatrizRiesgo
        fields = '__all__'
    
    def get_aprobado_por_nombre(self, obj):
        if obj.aprobado_por:
            return f"{obj.aprobado_por.nombres} {obj.aprobado_por.apellidos}"
        return None
    
    def get_total_riesgos(self, obj):
        return Riesgo.objects.filter(area=obj.area, activo=True).count()


class EstadisticasRiesgoSerializer(serializers.Serializer):
    """
    Serializer para estadísticas generales de riesgos
    """
    total_riesgos = serializers.IntegerField()
    riesgos_extremos = serializers.IntegerField()
    riesgos_altos = serializers.IntegerField()
    riesgos_moderados = serializers.IntegerField()
    riesgos_bajos = serializers.IntegerField()
    por_categoria = serializers.DictField()
    por_area = serializers.DictField()
    por_tipo = serializers.DictField()