from django.contrib.auth.models import AbstractUser
from django.db import models


class Usuario(AbstractUser):

    ROLES = (
        ('SUPER_ADMIN', 'Super Administrador'),
        ('ADMIN', 'Administrador'),
        ('GESTOR_RIESGO', 'Gestor Riesgo'),
    )

    nombres = models.CharField(max_length=100)
    apellidos = models.CharField(max_length=100)
    
    # IMPORTANTE: Sobrescribir el campo email heredado
    email = models.EmailField(unique=True)
    
    rol = models.CharField(
        max_length=30,
        choices=ROLES,
        default='GESTOR_RIESGO'
    )

    USERNAME_FIELD = 'username'
    
    REQUIRED_FIELDS = [
        'email',      # ← Cambiado de 'correo' a 'email'
        'nombres',
        'apellidos'
    ]

    class Meta:
        db_table = 'usuarios_usuario'
        verbose_name = 'Usuario'
        verbose_name_plural = 'Usuarios'

    def __str__(self):
        return f"{self.username} - {self.get_full_name()}"
    
    def get_full_name(self):
        return f"{self.nombres} {self.apellidos}"