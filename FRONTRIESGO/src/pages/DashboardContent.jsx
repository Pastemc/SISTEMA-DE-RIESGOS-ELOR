import { Link } from 'react-router-dom';

const DashboardContent = () => {
  return (
    <>
      {/* Content Header */}
      <div className="content-header">
        <div className="container-fluid">
          <div className="row mb-2">
            <div className="col-sm-6">
              <h1 className="m-0">Dashboard</h1>
            </div>
            <div className="col-sm-6">
              <ol className="breadcrumb float-sm-right">
                <li className="breadcrumb-item"><Link to="/dashboard">Inicio</Link></li>
                <li className="breadcrumb-item active">Dashboard</li>
              </ol>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <section className="content">
        <div className="container-fluid">
          {/* Estadísticas */}
          <div className="row">
            <div className="col-lg-3 col-6">
              <div className="small-box bg-info">
                <div className="inner">
                  <h3>150</h3>
                  <p>Riesgos Totales</p>
                </div>
                <div className="icon">
                  <i className="fas fa-exclamation-triangle"></i>
                </div>
                <Link to="/riesgos" className="small-box-footer">
                  Ver más <i className="fas fa-arrow-circle-right"></i>
                </Link>
              </div>
            </div>

            <div className="col-lg-3 col-6">
              <div className="small-box bg-success">
                <div className="inner">
                  <h3>53</h3>
                  <p>Riesgos Bajos</p>
                </div>
                <div className="icon">
                  <i className="fas fa-check-circle"></i>
                </div>
                <a href="#" className="small-box-footer">
                  Ver más <i className="fas fa-arrow-circle-right"></i>
                </a>
              </div>
            </div>

            <div className="col-lg-3 col-6">
              <div className="small-box bg-warning">
                <div className="inner">
                  <h3>44</h3>
                  <p>Riesgos Medios</p>
                </div>
                <div className="icon">
                  <i className="fas fa-exclamation"></i>
                </div>
                <a href="#" className="small-box-footer">
                  Ver más <i className="fas fa-arrow-circle-right"></i>
                </a>
              </div>
            </div>

            <div className="col-lg-3 col-6">
              <div className="small-box bg-danger">
                <div className="inner">
                  <h3>53</h3>
                  <p>Riesgos Altos</p>
                </div>
                <div className="icon">
                  <i className="fas fa-fire"></i>
                </div>
                <a href="#" className="small-box-footer">
                  Ver más <i className="fas fa-arrow-circle-right"></i>
                </a>
              </div>
            </div>
          </div>

          {/* Fila con gráficos */}
          <div className="row">
            {/* Gráfico de riesgos por categoría */}
            <div className="col-lg-6">
              <div className="card">
                <div className="card-header border-0">
                  <h3 className="card-title">
                    <i className="fas fa-chart-pie mr-1"></i>
                    Riesgos por Categoría
                  </h3>
                </div>
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center border-bottom mb-3">
                    <p className="text-success text-xl">
                      <i className="ion ion-ios-refresh-empty"></i>
                    </p>
                    <p className="d-flex flex-column text-right">
                      <span className="font-weight-bold">
                        <i className="ion ion-android-arrow-up text-success"></i> 12%
                      </span>
                      <span className="text-muted">TASA DE RESOLUCIÓN</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Gráfico de tendencia */}
            <div className="col-lg-6">
              <div className="card">
                <div className="card-header border-0">
                  <h3 className="card-title">
                    <i className="fas fa-chart-line mr-1"></i>
                    Tendencia Mensual
                  </h3>
                </div>
                <div className="card-body">
                  <div className="d-flex">
                    <p className="d-flex flex-column">
                      <span className="text-bold text-lg">820</span>
                      <span>Riesgos este mes</span>
                    </p>
                    <p className="ml-auto d-flex flex-column text-right">
                      <span className="text-success">
                        <i className="fas fa-arrow-up"></i> 12.5%
                      </span>
                      <span className="text-muted">Desde el mes pasado</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Tabla de riesgos recientes */}
          <div className="row">
            <div className="col-12">
              <div className="card">
                <div className="card-header">
                  <h3 className="card-title">Riesgos Recientes</h3>
                  <div className="card-tools">
                    <div className="input-group input-group-sm" style={{ width: '150px' }}>
                      <input type="text" className="form-control float-right" placeholder="Buscar" />
                      <div className="input-group-append">
                        <button type="submit" className="btn btn-default">
                          <i className="fas fa-search"></i>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="card-body table-responsive p-0">
                  <table className="table table-hover text-nowrap">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Descripción</th>
                        <th>Nivel</th>
                        <th>Estado</th>
                        <th>Responsable</th>
                        <th>Fecha</th>
                        <th>Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>R-001</td>
                        <td>Riesgo operacional en área de producción</td>
                        <td><span className="badge badge-danger">Alto</span></td>
                        <td><span className="badge badge-warning">Pendiente</span></td>
                        <td>Juan Pérez</td>
                        <td>2026-05-15</td>
                        <td>
                          <button className="btn btn-sm btn-info">
                            <i className="fas fa-eye"></i>
                          </button>
                        </td>
                      </tr>
                      <tr>
                        <td>R-002</td>
                        <td>Riesgo financiero por volatilidad del mercado</td>
                        <td><span className="badge badge-warning">Medio</span></td>
                        <td><span className="badge badge-info">En revisión</span></td>
                        <td>María García</td>
                        <td>2026-05-14</td>
                        <td>
                          <button className="btn btn-sm btn-info">
                            <i className="fas fa-eye"></i>
                          </button>
                        </td>
                      </tr>
                      <tr>
                        <td>R-003</td>
                        <td>Riesgo de cumplimiento normativo</td>
                        <td><span className="badge badge-success">Bajo</span></td>
                        <td><span className="badge badge-success">Resuelto</span></td>
                        <td>Carlos López</td>
                        <td>2026-05-13</td>
                        <td>
                          <button className="btn btn-sm btn-info">
                            <i className="fas fa-eye"></i>
                          </button>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <div className="card-footer clearfix">
                  <Link to="/riesgos" className="btn btn-sm btn-info float-left">Ver todos los riesgos</Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default DashboardContent;