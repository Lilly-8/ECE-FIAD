import React, { useEffect, useState } from 'react';
import { obtenerCitas, cancelarCita } from '../api/citasApi';
import Swal from 'sweetalert2';
import { Calendar, User, Trash2, Edit } from 'lucide-react'; 
import { useNavigate } from 'react-router-dom';

const CitasPage = () => {
    const navigate = useNavigate();
    const [citas, setCitas] = useState([]);
    const [cargando, setCargando] = useState(true); // C6: Indicador de carga
    const [citasCancelando, setCitasCancelando] = useState(null);
    const [filtros, setFiltros] = useState({
        fecha: '',
        paciente: '',
        estado: ''
    });

    useEffect(() => {
        cargarCitas();
    }, []);

    const cargarCitas = async () => {
        try {
            setCargando(true);
            const data = await obtenerCitas();
            setCitas(data);
        } catch (error) {
            Swal.fire('Error', 'No se pudo conectar con el servidor', 'error');
        } finally {
            setCargando(false);
        }
    };

    const handleCancelar = async (id) => {
        const result = await Swal.fire({
            title: '¿Estás seguro?',
            text: "La cita se marcará como cancelada",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Sí, cancelar'
        });

        if (result.isConfirmed) {
            setCitasCancelando(id);
            try {
                await cancelarCita(id);
                Swal.fire('Cancelada', 'La cita ha sido cancelada', 'success');
                cargarCitas(); // Recargar la lista
            } catch (error) {
                Swal.fire('Error', 'No se pudo cancelar la cita', 'error');
            } finally {
                setCitasCancelando(null);
            }
        }
    };

    const handleFiltroChange = (e) => {
        const { name, value } = e.target;

        setFiltros(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const formatearFechaLocal = (fecha) => {
        const ajustar = (valor) => String(valor).padStart(2, '0');

        return `${fecha.getFullYear()}-${ajustar(fecha.getMonth() + 1)}-${ajustar(fecha.getDate())}`;
    };

    const citasFiltradas = citas.filter((cita) => {
        const fechaCita = formatearFechaLocal(new Date(cita.fechaHora));
        const coincideFecha = !filtros.fecha || fechaCita === filtros.fecha;
        const coincidePaciente = !filtros.paciente || cita.nombrePaciente.toLowerCase().includes(filtros.paciente.toLowerCase());
        const coincideEstado = filtros.estado === '' || String(cita.estado) === filtros.estado;

        return coincideFecha && coincidePaciente && coincideEstado;
    });

    if (cargando) {
        return (
            <div className="text-center mt-5">
                <div className="spinner-border text-primary" role="status"></div>
                <p>Cargando información médica...</p>
            </div>
        );
    }

    return (
        <div className="card shadow-lg">
            <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
                <h4 className="mb-0"><Calendar className="me-2" /> Listado de Citas</h4>
                <button className="btn btn-light btn-sm" onClick={() => navigate('/citas/nueva')}>
                    Nueva Cita
                </button>
            </div>
            <div className="card-body">
                <div className="row g-3 mb-4">
                    <div className="col-md-4">
                        <label className="form-label fw-bold">Filtrar por fecha</label>
                        <input
                            type="date"
                            className="form-control"
                            name="fecha"
                            value={filtros.fecha}
                            onChange={handleFiltroChange}
                        />
                    </div>
                    <div className="col-md-4">
                        <label className="form-label fw-bold">Filtrar por paciente</label>
                        <input
                            type="text"
                            className="form-control"
                            name="paciente"
                            value={filtros.paciente}
                            onChange={handleFiltroChange}
                            placeholder="Nombre del paciente"
                        />
                    </div>
                    <div className="col-md-4">
                        <label className="form-label fw-bold">Filtrar por estado</label>
                        <select
                            className="form-select"
                            name="estado"
                            value={filtros.estado}
                            onChange={handleFiltroChange}
                        >
                            <option value="">Todos</option>
                            <option value="Pendiente">Programada</option>
                            <option value="Confirmada">Confirmada</option>
                            <option value="Completada">Atendida</option>
                            <option value="Cancelada">Cancelada</option>
                        </select>
                    </div>
                </div>

                <table className="table table-hover">
                    <thead className="table-light">
                        <tr>
                            <th>Paciente</th>
                            <th>Doctor</th>
                            <th>Fecha y Hora</th>
                            <th>Estado</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {citasFiltradas.map((cita) => (
                            <tr key={cita.id}>
                                <td><User size={16} /> {cita.nombrePaciente}</td>
                                <td>Dr. {cita.nombreDoctor}</td>
                                <td>{new Date(cita.fechaHora).toLocaleString()}</td>
                                <td>
                                    <span className={`badge ${cita.estado === 'Cancelada' ? 'bg-danger' : cita.estado === 'Completada' ? 'bg-success' : 'bg-primary'}`}>
                                        {cita.estado === 'Pendiente' ? 'Programada' : cita.estado === 'Confirmada' ? 'Confirmada' : cita.estado === 'Completada' ? 'Atendida' : 'Cancelada'}
                                    </span>
                                </td>
                                <td>
                                    <button
                                        className="btn btn-outline-warning btn-sm me-2"
                                        onClick={() => navigate(`/citas/editar/${cita.id}`)}
                                        disabled={citasCancelando === cita.id}
                                    >
                                        {citasCancelando === cita.id ? (
                                            <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                                        ) : (
                                            <Edit size={14}/>
                                        )}
                                    </button>
                                    <button
                                        className="btn btn-outline-danger btn-sm"
                                        onClick={() => handleCancelar(cita.id)}
                                        disabled={citasCancelando === cita.id}
                                    >
                                        {citasCancelando === cita.id ? (
                                            <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                                        ) : (
                                            <Trash2 size={14}/>
                                        )}
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {citasFiltradas.length === 0 && (
                    <div className="alert alert-info mb-0">
                        No hay citas que coincidan con los filtros seleccionados.
                    </div>
                )}
            </div>
        </div>
    );
};

export default CitasPage;