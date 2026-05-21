import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import Swal from 'sweetalert2';

const UsuariosContent = () => {
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtro, setFiltro] = useState('');
  const [filtroRol, setFiltroRol] = useState('TODOS');
  const [estadisticas, setEstadisticas] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [modoEdicion, setModoEdicion] = useState(false);
  const [usuarioSeleccionado, setUsuarioSeleccionado] = useState(null);
  
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    nombres: '',
    apellidos: '',
    rol: 'GESTOR_RIESGO',
    password: '',
    password2: '',
    is_active: true,
    is_staff: false
  });

  const roles = [
    { value: 'SUPER_ADMIN', label: 'Super Administrador', color: '#dc3545' },
    { value: 'ADMIN', label: 'Administrador', color: '#fd7e14' },
    { value: 'GESTOR_RIESGO', label: 'Gestor Riesgo', color: '#0dcaf0' }
  ];

  useEffect(() => {
    cargarUsuarios();
    cargarEstadisticas();
  }, []);

  const cargarUsuarios = async () => {
    try {
      const response = await api.get('/usuarios/');
      setUsuarios(response.data);
    } catch (error) {
      console.error('Error al cargar usuarios:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se pudieron cargar los usuarios'
      });
    } finally {
      setLoading(false);
    }
  };

  const cargarEstadisticas = async () => {
    try {
      const response = await api.get('/usuarios/estadisticas/');
      setEstadisticas(response.data);
    } catch (error) {
      console.error('Error al cargar estadísticas:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const abrirModalCrear = () => {
    setModoEdicion(false);
    setFormData({
      username: '',
      email: '',
      nombres: '',
      apellidos: '',
      rol: 'GESTOR_RIESGO',
      password: '',
      password2: '',
      is_active: true,
      is_staff: false
    });
    setShowModal(true);
  };

  const abrirModalEditar = (usuario) => {
    setModoEdicion(true);
    setUsuarioSeleccionado(usuario);
    setFormData({
      username: usuario.username,
      email: usuario.email,
      nombres: usuario.nombres,
      apellidos: usuario.apellidos,
      rol: usuario.rol,
      password: '',
      password2: '',
      is_active: usuario.is_active,
      is_staff: usuario.is_staff
    });
    setShowModal(true);
  };

  const cerrarModal = () => {
    setShowModal(false);
    setModoEdicion(false);
    setUsuarioSeleccionado(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!modoEdicion && formData.password !== formData.password2) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Las contraseñas no coinciden'
      });
      return;
    }

    try {
      if (modoEdicion) {
        const dataToSend = {
          username: formData.username,
          email: formData.email,
          nombres: formData.nombres,
          apellidos: formData.apellidos,
          rol: formData.rol,
          is_active: formData.is_active,
          is_staff: formData.is_staff
        };
        
        await api.put(`/usuarios/${usuarioSeleccionado.id}/`, dataToSend);
        
        Swal.fire({
          icon: 'success',
          title: 'Usuario actualizado',
          text: 'Los cambios se guardaron correctamente',
          timer: 2000
        });
      } else {
        await api.post('/usuarios/', formData);
        
        Swal.fire({
          icon: 'success',
          title: 'Usuario creado',
          text: 'El usuario se creó correctamente',
          timer: 2000
        });
      }

      cerrarModal();
      cargarUsuarios();
      cargarEstadisticas();
    } catch (error) {
      console.error('Error:', error);
      const mensajeError = error.response?.data?.username?.[0] 
        || error.response?.data?.email?.[0]
        || 'Error al guardar el usuario';
      
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: mensajeError
      });
    }
  };

  const toggleActivar = async (usuario) => {
    try {
      if (usuario.is_active) {
        await api.delete(`/usuarios/${usuario.id}/`);
        Swal.fire({
          icon: 'success',
          title: 'Usuario desactivado',
          timer: 1500,
          showConfirmButton: false
        });
      } else {
        await api.post(`/usuarios/${usuario.id}/activar/`);
        Swal.fire({
          icon: 'success',
          title: 'Usuario activado',
          timer: 1500,
          showConfirmButton: false
        });
      }
      
      cargarUsuarios();
      cargarEstadisticas();
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.response?.data?.error || 'Error al cambiar el estado del usuario'
      });
    }
  };

  const usuariosFiltrados = usuarios.filter(usuario => {
    const cumpleFiltroTexto = 
      usuario.username.toLowerCase().includes(filtro.toLowerCase()) ||
      usuario.email.toLowerCase().includes(filtro.toLowerCase()) ||
      usuario.nombre_completo.toLowerCase().includes(filtro.toLowerCase());
    
    const cumpleFiltroRol = filtroRol === 'TODOS' || usuario.rol === filtroRol;
    
    return cumpleFiltroTexto && cumpleFiltroRol;
  });

  const getRolInfo = (rolValue) => {
    return roles.find(r => r.value === rolValue) || { label: rolValue, color: '#6c757d' };
  };

  if (loading) {
    return (
      <div className="content-header">
        <div className="container-fluid">
          <div className="overlay">
            <i className="fas fa-3x fa-sync-alt fa-spin"></i>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Content Header */}
      <div className="content-header">
        <div className="container-fluid">
          <div className="row mb-2">
            <div className="col-sm-6">
              <h1 className="m-0">Gestión de Usuarios</h1>
            </div>
            <div className="col-sm-6">
              <ol className="breadcrumb float-sm-right">
                <li className="breadcrumb-item"><Link to="/dashboard">Inicio</Link></li>
                <li className="breadcrumb-item active">Usuarios</li>
              </ol>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <section className="content">
        <div className="container-fluid">
          {/* Estadísticas */}
          {estadisticas && (
            <div className="row">
              <div className="col-lg-4 col-6">
                <div className="small-box bg-info">
                  <div className="inner">
                    <h3>{estadisticas.total}</h3>
                    <p>Total Usuarios</p>
                  </div>
                  <div className="icon">
                    <i className="fas fa-users"></i>
                  </div>
                </div>
              </div>

              <div className="col-lg-4 col-6">
                <div className="small-box bg-success">
                  <div className="inner">
                    <h3>{estadisticas.activos}</h3>
                    <p>Activos</p>
                  </div>
                  <div className="icon">
                    <i className="fas fa-user-check"></i>
                  </div>
                </div>
              </div>

              <div className="col-lg-4 col-6">
                <div className="small-box bg-warning">
                  <div className="inner">
                    <h3>{estadisticas.inactivos}</h3>
                    <p>Inactivos</p>
                  </div>
                  <div className="icon">
                    <i className="fas fa-user-times"></i>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tabla de usuarios */}
          <div className="row">
            <div className="col-12">
              <div className="card">
                <div className="card-header">
                  <h3 className="card-title">Lista de Usuarios</h3>
                  <div className="card-tools">
                    <button className="btn btn-primary btn-sm" onClick={abrirModalCrear}>
                      <i className="fas fa-plus"></i> Nuevo Usuario
                    </button>
                  </div>
                </div>
                
                <div className="card-body">
                  {/* Filtros */}
                  <div className="row mb-3">
                    <div className="col-md-8">
                      <div className="input-group">
                        <div className="input-group-prepend">
                          <span className="input-group-text"><i className="fas fa-search"></i></span>
                        </div>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Buscar por nombre, usuario o email..."
                          value={filtro}
                          onChange={(e) => setFiltro(e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="col-md-4">
                      <select 
                        className="form-control"
                        value={filtroRol}
                        onChange={(e) => setFiltroRol(e.target.value)}
                      >
                        <option value="TODOS">Todos los roles</option>
                        {roles.map(rol => (
                          <option key={rol.value} value={rol.value}>{rol.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Tabla */}
                  <div className="table-responsive">
                    <table className="table table-bordered table-hover">
                      <thead className="thead-light">
                        <tr>
                          <th>Usuario</th>
                          <th>Nombre Completo</th>
                          <th>Email</th>
                          <th>Rol</th>
                          <th>Estado</th>
                          <th>Fecha Registro</th>
                          <th>Acciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        {usuariosFiltrados.length === 0 ? (
                          <tr>
                            <td colSpan="7" className="text-center">
                              <i className="fas fa-inbox fa-3x text-muted mb-3 d-block"></i>
                              <p className="text-muted">No se encontraron usuarios</p>
                            </td>
                          </tr>
                        ) : (
                          usuariosFiltrados.map(usuario => {
                            const rolInfo = getRolInfo(usuario.rol);
                            return (
                              <tr key={usuario.id} className={!usuario.is_active ? 'table-secondary' : ''}>
                                <td>
                                  <div className="d-flex align-items-center">
                                    <div className="mr-2" style={{
                                      width: '35px',
                                      height: '35px',
                                      borderRadius: '50%',
                                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      color: 'white',
                                      fontWeight: 'bold',
                                      fontSize: '14px'
                                    }}>
                                      {usuario.nombres.charAt(0)}{usuario.apellidos.charAt(0)}
                                    </div>
                                    <span>{usuario.username}</span>
                                  </div>
                                </td>
                                <td>{usuario.nombre_completo}</td>
                                <td>{usuario.email}</td>
                                <td>
                                  <span className="badge" style={{ backgroundColor: rolInfo.color }}>
                                    {rolInfo.label}
                                  </span>
                                </td>
                                <td>
                                  <span className={`badge badge-${usuario.is_active ? 'success' : 'danger'}`}>
                                    {usuario.is_active ? 'Activo' : 'Inactivo'}
                                  </span>
                                </td>
                                <td>{new Date(usuario.date_joined).toLocaleDateString('es-ES')}</td>
                                <td>
                                  <div className="btn-group">
                                    <button 
                                      className="btn btn-sm btn-info"
                                      onClick={() => abrirModalEditar(usuario)}
                                      title="Editar"
                                    >
                                      <i className="fas fa-edit"></i>
                                    </button>
                                    
                                    <button 
                                      className={`btn btn-sm btn-${usuario.is_active ? 'warning' : 'success'}`}
                                      onClick={() => toggleActivar(usuario)}
                                      title={usuario.is_active ? 'Desactivar' : 'Activar'}
                                    >
                                      <i className={`fas fa-${usuario.is_active ? 'ban' : 'check'}`}></i>
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Modal de Crear/Editar */}
      {showModal && (
        <div className="modal fade show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }} onClick={cerrarModal}>
          <div className="modal-dialog modal-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content">
              <div className="modal-header bg-primary">
                <h4 className="modal-title">
                  <i className={`fas fa-${modoEdicion ? 'edit' : 'user-plus'}`}></i>
                  {' '}{modoEdicion ? 'Editar Usuario' : 'Crear Nuevo Usuario'}
                </h4>
                <button type="button" className="close text-white" onClick={cerrarModal}>
                  <span>&times;</span>
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  <div className="row">
                    <div className="col-md-6">
                      <div className="form-group">
                        <label htmlFor="username">Usuario *</label>
                        <input
                          type="text"
                          className="form-control"
                          id="username"
                          name="username"
                          value={formData.username}
                          onChange={handleInputChange}
                          required
                          disabled={modoEdicion}
                        />
                      </div>
                    </div>

                    <div className="col-md-6">
                      <div className="form-group">
                        <label htmlFor="email">Email *</label>
                        <input
                          type="email"
                          className="form-control"
                          id="email"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                    </div>

                    <div className="col-md-6">
                      <div className="form-group">
                        <label htmlFor="nombres">Nombres *</label>
                        <input
                          type="text"
                          className="form-control"
                          id="nombres"
                          name="nombres"
                          value={formData.nombres}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                    </div>

                    <div className="col-md-6">
                      <div className="form-group">
                        <label htmlFor="apellidos">Apellidos *</label>
                        <input
                          type="text"
                          className="form-control"
                          id="apellidos"
                          name="apellidos"
                          value={formData.apellidos}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                    </div>

                    <div className="col-md-6">
                      <div className="form-group">
                        <label htmlFor="rol">Rol *</label>
                        <select
                          className="form-control"
                          id="rol"
                          name="rol"
                          value={formData.rol}
                          onChange={handleInputChange}
                          required
                        >
                          {roles.map(rol => (
                            <option key={rol.value} value={rol.value}>
                              {rol.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {!modoEdicion && (
                      <>
                        <div className="col-md-6">
                          <div className="form-group">
                            <label htmlFor="password">Contraseña *</label>
                            <input
                              type="password"
                              className="form-control"
                              id="password"
                              name="password"
                              value={formData.password}
                              onChange={handleInputChange}
                              required={!modoEdicion}
                              minLength="8"
                            />
                          </div>
                        </div>

                        <div className="col-md-6">
                          <div className="form-group">
                            <label htmlFor="password2">Confirmar Contraseña *</label>
                            <input
                              type="password"
                              className="form-control"
                              id="password2"
                              name="password2"
                              value={formData.password2}
                              onChange={handleInputChange}
                              required={!modoEdicion}
                              minLength="8"
                            />
                          </div>
                        </div>
                      </>
                    )}

                    <div className="col-12">
                      <div className="form-check">
                        <input
                          type="checkbox"
                          className="form-check-input"
                          id="is_active"
                          name="is_active"
                          checked={formData.is_active}
                          onChange={handleInputChange}
                        />
                        <label className="form-check-label" htmlFor="is_active">
                          Usuario activo
                        </label>
                      </div>
                    </div>

                    <div className="col-12">
                      <div className="form-check">
                        <input
                          type="checkbox"
                          className="form-check-input"
                          id="is_staff"
                          name="is_staff"
                          checked={formData.is_staff}
                          onChange={handleInputChange}
                        />
                        <label className="form-check-label" htmlFor="is_staff">
                          Acceso al panel de administración
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="modal-footer justify-content-between">
                  <button type="button" className="btn btn-default" onClick={cerrarModal}>
                    Cancelar
                  </button>
                  <button type="submit" className="btn btn-primary">
                    <i className="fas fa-save"></i> {modoEdicion ? 'Guardar Cambios' : 'Crear Usuario'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default UsuariosContent;