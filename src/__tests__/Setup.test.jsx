/* global describe, test, expect, jest, beforeEach */

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Setup from '../pages/Setup';
import * as api from '../api/installationService';

jest.mock('../api/installationService', () => ({
  fetchInstallationStatus: jest.fn(),
  runInstallation: jest.fn(),
}));

const renderSetup = () =>
  render(
    <MemoryRouter>
      <Setup />
    </MemoryRouter>
  );

describe('Setup page', () => {
  beforeEach(() => jest.clearAllMocks());

  test('renders the installation form', () => {
    renderSetup();

    expect(screen.getByRole('heading', { name: /créer le compte administrateur/i })).toBeInTheDocument();
    expect(screen.getByText(/aucune installation détectée/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/nom complet/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/adresse e-mail/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^mot de passe/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/confirmer le mot de passe/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /installer factoryflow/i })).toBeInTheDocument();
  });

  test('shows validation errors and does not call the API when the form is invalid', async () => {
    renderSetup();

    fireEvent.click(screen.getByRole('button', { name: /installer factoryflow/i }));

    await waitFor(() => expect(screen.getByText(/le nom est requis/i)).toBeInTheDocument());
    expect(api.runInstallation).not.toHaveBeenCalled();
  });

  test('submits the admin account to the installation endpoint', async () => {
    api.runInstallation.mockResolvedValue({ data: { message: 'Installation réussie' } });
    renderSetup();

    fireEvent.change(screen.getByLabelText(/nom complet/i), { target: { value: 'Aya Nakkabi' } });
    fireEvent.change(screen.getByLabelText(/adresse e-mail/i), { target: { value: 'admin@factoryflow.ma' } });
    fireEvent.change(screen.getByLabelText(/^mot de passe/i), { target: { value: 'motdepasse123' } });
    fireEvent.change(screen.getByLabelText(/confirmer le mot de passe/i), { target: { value: 'motdepasse123' } });
    fireEvent.click(screen.getByRole('button', { name: /installer factoryflow/i }));

    await waitFor(() =>
      expect(api.runInstallation).toHaveBeenCalledWith({
        name: 'Aya Nakkabi',
        email: 'admin@factoryflow.ma',
        password: 'motdepasse123',
      })
    );
  });
});
