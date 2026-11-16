import http, { unwrap } from './http.js';

export const fetchInstallationStatus = async () => {
  const { data } = await http.get('/installation/status');
  return { data: unwrap(data) ?? { isInstalled: false } };
};

export const runInstallation = async (payload) => {
  const { data } = await http.post('/installation/initialize', payload);
  return data;
};
