import api from './config';

export const obtenerCitas = async () => {
    const response = await api.get('/Citas');
    return response.data;
};

export const crearCita = async (cita) => {
    const response = await api.post('/Citas', cita);
    return response.data;
};

export const actualizarCita = async (id, cita) => {
    const response = await api.put(`/Citas/${id}`, cita);
    return response.data;
};

export const cancelarCita = async (id) => {
    const response = await api.delete(`/Citas/${id}`);
    return response.data;
};