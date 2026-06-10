import api from './config';

export const obtenerPacientesActivos = async () => {
    try {
        const response = await api.get('/Pacientes/activos');
        return response.data;
    } catch (error) {
        if (error.response?.status === 404) {
            const fallback = await api.get('/Pacientes');
            return fallback.data;
        }

        console.error('Error al obtener pacientes:', error);
        throw error;
    }
};