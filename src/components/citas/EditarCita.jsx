import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { obtenerCitas, actualizarCita } from '../../api/citasApi';
import { obtenerDoctores } from '../../api/doctoresApi';
import Swal from 'sweetalert2';
import { Save, XCircle } from 'lucide-react';

const EditarCita = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [doctores, setDoctores] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);

    const [formData, setFormData] = useState({
        id: id,
        idPaciente: 0,
        idDoctor: 0,
        fechaHora: '',
        motivo: '',
        estado: 'Pendiente',
        activo: true
    });

    useEffect(() => {
        const cargarDatos = async () => {
            try {
                const [docData, citasData] = await Promise.all([
                    obtenerDoctores(),
                    obtenerCitas()
                ]);
                setDoctores(docData);

                const citaAEditar = citasData.find(c => c.id === parseInt(id));
                
                if (citaAEditar) {
                    // Formateo de fecha para el input HTML (YYYY-MM-DDTHH:mm)
                    const fecha = new Date(citaAEditar.fechaHora);
                    const fechaLocal = new Date(fecha.getTime() - (fecha.getTimezoneOffset() * 60000))
                                       .toISOString().slice(0, 16);
                    
                    setFormData({
                        id: citaAEditar.id,
                        idPaciente: citaAEditar.idPaciente,
                        idDoctor: citaAEditar.idDoctor,
                        fechaHora: fechaLocal,
                        motivo: citaAEditar.motivo,
                        estado: citaAEditar.estado,
                        activo: citaAEditar.activo
                    });
                }
            } catch (error) {
                Swal.fire('Error', 'No se pudo cargar la información', 'error');
            } finally {
                setCargando(false);
            }
        };
        cargarDatos();
    }, [id]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData({
            ...formData,
            [name]: name === 'idDoctor' ? Number(value) : value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const fechaCita = new Date(formData.fechaHora);
        const fechaMinimaPermitida = new Date();
        fechaMinimaPermitida.setSeconds(0, 0);

        if (!formData.fechaHora || Number.isNaN(fechaCita.getTime())) {
            return Swal.fire('Validación', 'Debe ingresar una fecha y hora válida', 'warning');
        }
        if (fechaCita < fechaMinimaPermitida) {
            return Swal.fire('Validación', 'La fecha de la cita no puede ser una fecha pasada', 'warning');
        }
        if (formData.motivo.trim().length < 5) {
            return Swal.fire('Validación', 'El motivo debe tener al menos 5 caracteres', 'warning');
        }

        setGuardando(true);

        try {
            await actualizarCita(id, formData);
            await Swal.fire('¡Listo!', 'Cita actualizada con éxito', 'success');
            navigate('/citas');
        } catch (error) {
            Swal.fire('Error', 'No se pudieron guardar los cambios', 'error');
        } finally {
            setGuardando(false);
        }
    };

    if (cargando) return <div className="text-center mt-5"><div className="spinner-border text-primary"></div></div>;

    return (
        <div className="card shadow-lg border-0">
            <div className="card-header bg-warning text-dark">
                <h5 className="mb-0">Editar Cita Médica #{id}</h5>
            </div>
            <div className="card-body">
                <form onSubmit={handleSubmit}>
                    <div className="row">
                        <div className="col-md-6 mb-3">
                            <label className="form-label fw-bold">Doctor Asignado</label>
                            <select className="form-select" name="idDoctor" value={formData.idDoctor} onChange={handleChange} required>
                                {doctores.map(d => (
                                    <option key={d.idDoctor} value={d.idDoctor}>Dr. {d.nombreCompleto}</option>
                                ))}
                            </select>
                        </div>
                        <div className="col-md-6 mb-3">
                            <label className="form-label fw-bold">Estado de la Cita</label>
                            <select className="form-select" name="estado" value={formData.estado} onChange={handleChange}>
                                <option value="Pendiente">Programada</option>
                                <option value="Confirmada">Confirmada</option>
                                <option value="Completada">Atendida</option>
                                <option value="Cancelada">Cancelada</option>
                            </select>
                        </div>
                        <div className="col-md-6 mb-3">
                            <label className="form-label fw-bold">Fecha y Hora</label>
                            <input type="datetime-local" name="fechaHora" value={formData.fechaHora} className="form-control" onChange={handleChange} required />
                        </div>
                        <div className="col-md-12 mb-3">
                            <label className="form-label fw-bold">Motivo</label>
                            <textarea name="motivo" value={formData.motivo} className="form-control" rows="3" onChange={handleChange} required></textarea>
                        </div>
                    </div>
                    <div className="text-end mt-3">
                        <button type="button" className="btn btn-secondary me-2" onClick={() => navigate('/citas')}>
                            <XCircle size={18} className="me-1"/> Cancelar
                        </button>
                        <button type="submit" className="btn btn-primary" disabled={guardando}>
                            {guardando ? (
                                <>
                                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                    Guardando...
                                </>
                            ) : (
                                <>
                                    <Save size={18} className="me-1"/> Guardar Cambios
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditarCita;