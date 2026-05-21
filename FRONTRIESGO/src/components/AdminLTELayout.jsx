import { useEffect, useState } from 'react';
import { useNavigate, Link, useLocation, Outlet } from 'react-router-dom';
import api from '../services/api';

const AdminLTELayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Verificar si hay token de autenticación
    const token = localStorage.getItem('access_token');
    if (!token) {
      navigate('/login');
      return;
    }

    // Cargar AdminLTE CSS dinámicamente
    const loadAdminLTEStyles = () => {
      const styles = [
        '/plugins/fontawesome-free/css/all.min.css',
        '/dist/css/adminlte.min.css',
      ];

      styles.forEach(href => {
        if (!document.querySelector(`link[href="${href}"]`)) {
          const link = document.createElement('link');
          link.rel = 'stylesheet';
          link.href = href;
          document.head.appendChild(link);
        }
      });
    };

    // Cargar AdminLTE JS dinámicamente
    const loadAdminLTEScripts = () => {
      const scripts = [
        '/plugins/jquery/jquery.min.js',
        '/plugins/bootstrap/js/bootstrap.bundle.min.js',
        '/dist/js/adminlte.min.js',
      ];

      scripts.forEach(src => {
        if (!document.querySelector(`script[src="${src}"]`)) {
          const script = document.createElement('script');
          script.src = src;
          script.async = true;
          document.body.appendChild(script);
        }
      });
    };

    loadAdminLTEStyles();
    loadAdminLTEScripts();

    // Cargar datos del usuario
    const fetchUserData = async () => {
      try {
        setUser({
          username: 'admin',
          nombre_completo: 'Administrador Sistema'
        });
      } catch (error) {
        console.error('Error al cargar usuario:', error);
      }
    };

    fetchUserData();

  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    navigate('/login');
  };

  // Función para verificar si la ruta está activa
  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <div className="wrapper">
      {/* Navbar */}
      <nav className="main-header navbar navbar-expand navbar-white navbar-light">
        <ul className="navbar-nav">
          <li className="nav-item">
            <a className="nav-link" data-widget="pushmenu" href="#" role="button">
              <i className="fas fa-bars"></i>
            </a>
          </li>
          <li className="nav-item d-none d-sm-inline-block">
            <Link to="/dashboard" className="nav-link">Inicio</Link>
          </li>
        </ul>

        <ul className="navbar-nav ml-auto">
          {/* Notificaciones */}
          <li className="nav-item dropdown">
            <a className="nav-link" data-toggle="dropdown" href="#">
              <i className="far fa-bell"></i>
              <span className="badge badge-warning navbar-badge">3</span>
            </a>
          </li>

          {/* Usuario */}
          <li className="nav-item dropdown">
            <a className="nav-link" data-toggle="dropdown" href="#">
              <i className="far fa-user"></i>
            </a>
            <div className="dropdown-menu dropdown-menu-lg dropdown-menu-right">
              <span className="dropdown-item dropdown-header">{user?.nombre_completo || 'Usuario'}</span>
              <div className="dropdown-divider"></div>
              <a href="#" className="dropdown-item">
                <i className="fas fa-user mr-2"></i> Perfil
              </a>
              <div className="dropdown-divider"></div>
              <a href="#" className="dropdown-item">
                <i className="fas fa-cog mr-2"></i> Configuración
              </a>
              <div className="dropdown-divider"></div>
              <button className="dropdown-item" onClick={handleLogout}>
                <i className="fas fa-sign-out-alt mr-2"></i> Cerrar Sesión
              </button>
            </div>
          </li>
        </ul>
      </nav>

      {/* Sidebar */}
      <aside className="main-sidebar sidebar-dark-primary elevation-4">
        {/* Brand Logo */}
        <Link to="/dashboard" className="brand-link">
          <i className="fas fa-shield-alt brand-image" style={{ fontSize: '2rem', marginLeft: '0.5rem' }}></i>
          <span className="brand-text font-weight-light">Sistema Riesgos</span>
        </Link>

        {/* Sidebar */}
        <div className="sidebar">
          {/* User Panel */}
          <div className="user-panel mt-3 pb-3 mb-3 d-flex">
            <div className="image">
              <div className="img-circle elevation-2" style={{
                width: '33px',
                height: '33px',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontWeight: 'bold',
                fontSize: '14px'
              }}>
                A
              </div>
            </div>
            <div className="info">
              <a href="#" className="d-block">
                {user?.username || 'admin'}
              </a>
            </div>
          </div>

          {/* Sidebar Menu */}
          <nav className="mt-2">
            <ul className="nav nav-pills nav-sidebar flex-column" data-widget="treeview" role="menu" data-accordion="false">
              
              {/* Dashboard */}
              <li className="nav-item">
                <Link to="/dashboard" className={`nav-link ${isActive('/dashboard')}`}>
                  <i className="nav-icon fas fa-tachometer-alt"></i>
                  <p>Dashboard</p>
                </Link>
              </li>

              {/* Gestión de Usuarios */}
              <li className="nav-item">
                <Link to="/usuarios" className={`nav-link ${isActive('/usuarios')}`}>
                  <i className="nav-icon fas fa-users"></i>
                  <p>Gestión de Usuarios</p>
                </Link>
              </li>

              {/* Gestión de Riesgos */}
              <li className="nav-item">
                <Link to="/riesgos" className={`nav-link ${isActive('/riesgos')}`}>
                  <i className="nav-icon fas fa-exclamation-triangle"></i>
                  <p>
                    Gestión de Riesgos
                    <span className="badge badge-danger right">53</span>
                  </p>
                </Link>
              </li>

              {/* Gestión de Activos */}
              <li className="nav-item">
                <Link to="/activos" className={`nav-link ${isActive('/activos')}`}>
                  <i className="nav-icon fas fa-database"></i>
                  <p>Gestión de Activos</p>
                </Link>
              </li>

              {/* Evaluaciones */}
              <li className="nav-item">
                <Link to="/evaluaciones" className={`nav-link ${isActive('/evaluaciones')}`}>
                  <i className="nav-icon fas fa-clipboard-check"></i>
                  <p>Evaluaciones</p>
                </Link>
              </li>

              {/* Reportes */}
              <li className="nav-item has-treeview">
                <a href="#" className="nav-link">
                  <i className="nav-icon fas fa-chart-line"></i>
                  <p>
                    Reportes
                    <i className="right fas fa-angle-left"></i>
                  </p>
                </a>
                <ul className="nav nav-treeview">
                  <li className="nav-item">
                    <Link to="/reportes/riesgos" className="nav-link">
                      <i className="far fa-circle nav-icon"></i>
                      <p>Riesgos</p>
                    </Link>
                  </li>
                  <li className="nav-item">
                    <Link to="/reportes/activos" className="nav-link">
                      <i className="far fa-circle nav-icon"></i>
                      <p>Activos</p>
                    </Link>
                  </li>
                </ul>
              </li>

              {/* Configuración */}
              <li className="nav-item has-treeview">
                <a href="#" className="nav-link">
                  <i className="nav-icon fas fa-cog"></i>
                  <p>
                    Configuración
                    <i className="right fas fa-angle-left"></i>
                  </p>
                </a>
                <ul className="nav nav-treeview">
                  <li className="nav-item">
                    <Link to="/configuracion/general" className="nav-link">
                      <i className="far fa-circle nav-icon"></i>
                      <p>General</p>
                    </Link>
                  </li>
                  <li className="nav-item">
                    <Link to="/configuracion/categorias" className="nav-link">
                      <i className="far fa-circle nav-icon"></i>
                      <p>Categorías</p>
                    </Link>
                  </li>
                </ul>
              </li>

              {/* Divider */}
              <li className="nav-header">AYUDA</li>

              {/* Documentación */}
              <li className="nav-item">
                <a href="#" className="nav-link">
                  <i className="nav-icon fas fa-book"></i>
                  <p>Documentación</p>
                </a>
              </li>

              {/* Soporte */}
              <li className="nav-item">
                <a href="#" className="nav-link">
                  <i className="nav-icon fas fa-question-circle"></i>
                  <p>Soporte</p>
                </a>
              </li>

            </ul>
          </nav>
        </div>
      </aside>

      {/* Content Wrapper - AQUÍ SE RENDERIZA EL CONTENIDO */}
      <div className="content-wrapper">
        <Outlet />
      </div>

      {/* Footer */}
      <footer className="main-footer">
        <strong>Copyright &copy; 2026 <a href="#">Sistema de Riesgos</a>.</strong>
        Todos los derechos reservados.
        <div className="float-right d-none d-sm-inline-block">
          <b>Versión</b> 1.0.0
        </div>
      </footer>
    </div>
  );
};

export default AdminLTELayout;