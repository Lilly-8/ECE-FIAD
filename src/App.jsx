import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import CitasPage from './pages/CitasPage';
import HistorialPage from './pages/HistorialPage';
import FormularioCita from './components/citas/FormularioCita';
import EditarCita from './components/citas/EditarCita';
import NuevaEvolucion from './components/historial/NuevaEvolucion';
import { Home, Calendar, ClipboardList } from 'lucide-react';

function App() {
  return (
    <Router>
      <nav className="navbar navbar-expand-lg navbar-dark bg-primary shadow-sm mb-4">
        <div className="container">
          <Link className="navbar-brand d-flex align-items-center" to="/">
            <Home className="me-2" /> <strong>SISTEMA CLÍNICO ECE</strong>
          </Link>
          <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav ms-auto">
              <li className="nav-item">
                <Link className="nav-link d-flex align-items-center" to="/citas">
                  <Calendar size={18} className="me-1"/> Citas
                </Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link d-flex align-items-center" to="/historial">
                  <ClipboardList size={18} className="me-1"/> Historial Clínico
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      <div className="container pb-5">
        <Routes>
          <Route path="/" element={
            <div className="text-center mt-5">
              <h1 className="display-4">Bienvenido al Panel de Gestión</h1>
              <p className="lead">Seleccione un módulo en el menú superior para comenzar.</p>
            </div>
          } />
          
          {/* Rutas de Citas */}
          <Route path="/citas" element={<CitasPage />} />
          <Route path="/citas/nueva" element={<FormularioCita />} />
          <Route path="/citas/editar/:id" element={<EditarCita />} />

          {/* Rutas de Historial / Evoluciones */}
          <Route path="/historial" element={<HistorialPage />} />
          <Route path="/historial/nueva/:pacienteId" element={<NuevaEvolucion />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;