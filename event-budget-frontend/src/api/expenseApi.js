import api from './axios';
  export const getExpenses = () => api.get('/expenses');
  export const getExpense = (id) => api.get(`/expenses/${id}`);
  export const createExpense = (formData) => api.post('/expenses', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  export const getMyExpenses = () => api.get('/expenses/my');
  export const getExpensesByEvent = (eventId) => api.get(`/expenses/event/${eventId}`);
  