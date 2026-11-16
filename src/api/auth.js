import http, { unwrap, setToken, getToken } from './http.js';

export const login = async ({ email, password }) => {
  const { data } = await http.post('/auth/login', { email, password });
  const payload = data ?? {};
  if (payload.token) setToken(payload.token);
  return payload.user ?? null;
};

export const logout = () => setToken(null);

export const fetchMe = async () => {
  if (!getToken()) return null;
  try {
    const { data } = await http.get('/users/me');
    return unwrap(data);
  } catch {
    return null;
  }
};
