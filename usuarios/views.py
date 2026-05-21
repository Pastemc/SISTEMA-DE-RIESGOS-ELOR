from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.contrib.auth import authenticate
from .models import Usuario
from .serializers import (
    UsuarioSerializer,
    UsuarioCreateSerializer,
    UsuarioUpdateSerializer,
    CambiarPasswordSerializer
)


class UsuarioViewSet(viewsets.ModelViewSet):
    """
    ViewSet para gestión de usuarios
    """
    queryset = Usuario.objects.all().order_by('-date_joined')
    permission_classes = [IsAuthenticated]
    
    def get_serializer_class(self):
        if self.action == 'create':
            return UsuarioCreateSerializer
        elif self.action in ['update', 'partial_update']:
            return UsuarioUpdateSerializer
        return UsuarioSerializer
    
    def list(self, request):
        """
        Listar todos los usuarios
        """
        queryset = self.get_queryset()
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)
    
    def retrieve(self, request, pk=None):
        """
        Obtener un usuario específico
        """
        usuario = self.get_object()
        serializer = self.get_serializer(usuario)
        return Response(serializer.data)
    
    def create(self, request):
        """
        Crear un nuevo usuario
        """
        serializer = self.get_serializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    def update(self, request, pk=None):
        """
        Actualizar un usuario completamente
        """
        usuario = self.get_object()
        serializer = self.get_serializer(usuario, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    def partial_update(self, request, pk=None):
        """
        Actualizar un usuario parcialmente
        """
        usuario = self.get_object()
        serializer = self.get_serializer(usuario, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    def destroy(self, request, pk=None):
        """
        Eliminar (desactivar) un usuario
        """
        usuario = self.get_object()
        
        # No permitir eliminar el propio usuario
        if usuario.id == request.user.id:
            return Response(
                {"error": "No puedes eliminar tu propio usuario"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # En lugar de eliminar, desactivamos
        usuario.is_active = False
        usuario.save()
        
        return Response(
            {"message": "Usuario desactivado correctamente"},
            status=status.HTTP_200_OK
        )
    
    @action(detail=True, methods=['post'])
    def activar(self, request, pk=None):
        """
        Activar un usuario desactivado
        """
        usuario = self.get_object()
        usuario.is_active = True
        usuario.save()
        return Response({"message": "Usuario activado correctamente"})
    
    @action(detail=True, methods=['post'])
    def cambiar_password(self, request, pk=None):
        """
        Cambiar contraseña de un usuario
        """
        usuario = self.get_object()
        serializer = CambiarPasswordSerializer(data=request.data)
        
        if serializer.is_valid():
            # Verificar contraseña actual
            if not usuario.check_password(serializer.validated_data['password_actual']):
                return Response(
                    {"error": "La contraseña actual es incorrecta"},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Establecer nueva contraseña
            usuario.set_password(serializer.validated_data['password_nuevo'])
            usuario.save()
            
            return Response({"message": "Contraseña cambiada correctamente"})
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=False, methods=['get'])
    def estadisticas(self, request):
        """
        Obtener estadísticas de usuarios
        """
        total = Usuario.objects.count()
        activos = Usuario.objects.filter(is_active=True).count()
        inactivos = Usuario.objects.filter(is_active=False).count()
        
        por_rol = {}
        for rol_key, rol_nombre in Usuario.ROLES:
            por_rol[rol_nombre] = Usuario.objects.filter(rol=rol_key).count()
        
        return Response({
            "total": total,
            "activos": activos,
            "inactivos": inactivos,
            "por_rol": por_rol
        })