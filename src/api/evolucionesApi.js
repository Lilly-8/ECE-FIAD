import api from './config';

export const obtenerEvolucionesPorPaciente = async (idHistoria) => {
    // Le pasaremos el ID de la HISTORIA, aunque la ruta diga paciente
    const response = await api.get(`/evoluciones/historial/paciente/${idHistoria}`);
    return response.data;
};

export const crearEvolucion = async (evolucion) => {
    const response = await api.post('/evoluciones', evolucion);
    return response.data;
};