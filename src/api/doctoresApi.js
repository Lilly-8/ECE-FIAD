import api from './config';

export const obtenerDoctores = async () => {
    try {
        const response = await api.get('/Doctores/activos');
        return response.data;
    } catch (error) {
        if (error.response?.status === 404) {
            const fallback = await api.get('/Doctores');
            return fallback.data;
        }

        console.error('Error al obtener doctores:', error);
        throw error;
    }
};