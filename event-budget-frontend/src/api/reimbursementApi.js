import api from './axios';
  export const getReimbursements = () => api.get('/reimbursements');
  export const createReimbursement = (data) => api.post('/reimbursements', data);
  export const updateReimbursementStatus = (id, status) =>
    api.put(`/reimbursements/${id}/status`, { status });
  