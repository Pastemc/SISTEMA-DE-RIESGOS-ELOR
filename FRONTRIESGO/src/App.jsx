import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Registro from './pages/Registro';
import AdminLTELayout from './components/AdminLTELayout';
import DashboardContent from './pages/DashboardContent';
import UsuariosContent from './pages/UsuariosContent';
import RiesgosContent from './pages/RiesgosContent';
import MatrizCalor from './pages/MatrizCalor';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Rutas públicas */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />

        {/* Rutas protegidas con AdminLTE Layout */}
        <Route element={<AdminLTELayout />}>
          <Route path="/dashboard" element={<DashboardContent />} />
          <Route path="/usuarios" element={<UsuariosContent />} />
          <Route path="/riesgos" element={<RiesgosContent />} />
          <Route path="/riesgos/matriz-calor" element={<MatrizCalor />} />
          {/* Aquí irán las demás rutas */}
          <Route path="/activos" element={<div className="content-header"><h1>Gestión de Activos (Próximamente)</h1></div>} />
          <Route path="/evaluaciones" element={<div className="content-header"><h1>Evaluaciones (Próximamente)</h1></div>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;