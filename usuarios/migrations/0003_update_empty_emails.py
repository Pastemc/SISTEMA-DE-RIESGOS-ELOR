# usuarios/migrations/0003_update_empty_emails.py
from django.db import migrations


def update_empty_emails(apps, schema_editor):
    """
    Actualiza los emails vacíos con valores únicos temporales
    antes de aplicar la constraint de unique=True
    """
    Usuario = apps.get_model('usuarios', 'Usuario')
    
    usuarios_sin_email = Usuario.objects.filter(email__in=['', None])
    
    for usuario in usuarios_sin_email:
        # Asignar email temporal único basado en el ID
        usuario.email = f'user{usuario.id}@temporal.com'
        usuario.save(update_fields=['email'])
    
    print(f"✅ Se actualizaron {usuarios_sin_email.count()} usuarios con emails vacíos")


def reverse_update(apps, schema_editor):
    """
    Función de reversión (opcional)
    """
    pass


class Migration(migrations.Migration):

    dependencies = [
        ('usuarios', '0002_alter_usuario_options_remove_usuario_correo_and_more'),
    ]

    operations = [
        migrations.RunPython(update_empty_emails, reverse_update),
    ]