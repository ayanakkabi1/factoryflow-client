import { render, screen } from '@testing-library/react';
import { test, expect, jest } from '@jest/globals';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import ProtectedRoute from '../components/ProtectedRoute';

jest.mock('../api/http', () => ({
  __esModule: true,
  default: { get: jest.fn(), post: jest.fn() },
  getToken: jest.fn(() => null),
  setToken: jest.fn(),
}));

const renderWithUser = (user, path = '/dashboard') =>
  render(
    <AuthContext.Provider value={{ user, loading: false }}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route
            path="/dashboard"
            element={<ProtectedRoute role="admin"><h1>Dashboard</h1></ProtectedRoute>}
          />
          <Route path="/login" element={<h1>Connexion</h1>} />
          <Route path="/403" element={<h1>Accès refusé</h1>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );

test('redirige un utilisateur non authentifié vers la connexion', () => {
  renderWithUser(null);
  expect(screen.getByRole('heading', { name: 'Connexion' })).toBeInTheDocument();
});

test('affiche une page protégée pour le rôle autorisé', () => {
  renderWithUser({ id: '1', name: 'Aya', role: 'ADMIN' });
  expect(screen.getByRole('heading', { name: 'Dashboard' })).toBeInTheDocument();
});

test('redirige vers 403 pour un mauvais rôle', () => {
  renderWithUser({ id: '2', name: 'Youssef', role: 'OPERATOR' });
  expect(screen.getByRole('heading', { name: 'Accès refusé' })).toBeInTheDocument();
});
