import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import Swal from 'sweetalert2';
import './Login.css'; // Reutilizamos los mismos estilos del login

const Registro = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    password2: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validación de contraseñas
    if (formData.password !== formData.password2) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Las contraseñas no coinciden',
        background: '#1a1a2e',
        color: '#fff',
        confirmButtonColor: '#ff006e',
      });
      return;
    }

    setIsLoading(true);

    try {
      const response = await api.post('/usuarios/registro/', {
        username: formData.username,
        email: formData.email,
        password: formData.password,
      });

      Swal.fire({
        icon: 'success',
        title: '¡Registro exitoso!',
        text: 'Tu cuenta ha sido creada correctamente',
        background: '#1a1a2e',
        color: '#fff',
        confirmButtonColor: '#00d9ff',
      });

      setTimeout(() => {
        navigate('/login');
      }, 1500);

    } catch (error) {
      console.error('Error de registro:', error);
      
      let errorMessage = 'Error al crear la cuenta';
      
      if (error.response?.data) {
        if (error.response.data.username) {
          errorMessage = `Usuario: ${error.response.data.username[0]}`;
        } else if (error.response.data.email) {
          errorMessage = `Email: ${error.response.data.email[0]}`;
        } else if (error.response.data.password) {
          errorMessage = `Contraseña: ${error.response.data.password[0]}`;
        }
      }

      Swal.fire({
        icon: 'error',
        title: 'Error en el registro',
        text: errorMessage,
        background: '#1a1a2e',
        color: '#fff',
        confirmButtonColor: '#ff006e',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="background-3d">
        <div className="sphere sphere-1"></div>
        <div className="sphere sphere-2"></div>
        <div className="sphere sphere-3"></div>
        <div className="grid-overlay"></div>
      </div>

      <div className="login-card">
        <div className="card-glow"></div>
        
        <div className="login-header">
          <div className="logo-3d">
            <div className="logo-cube">
              <div className="cube-face front">R</div>
              <div className="cube-face back">R</div>
              <div className="cube-face right">R</div>
              <div className="cube-face left">R</div>
              <div className="cube-face top">R</div>
              <div className="cube-face bottom">R</div>
            </div>
          </div>
          <h1 className="login-title">
            <span className="gradient-text">Crear Cuenta</span>
          </h1>
          <p className="login-subtitle">Regístrate para acceder al sistema</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="input-group">
            <label htmlFor="username" className="input-label">
              <svg className="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              Usuario
            </label>
            <div className="input-wrapper">
              <input
                type="text"
                id="username"
                name="username"
                className="input-field"
                placeholder="Ingresa tu usuario"
                value={formData.username}
                onChange={handleChange}
                required
              />
              <div className="input-border"></div>
            </div>
          </div>

          <div className="input-group">
            <label htmlFor="email" className="input-label">
              <svg className="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              Email
            </label>
            <div className="input-wrapper">
              <input
                type="email"
                id="email"
                name="email"
                className="input-field"
                placeholder="Ingresa tu email"
                value={formData.email}
                onChange={handleChange}
                required
              />
              <div className="input-border"></div>
            </div>
          </div>

          <div className="input-group">
            <label htmlFor="password" className="input-label">
              <svg className="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              Contraseña
            </label>
            <div className="input-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                name="password"
                className="input-field"
                placeholder="Ingresa tu contraseña"
                value={formData.password}
                onChange={handleChange}
                required
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                )}
              </button>
              <div className="input-border"></div>
            </div>
          </div>

          <div className="input-group">
            <label htmlFor="password2" className="input-label">
              <svg className="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Confirmar Contraseña
            </label>
            <div className="input-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                id="password2"
                name="password2"
                className="input-field"
                placeholder="Confirma tu contraseña"
                value={formData.password2}
                onChange={handleChange}
                required
              />
              <div className="input-border"></div>
            </div>
          </div>

          <button type="submit" className="submit-button" disabled={isLoading}>
            {isLoading ? (
              <div className="loading-spinner">
                <div className="spinner"></div>
                <span>Creando cuenta...</span>
              </div>
            ) : (
              <>
                <span>Registrarse</span>
                <svg className="button-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </>
            )}
            <div className="button-shine"></div>
          </button>

          <div className="form-footer" style={{ justifyContent: 'center', marginTop: '1.5rem' }}>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
              ¿Ya tienes cuenta?{' '}
              <Link to="/login" style={{ color: 'var(--accent-cyan)', textDecoration: 'none', fontWeight: '600' }}>
                Inicia sesión
              </Link>
            </p>
          </div>
        </form>

        <div className="particles">
          <div className="particle"></div>
          <div className="particle"></div>
          <div className="particle"></div>
          <div className="particle"></div>
          <div className="particle"></div>
        </div>
      </div>

      <div className="login-footer">
        <p>© 2026 Sistema de Riesgos. Todos los derechos reservados.</p>
      </div>
    </div>
  );
};

export default Registro;