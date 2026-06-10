import React, { useState, useEffect } from 'react';
import { obtenerPacientesActivos } from '../../api/pacientesApi';
import { obtenerDoctores } from '../../api/doctoresApi';
import { crearCita } from '../../api/citasApi';
import Swal from 'sweetalert2';
import { useNavigate } from 'react-router-dom';

const FormularioCita = () => {
    const navigate = useNavigate();
    const [pacientes, setPacientes] = useState([]);
    const [doctores, setDoctores] = useState([]);
    const [cargando, setCargando] = useState(false);
    
    // Estado del formulario (C1)
    const [formData, setFormData] = useState({
        idPaciente: 0,
        idDoctor: 0,
        fechaHora: '',
        motivo: '',
        estado: 'Pendiente'
    });

    // Cargar datos para los selects al iniciar
    useEffect(() => {
        const cargarDatos = async () => {
            try {
                const [pacData, docData] = await Promise.all([
                    obtenerPacientesActivos(),
                    obtenerDoctores()
                ]);
                setPacientes(pacData);
                setDoctores(docData);
            } catch (error) {
                Swal.fire('Error', 'No se pudieron cargar los catálogos', 'error');
            }
        };
        cargarDatos();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData({
            ...formData,
            [name]: ['idPaciente', 'idDoctor'].includes(name)
                ? Number(value)
                : value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const fechaCita = new Date(formData.fechaHora);
        const fechaMinimaPermitida = new Date();
        fechaMinimaPermitida.setSeconds(0, 0);

        // Validaciones manuales (Paso 5 del PDF)
        if (formData.idPaciente === 0 || formData.idDoctor === 0) {
            return Swal.fire('Atención', 'Debe seleccionar paciente y doctor', 'info');
        }
        if (!formData.fechaHora || Number.isNaN(fechaCita.getTime())) {
            return Swal.fire('Validación', 'Debe ingresar una fecha y hora válida', 'warning');
        }
        if (fechaCita < fechaMinimaPermitida) {
            return Swal.fire('Validación', 'La fecha de la cita no puede ser una fecha pasada', 'warning');
        }
        if (formData.motivo.trim().length < 5) {
            return Swal.fire('Validación', 'El motivo debe tener al menos 5 caracteres', 'warning');
        }

        setCargando(true);

        try {
            await crearCita(formData);
            await Swal.fire('¡Éxito!', 'Cita registrada correctamente', 'success');
            navigate('/citas'); // Regresar al listado
        } catch (error) {
            // Manejo de errores (C5: Citas duplicadas o errores de servidor)
            if (error.response?.status === 409) {
                Swal.fire('Error', 'Error: El paciente ya tiene una cita agendada en la misma fecha y hora.', 'error');
            } else {
                const mensajeError = error.response?.data || "No se pudo guardar la cita";
                Swal.fire('Error', mensajeError, 'error');
            }
        } finally {
            setCargando(false);
        }
    };

    const formatearFechaLocal = (fecha) => {
        const ajustar = (valor) => String(valor).padStart(2, '0');

        return `${fecha.getFullYear()}-${ajustar(fecha.getMonth() + 1)}-${ajustar(fecha.getDate())}T${ajustar(fecha.getHours())}:${ajustar(fecha.getMinutes())}`;
    };

    const minFechaHora = new Date();
    minFechaHora.setSeconds(0, 0);
    const minFechaHoraLocal = formatearFechaLocal(minFechaHora);

    return (
        <div className="card shadow border-0">
            <div className="card-header bg-success text-white">
                <h5 className="mb-0">Agendar Nueva Cita</h5>
            </div>
            <div className="card-body">
                <form onSubmit={handleSubmit}>
                    <div className="row">
                        {/* Select de Pacientes */}
                        <div className="col-md-6 mb-3">
                            <label className="form-label fw-bold">Paciente</label>
                            <select 
                                className="form-select" 
                                name="idPaciente" 
                                value={formData.idPaciente}
                                onChange={handleChange}
                                required
                            >
                                <option value="0">-- Seleccione Paciente --</option>
                                {pacientes.map(p => (
                                    <option key={p.id} value={p.id}>{p.nombreCompleto || `${p.nombres} ${p.apellidos}`}</option>
                                ))}
                            </select>
                        </div>

                        {/* Select de Doctores */}
                        <div className="col-md-6 mb-3">
                            <label className="form-label fw-bold">Doctor</label>
                            <select 
                                className="form-select" 
                                name="idDoctor" 
                                value={formData.idDoctor}
                                onChange={handleChange}
                                required
                            >
                                <option value="0">-- Seleccione Doctor --</option>
                                {doctores.map(d => (
                                    <option key={d.idDoctor} value={d.idDoctor}>Dr. {d.nombreCompleto}</option>
                                ))}
                            </select>
                        </div>

                        {/* Estado */}
                        <div className="col-md-6 mb-3">
                            <label className="form-label fw-bold">Estado de la cita</label>
                            <select
                                className="form-select"
                                name="estado"
                                value={formData.estado}
                                onChange={handleChange}
                                required
                            >
                                <option value="Pendiente">Programada</option>
                                <option value="Confirmada">Confirmada</option>
                                <option value="Completada">Atendida</option>
                                <option value="Cancelada">Cancelada</option>
                            </select>
                        </div>

                        {/* Fecha y Hora */}
                        <div className="col-md-6 mb-3">
                            <label className="form-label fw-bold">Fecha y Hora</label>
                            <input 
                                type="datetime-local" 
                                name="fechaHora" 
                                value={formData.fechaHora}
                                className="form-control" 
                                onChange={handleChange}
                                min={minFechaHoraLocal}
                                required 
                            />
                        </div>

                        {/* Motivo */}
                        <div className="col-md-12 mb-3">
                            <label className="form-label fw-bold">Motivo de la consulta</label>
                            <textarea 
                                name="motivo" 
                                value={formData.motivo}
                                className="form-control" 
                                rows="3" 
                                onChange={handleChange}
                                placeholder="Escriba el motivo (mínimo 5 caracteres)"
                                required
                            ></textarea>
                        </div>
                    </div>

                    <div className="text-end">
                        <button type="button" className="btn btn-secondary me-2" onClick={() => navigate('/citas')}>
                            Cancelar
                        </button>
                        <button type="submit" className="btn btn-primary" disabled={cargando}>
                            {cargando ? (
                                <>
                                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                    Guardando...
                                </>
                            ) : (
                                'Guardar Cita'
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default FormularioCita;