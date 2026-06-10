import React, { useState, useEffect } from 'react';
import { obtenerPacientesActivos } from '../api/pacientesApi';
import { obtenerEvolucionesPorPaciente } from '../api/evolucionesApi';
import Swal from 'sweetalert2';
import { Search, PlusCircle, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const HistorialPage = () => {
    const navigate = useNavigate();
    const [pacientes, setPacientes] = useState([]);
    const [pacienteId, setPacienteId] = useState('');
    const [evoluciones, setEvoluciones] = useState([]);
    const [cargando, setCargando] = useState(false);

    useEffect(() => {
        obtenerPacientesActivos().then(setPacientes);
    }, []);

    const handleBuscar = async (id) => {
        if (!id) {
            setEvoluciones([]);
            setPacienteId('');
            return;
        }
        setPacienteId(id);
        try {
            setCargando(true);
            // El backend ahora ya traduce pacienteId -> HistoriaId internamente
            const data = await obtenerEvolucionesPorPaciente(id);
            setEvoluciones(Array.isArray(data) ? data : []);
        } catch (error) {
            setEvoluciones([]);
            // Si el error es "El paciente no tiene historia", lo mostramos
            Swal.fire('Atención', error.response?.data || 'No se encontraron registros.', 'info');
        } finally {
            setCargando(false);
        }
    };

    return (
        <div className="container mt-4">
            <div className="card shadow-sm mb-4 bg-light border-0">
                <div className="card-body d-flex align-items-center gap-3">
                    <div className="flex-grow-1">
                        <label className="fw-bold small mb-1">SELECCIONAR PACIENTE</label>
                        <select className="form-select form-select-lg" onChange={(e) => handleBuscar(e.target.value)}>
                            <option value="">-- Seleccione un nombre --</option>
                            {pacientes.map((p, index) => {
                                // 1. Detectar el ID (probamos todas las combinaciones)
                                const idVal = p.id || p.Id || p.idPaciente || p.IdPaciente || index;

                                // 2. Detectar el Nombre (probamos todas las combinaciones posibles)
                                // Buscamos: NombreCompleto, nombreCompleto, o la suma de Nombres + Apellidos
                                const nombreMostrar = 
                                    p.nombreCompleto || 
                                    p.NombreCompleto || 
                                    (p.nombres && p.apellidos ? `${p.nombres} ${p.apellidos}` : null) ||
                                    (p.Nombres && p.Apellidos ? `${p.Nombres} ${p.Apellidos}` : null) ||
                                    p.nombre || 
                                    p.Nombre ||
                                    "Paciente sin nombre";
                                return (
                                    <option key={`pac-${idVal}`} value={idVal}>
                                        {nombreMostrar}
                                    </option>
                                );
                            })}
                        </select>
                    </div>
                    {pacienteId && (
                        <button 
                            className="btn btn-success btn-lg mt-4" 
                            onClick={() => navigate(`/historial/nueva/${pacienteId}`)}
                        >
                            <PlusCircle className="me-1"/> Nueva Evolución
                        </button>
                    )}
                </div>
            </div>

            {cargando ? (
                <div className="text-center p-5"><div className="spinner-border text-primary"></div></div>
            ) : (
                <div className="row">
                    {evoluciones.length > 0 ? evoluciones.map((ev, i) => (
                        <div className="col-12 mb-3" key={i}>
                            <div className="card border-0 shadow-sm border-start border-primary border-5">
                                <div className="card-body">
                                    <div className="d-flex justify-content-between mb-2 text-muted small">
                                        <span className="fw-bold text-primary">EVOLUCIÓN MÉDICA</span>
                                        <span>{new Date(ev.fecha).toLocaleString()}</span>
                                    </div>
                                    <p className="mb-1"><strong>Diagnóstico:</strong> {ev.diagnostico}</p>
                                    <p className="mb-0"><strong>Tratamiento:</strong> {ev.tratamiento}</p>
                                    <hr className="my-2 opacity-25"/>
                                    <div className="small text-muted">Médico: {ev.nombreDoctor || `ID: ${ev.idDoctor}`}</div>
                                </div>
                            </div>
                        </div>
                    )) : (
                        <div className="text-center py-5 opacity-50">
                            <FileText size={48} className="mb-2"/>
                            <p>No hay historial para mostrar.</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default HistorialPage;