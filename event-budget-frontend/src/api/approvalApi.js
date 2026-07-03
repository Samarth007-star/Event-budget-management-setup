import api from './axios';
  export const getPendingApprovals = () => api.get('/approvals/pending');
  export const getAllApprovals = () => api.get('/approvals');
  export const approve = (expenseId, comments) =>
    api.post(`/approvals/${expenseId}/approve`, { comments });
  export const reject = (expenseId, comments) =>
    api.post(`/approvals/${expenseId}/reject`, { comments });
  