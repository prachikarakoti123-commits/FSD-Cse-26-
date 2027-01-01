import api from './api';

export const getBudget = async ({ month, year } = {}) => {
  const { data } = await api.get('/budget', { params: { month, year } });
  return data;
};

export const setBudget = async (payload) => {
  const { data } = await api.post('/budget', payload);
  return data;
};

export const getBudgetHistory = async () => {
  const { data } = await api.get('/budget/history');
  return data;
};
