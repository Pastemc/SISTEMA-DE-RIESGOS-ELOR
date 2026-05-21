from django.db import models
from usuarios.models import Usuario


class Area(models.Model):
    """
    Áreas o departamentos de la empresa
    """
    nombre = models.CharField(max_length=100)
    descripcion = models.TextField(blank=True, null=True)
    responsable = models.ForeignKey(
        Usuario, 
        on_delete=models.SET_NULL, 
        null=True,
        related_name='areas_responsable'
    )
    activo = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'areas'
        verbose_name = 'Área'
        verbose_name_plural = 'Áreas'
        ordering = ['nombre']

    def __str__(self):
        return self.nombre


class Proceso(models.Model):
    """
    Procesos de la empresa
    """
    codigo = models.CharField(max_length=50, unique=True)
    nombre = models.CharField(max_length=200)
    descripcion = models.TextField(blank=True, null=True)
    area = models.ForeignKey(Area, on_delete=models.CASCADE, related_name='procesos')
    activo = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'procesos'
        verbose_name = 'Proceso'
        verbose_name_plural = 'Procesos'
        ordering = ['codigo']

    def __str__(self):
        return f"{self.codigo} - {self.nombre}"


class CategoriaRiesgo(models.Model):
    """
    Categorías de riesgos (Operacional, Financiero, Estratégico, etc.)
    """
    nombre = models.CharField(max_length=100)
    descripcion = models.TextField(blank=True, null=True)
    color = models.CharField(max_length=7, default='#6c757d')  # Color hex
    activo = models.BooleanField(default=True)

    class Meta:
        db_table = 'categorias_riesgo'
        verbose_name = 'Categoría de Riesgo'
        verbose_name_plural = 'Categorías de Riesgo'

    def __str__(self):
        return self.nombre


class Riesgo(models.Model):
    """
    Riesgos identificados
    """
    NIVEL_CHOICES = [
        ('PROCESO', 'Proceso'),
        ('ESTRATEGICO', 'Estratégico'),
        ('OPERACIONAL', 'Operacional'),
    ]

    TIPO_CHOICES = [
        ('OPERACIONAL', 'Operacional'),
        ('FINANCIERO', 'Financiero'),
        ('ESTRATEGICO', 'Estratégico'),
        ('CUMPLIMIENTO', 'Cumplimiento'),
        ('REPUTACIONAL', 'Reputacional'),
        ('TECNOLOGICO', 'Tecnológico'),
    ]

    ORIGEN_CHOICES = [
        ('INTERNO', 'Interno'),
        ('EXTERNO', 'Externo'),
    ]

    FRECUENCIA_CHOICES = [
        ('RECURRENTE', 'Recurrente'),
        ('NO_RECURRENTE', 'No Recurrente'),
    ]

    # Identificación
    codigo = models.CharField(max_length=50, unique=True)
    nivel = models.CharField(max_length=20, choices=NIVEL_CHOICES)
    area = models.ForeignKey(Area, on_delete=models.CASCADE, related_name='riesgos')
    gerencia_responsable = models.CharField(max_length=200)
    proceso = models.ForeignKey(Proceso, on_delete=models.CASCADE, related_name='riesgos')
    subproceso = models.CharField(max_length=200, blank=True, null=True)
    categoria = models.ForeignKey(
        CategoriaRiesgo, 
        on_delete=models.SET_NULL, 
        null=True,
        related_name='riesgos'
    )

    # Descripción del riesgo
    descripcion = models.TextField()
    origen = models.CharField(max_length=20, choices=ORIGEN_CHOICES)
    frecuencia = models.CharField(max_length=20, choices=FRECUENCIA_CHOICES)
    tipo_riesgo = models.CharField(max_length=20, choices=TIPO_CHOICES)

    # Evaluación de Riesgo Inherente
    probabilidad_inherente = models.DecimalField(
        max_digits=4, 
        decimal_places=2,
        help_text="Escala: 1-10"
    )
    impacto_inherente = models.DecimalField(
        max_digits=4, 
        decimal_places=2,
        help_text="Escala: 1-10"
    )
    severidad_inherente = models.DecimalField(
        max_digits=6, 
        decimal_places=2,
        editable=False,
        help_text="Calculado: Probabilidad * Impacto"
    )
    nivel_riesgo_inherente = models.CharField(
        max_length=20,
        editable=False,
        help_text="Bajo, Moderado, Alto, Extremo"
    )

    # Controles existentes
    controles = models.TextField(
        blank=True, 
        null=True,
        help_text="Descripción de controles existentes"
    )

    # Evaluación de Riesgo Residual
    probabilidad_residual = models.DecimalField(
        max_digits=4, 
        decimal_places=2,
        help_text="Escala: 1-10"
    )
    impacto_residual = models.DecimalField(
        max_digits=4, 
        decimal_places=2,
        help_text="Escala: 1-10"
    )
    severidad_residual = models.DecimalField(
        max_digits=6, 
        decimal_places=2,
        editable=False,
        help_text="Calculado: Probabilidad * Impacto"
    )
    nivel_riesgo_residual = models.CharField(
        max_length=20,
        editable=False,
        help_text="Bajo, Moderado, Alto, Extremo"
    )

    # Plan de acción
    estrategia_respuesta = models.CharField(
        max_length=50,
        choices=[
            ('REDUCIR_MITIGAR', 'Reducir o mitigar'),
            ('RETENER', 'Retener'),
            ('TRANSFERIR', 'Transferir'),
            ('EVITAR', 'Evitar'),
        ],
        blank=True,
        null=True
    )
    codigo_plan_accion = models.CharField(max_length=50, blank=True, null=True)
    descripcion_plan_accion = models.TextField(blank=True, null=True)

    # Responsables
    responsable = models.ForeignKey(
        Usuario,
        on_delete=models.SET_NULL,
        null=True,
        related_name='riesgos_responsable'
    )
    responsable_plan_accion = models.ForeignKey(
        Usuario,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='planes_accion_responsable'
    )

    # Indicadores (KRI)
    codigo_kri = models.CharField(max_length=50, blank=True, null=True)
    definicion_kri = models.TextField(blank=True, null=True)
    frecuencia_kri = models.CharField(max_length=50, blank=True, null=True)
    meta_kri = models.CharField(max_length=100, blank=True, null=True)
    kri_actual = models.CharField(max_length=100, blank=True, null=True)

    # Fechas
    fecha_identificacion = models.DateField(auto_now_add=True)
    fecha_evaluacion = models.DateField(blank=True, null=True)
    fecha_revision = models.DateField(blank=True, null=True)
    inicio_plan_accion = models.DateField(blank=True, null=True)
    fin_plan_accion = models.DateField(blank=True, null=True)
    estado_plan_accion = models.CharField(
        max_length=50,
        choices=[
            ('EN_PROCESO', 'En proceso'),
            ('CONTINUO', 'Continuo'),
            ('COMPLETADO', 'Completado'),
            ('PENDIENTE', 'Pendiente'),
        ],
        blank=True,
        null=True
    )

    # Metadata
    activo = models.BooleanField(default=True)
    created_by = models.ForeignKey(
        Usuario,
        on_delete=models.SET_NULL,
        null=True,
        related_name='riesgos_creados'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'riesgos'
        verbose_name = 'Riesgo'
        verbose_name_plural = 'Riesgos'
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        # Calcular severidad inherente
        self.severidad_inherente = float(self.probabilidad_inherente) * float(self.impacto_inherente)
        self.nivel_riesgo_inherente = self.calcular_nivel_riesgo(
            float(self.probabilidad_inherente),
            float(self.impacto_inherente)
        )

        # Calcular severidad residual
        self.severidad_residual = float(self.probabilidad_residual) * float(self.impacto_residual)
        self.nivel_riesgo_residual = self.calcular_nivel_riesgo(
            float(self.probabilidad_residual),
            float(self.impacto_residual)
        )

        super().save(*args, **kwargs)

    def calcular_nivel_riesgo(self, probabilidad, impacto):
        """
        Calcula el nivel de riesgo según la matriz:
        - Bajo (Verde): 16-32
        - Moderado (Amarillo): 36-48
        - Alto (Naranja): 60-64
        - Extremo (Rojo): 80-100
        """
        severidad = probabilidad * impacto

        if severidad <= 32:
            return 'BAJO'
        elif severidad <= 48:
            return 'MODERADO'
        elif severidad <= 64:
            return 'ALTO'
        else:
            return 'EXTREMO'

    def get_color_nivel(self, nivel):
        """
        Retorna el color según el nivel de riesgo
        """
        colores = {
            'BAJO': '#28a745',      # Verde
            'MODERADO': '#ffc107',  # Amarillo
            'ALTO': '#fd7e14',      # Naranja
            'EXTREMO': '#dc3545',   # Rojo
        }
        return colores.get(nivel, '#6c757d')

    def __str__(self):
        return f"{self.codigo} - {self.descripcion[:50]}"


class Control(models.Model):
    """
    Controles asociados a los riesgos
    """
    TIPO_CONTROL_CHOICES = [
        ('PREVENTIVO', 'Preventivo'),
        ('DETECTIVO', 'Detectivo'),
        ('CORRECTIVO', 'Correctivo'),
    ]

    AUTOMATIZACION_CHOICES = [
        ('MANUAL', 'Manual'),
        ('SEMIAUTOMATICO', 'Semiautomático'),
        ('AUTOMATICO', 'Automático'),
    ]

    riesgo = models.ForeignKey(Riesgo, on_delete=models.CASCADE, related_name='controles_asociados')
    descripcion = models.TextField()
    area_responsable = models.ForeignKey(Area, on_delete=models.CASCADE)
    responsable = models.ForeignKey(Usuario, on_delete=models.SET_NULL, null=True)
    frecuencia = models.CharField(max_length=100)
    tipo_control = models.CharField(max_length=20, choices=TIPO_CONTROL_CHOICES)
    automatizacion = models.CharField(max_length=20, choices=AUTOMATIZACION_CHOICES)
    evidencia = models.TextField(help_text="Descripción de la evidencia del control")
    
    # Evaluación del control residual
    probabilidad_control = models.DecimalField(max_digits=4, decimal_places=2)
    impacto_control = models.DecimalField(max_digits=4, decimal_places=2)
    severidad_control = models.DecimalField(max_digits=6, decimal_places=2, editable=False)
    nivel_control = models.CharField(max_length=20, editable=False)

    # Oportunidad de control
    oportunidad = models.TextField(blank=True, null=True)

    activo = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'controles'
        verbose_name = 'Control'
        verbose_name_plural = 'Controles'

    def save(self, *args, **kwargs):
        self.severidad_control = float(self.probabilidad_control) * float(self.impacto_control)
        
        # Usar el mismo método del riesgo para calcular nivel
        if self.riesgo:
            self.nivel_control = self.riesgo.calcular_nivel_riesgo(
                float(self.probabilidad_control),
                float(self.impacto_control)
            )
        
        super().save(*args, **kwargs)

    def __str__(self):
        return f"Control: {self.descripcion[:50]}"


class MatrizRiesgo(models.Model):
    """
    Matriz completa de riesgos de una empresa/área
    """
    codigo = models.CharField(max_length=50, unique=True)
    version = models.CharField(max_length=20)
    fecha_aprobacion = models.DateField()
    
    # Datos generales
    empresa = models.CharField(max_length=200)
    gerente_general = models.CharField(max_length=200)
    elaborado_por = models.CharField(max_length=200)
    cargo_elaborador = models.CharField(max_length=200)
    fecha_elaboracion = models.DateField()
    fecha_actualizacion = models.DateField()
    
    # Relaciones
    area = models.ForeignKey(Area, on_delete=models.CASCADE, related_name='matrices')
    aprobado_por = models.ForeignKey(
        Usuario,
        on_delete=models.SET_NULL,
        null=True,
        related_name='matrices_aprobadas'
    )
    
    activo = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'matrices_riesgo'
        verbose_name = 'Matriz de Riesgo'
        verbose_name_plural = 'Matrices de Riesgo'

    def __str__(self):
        return f"{self.codigo} - {self.empresa}"