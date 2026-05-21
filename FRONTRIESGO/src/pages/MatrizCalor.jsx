import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import './MatrizCalor.css';

const MatrizCalor = () => {
  const [riesgos, setRiesgos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tipoVista, setTipoVista] = useState('INHERENTE'); // INHERENTE o RESIDUAL
  const [riesgoHover, setRiesgoHover] = useState(null);

  useEffect(() => {
    cargarRiesgos();
  }, []);

  const cargarRiesgos = async () => {
    try {
      const response = await api.get('/riesgos/');
      setRiesgos(response.data);
    } catch (error) {
      console.error('Error al cargar riesgos:', error);
    } finally {
      setLoading(false);
    }
  };

  const getColorNivel = (probabilidad, impacto) => {
    const severidad = probabilidad * impacto;
    if (severidad <= 32) return '#28a745'; // Verde - BAJO
    if (severidad <= 48) return '#ffc107'; // Amarillo - MODERADO
    if (severidad <= 64) return '#fd7e14'; // Naranja - ALTO
    return '#dc3545'; // Rojo - EXTREMO
  };

  const getNivelTexto = (probabilidad, impacto) => {
    const severidad = probabilidad * impacto;
    if (severidad <= 32) return 'BAJO';
    if (severidad <= 48) return 'MODERADO';
    if (severidad <= 64) return 'ALTO';
    return 'EXTREMO';
  };

  // Agrupar riesgos por posición en la matriz
  const agruparRiesgosPorPosicion = () => {
    const grupos = {};
    
    riesgos.forEach(riesgo => {
      const prob = tipoVista === 'INHERENTE' 
        ? Math.round(parseFloat(riesgo.probabilidad_inherente))
        : Math.round(parseFloat(riesgo.probabilidad_residual));
      
      const impacto = tipoVista === 'INHERENTE'
        ? Math.round(parseFloat(riesgo.impacto_inherente))
        : Math.round(parseFloat(riesgo.impacto_residual));
      
      const key = `${prob}-${impacto}`;
      
      if (!grupos[key]) {
        grupos[key] = [];
      }
      
      grupos[key].push(riesgo);
    });
    
    return grupos;
  };

  const gruposRiesgos = agruparRiesgosPorPosicion();

  const probabilidades = [
    { valor: 10, etiqueta: 'Muy Alto (10)' },
    { valor: 8, etiqueta: 'Alto (8)' },
    { valor: 6, etiqueta: 'Medio (6)' },
    { valor: 4, etiqueta: 'Bajo (4)' }
  ];

  const impactos = [4, 6, 8, 10];

  if (loading) {
    return (
      <div className="content-header">
        <div className="container-fluid text-center py-5">
          <i className="fas fa-3x fa-sync-alt fa-spin"></i>
          <p className="mt-3">Cargando matriz...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="content-header">
        <div className="container-fluid">
          <div className="row mb-2">
            <div className="col-sm-6">
              <h1 className="m-0">
                <i className="fas fa-fire mr-2"></i>
                Matriz de Calor de Riesgos
              </h1>
            </div>
            <div className="col-sm-6">
              <ol className="breadcrumb float-sm-right">
                <li className="breadcrumb-item"><Link to="/dashboard">Inicio</Link></li>
                <li className="breadcrumb-item"><Link to="/riesgos">Riesgos</Link></li>
                <li className="breadcrumb-item active">Matriz de Calor</li>
              </ol>
            </div>
          </div>
        </div>
      </div>

      <section className="content">
        <div className="container-fluid">
          {/* Controles */}
          <div className="row mb-3">
            <div className="col-12">
              <div className="card">
                <div className="card-body">
                  <div className="row align-items-center">
                    <div className="col-md-6">
                      <h5 className="mb-0">
                        Tipo de Evaluación: 
                        <span className={`badge badge-${tipoVista === 'INHERENTE' ? 'danger' : 'success'} ml-2`}>
                          {tipoVista === 'INHERENTE' ? 'Riesgo Inherente' : 'Riesgo Residual'}
                        </span>
                      </h5>
                    </div>
                    <div className="col-md-6 text-right">
                      <div className="btn-group">
                        <button 
                          className={`btn ${tipoVista === 'INHERENTE' ? 'btn-danger' : 'btn-outline-danger'}`}
                          onClick={() => setTipoVista('INHERENTE')}
                        >
                          <i className="fas fa-exclamation-triangle mr-2"></i>
                          Riesgo Inherente
                        </button>
                        <button 
                          className={`btn ${tipoVista === 'RESIDUAL' ? 'btn-success' : 'btn-outline-success'}`}
                          onClick={() => setTipoVista('RESIDUAL')}
                        >
                          <i className="fas fa-shield-alt mr-2"></i>
                          Riesgo Residual
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Matriz de Calor */}
          <div className="row">
            <div className="col-12">
              <div className="card">
                <div className="card-header">
                  <h3 className="card-title">
                    <i className="fas fa-th mr-2"></i>
                    Matriz de Exposición al Riesgo
                  </h3>
                  <div className="card-tools">
                    <span className="badge badge-info">
                      Total: {riesgos.length} riesgos
                    </span>
                  </div>
                </div>
                <div className="card-body p-0">
                  <div className="matriz-calor-container">
                    <div className="matriz-calor-wrapper">
                      {/* Etiqueta Y (Probabilidad) */}
                      <div className="eje-y">
                        <div className="eje-y-label">PROBABILIDAD</div>
                      </div>

                      {/* Matriz */}
                      <div className="matriz-grid">
                        {/* Encabezado */}
                        <div className="matriz-header">
                          <div className="celda-esquina"></div>
                          <div className="celda-header-nivel">
                            <strong>Nivel de<br/>exposición</strong>
                          </div>
                          {impactos.map(imp => (
                            <div key={`header-${imp}`} className="celda-header-impacto">
                              <strong>
                                {imp === 4 ? 'Bajo' : imp === 6 ? 'Medio' : imp === 8 ? 'Alto' : 'Muy Alto'}
                                <br/>({imp})
                              </strong>
                            </div>
                          ))}
                        </div>

                        {/* Filas de la matriz */}
                        {probabilidades.map(({ valor: prob, etiqueta }) => (
                          <div key={`row-${prob}`} className="matriz-row">
                            {/* Etiqueta de probabilidad */}
                            <div className="celda-label-prob">
                              <strong>{etiqueta}</strong>
                            </div>
                            <div className="celda-label-nivel">
                              <strong>{etiqueta}</strong>
                            </div>

                            {/* Celdas de impacto */}
                            {impactos.map(impacto => {
                              const severidad = prob * impacto;
                              const color = getColorNivel(prob, impacto);
                              const nivel = getNivelTexto(prob, impacto);
                              const key = `${prob}-${impacto}`;
                              const riesgosEnCelda = gruposRiesgos[key] || [];
                              const cantidadRiesgos = riesgosEnCelda.length;

                              return (
                                <div 
                                  key={`celda-${prob}-${impacto}`}
                                  className="celda-matriz"
                                  style={{ backgroundColor: color }}
                                  onMouseEnter={() => {
                                    if (cantidadRiesgos > 0) {
                                      setRiesgoHover({ prob, impacto, riesgos: riesgosEnCelda });
                                    }
                                  }}
                                  onMouseLeave={() => setRiesgoHover(null)}
                                >
                                  <div className="severidad-numero">
                                    {severidad}
                                  </div>
                                  {cantidadRiesgos > 0 && (
                                    <div className="cantidad-riesgos">
                                      <i className="fas fa-exclamation-circle"></i> {cantidadRiesgos}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        ))}

                        {/* Etiqueta X (Impacto) */}
                        <div className="eje-x">
                          <div className="eje-x-spacer"></div>
                          <div className="eje-x-spacer"></div>
                          <div className="eje-x-label">IMPACTO</div>
                        </div>
                      </div>
                    </div>

                    {/* Tooltip de riesgos */}
                    {riesgoHover && (
                      <div className="tooltip-riesgos">
                        <div className="tooltip-header">
                          <strong>
                            Probabilidad: {riesgoHover.prob} | Impacto: {riesgoHover.impacto}
                          </strong>
                        </div>
                        <div className="tooltip-body">
                          {riesgoHover.riesgos.map((riesgo, idx) => (
                            <div key={idx} className="tooltip-riesgo-item">
                              <span className="badge badge-primary">{riesgo.codigo}</span>
                              <span className="ml-2">{riesgo.descripcion.substring(0, 50)}...</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Leyenda */}
          <div className="row">
            <div className="col-12">
              <div className="card">
                <div className="card-header">
                  <h3 className="card-title">
                    <i className="fas fa-palette mr-2"></i>
                    Leyenda de Niveles de Riesgo
                  </h3>
                </div>
                <div className="card-body">
                  <div className="row">
                    <div className="col-md-3">
                      <div className="leyenda-item" style={{ backgroundColor: '#28a745' }}>
                        <div className="leyenda-titulo">BAJO</div>
                        <div className="leyenda-rango">Severidad: 16 - 32</div>
                        <div className="leyenda-conteo">
                          {riesgos.filter(r => {
                            const nivel = tipoVista === 'INHERENTE' ? r.nivel_riesgo_inherente : r.nivel_riesgo_residual;
                            return nivel === 'BAJO';
                          }).length} riesgos
                        </div>
                      </div>
                    </div>
                    <div className="col-md-3">
                      <div className="leyenda-item" style={{ backgroundColor: '#ffc107' }}>
                        <div className="leyenda-titulo">MODERADO</div>
                        <div className="leyenda-rango">Severidad: 36 - 48</div>
                        <div className="leyenda-conteo">
                          {riesgos.filter(r => {
                            const nivel = tipoVista === 'INHERENTE' ? r.nivel_riesgo_inherente : r.nivel_riesgo_residual;
                            return nivel === 'MODERADO';
                          }).length} riesgos
                        </div>
                      </div>
                    </div>
                    <div className="col-md-3">
                      <div className="leyenda-item" style={{ backgroundColor: '#fd7e14', color: 'white' }}>
                        <div className="leyenda-titulo">ALTO</div>
                        <div className="leyenda-rango">Severidad: 60 - 64</div>
                        <div className="leyenda-conteo">
                          {riesgos.filter(r => {
                            const nivel = tipoVista === 'INHERENTE' ? r.nivel_riesgo_inherente : r.nivel_riesgo_residual;
                            return nivel === 'ALTO';
                          }).length} riesgos
                        </div>
                      </div>
                    </div>
                    <div className="col-md-3">
                      <div className="leyenda-item" style={{ backgroundColor: '#dc3545', color: 'white' }}>
                        <div className="leyenda-titulo">EXTREMO</div>
                        <div className="leyenda-rango">Severidad: 80 - 100</div>
                        <div className="leyenda-conteo">
                          {riesgos.filter(r => {
                            const nivel = tipoVista === 'INHERENTE' ? r.nivel_riesgo_inherente : r.nivel_riesgo_residual;
                            return nivel === 'EXTREMO';
                          }).length} riesgos
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Lista de Riesgos por Nivel */}
          <div className="row">
            <div className="col-12">
              <div className="card">
                <div className="card-header">
                  <h3 className="card-title">
                    <i className="fas fa-list mr-2"></i>
                    Detalle de Riesgos por Nivel
                  </h3>
                </div>
                <div className="card-body">
                  {['EXTREMO', 'ALTO', 'MODERADO', 'BAJO'].map(nivel => {
                    const riesgosPorNivel = riesgos.filter(r => {
                      const nivelRiesgo = tipoVista === 'INHERENTE' ? r.nivel_riesgo_inherente : r.nivel_riesgo_residual;
                      return nivelRiesgo === nivel;
                    });

                    if (riesgosPorNivel.length === 0) return null;

                    const colorBadge = nivel === 'EXTREMO' ? 'danger' : 
                                      nivel === 'ALTO' ? 'warning' : 
                                      nivel === 'MODERADO' ? 'info' : 'success';

                    return (
                      <div key={nivel} className="mb-4">
                        <h5>
                          <span className={`badge badge-${colorBadge}`}>
                            {nivel} ({riesgosPorNivel.length})
                          </span>
                        </h5>
                        <div className="table-responsive">
                          <table className="table table-sm table-bordered table-hover">
                            <thead className="thead-light">
                              <tr>
                                <th width="100">Código</th>
                                <th>Descripción</th>
                                <th width="100">Prob.</th>
                                <th width="100">Impacto</th>
                                <th width="100">Severidad</th>
                              </tr>
                            </thead>
                            <tbody>
                              {riesgosPorNivel.map(riesgo => {
                                const prob = tipoVista === 'INHERENTE' ? riesgo.probabilidad_inherente : riesgo.probabilidad_residual;
                                const impacto = tipoVista === 'INHERENTE' ? riesgo.impacto_inherente : riesgo.impacto_residual;
                                const severidad = tipoVista === 'INHERENTE' ? riesgo.severidad_inherente : riesgo.severidad_residual;

                                return (
                                  <tr key={riesgo.id}>
                                    <td><strong>{riesgo.codigo}</strong></td>
                                    <td>{riesgo.descripcion}</td>
                                    <td className="text-center">{prob}</td>
                                    <td className="text-center">{impacto}</td>
                                    <td className="text-center"><strong>{severidad}</strong></td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default MatrizCalor;