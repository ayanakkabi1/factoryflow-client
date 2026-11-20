// src/__tests__/installationService.test.js
/**
 * Unit tests for the thin API wrapper that calls the backend.
 * We mock the Axios instance (`src/api/http.js`) so no real HTTP request is performed.
 */

import { afterEach, describe, expect, jest, test } from '@jest/globals';
import http from '../api/http';
import { fetchInstallationStatus, runInstallation } from '../api/installationService';

jest.mock('../api/http', () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
  },
  unwrap: (body) => (body && typeof body === 'object' && 'data' in body ? body.data : body),
}));

describe('installationService', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  test('fetchInstallationStatus → GET /installation/status and unwraps data', async () => {
    http.get.mockResolvedValueOnce({ data: { success: true, data: { isInstalled: false } } });

    const result = await fetchInstallationStatus();

    expect(http.get).toHaveBeenCalledWith('/installation/status');
    expect(result).toEqual({ data: { isInstalled: false } });
  });

  test('fetchInstallationStatus defaults to not installed', async () => {
    http.get.mockResolvedValueOnce({ data: { success: true, data: null } });

    const result = await fetchInstallationStatus();

    expect(result).toEqual({ data: { isInstalled: false } });
  });

  test('runInstallation → POST /installation/initialize with payload', async () => {
    const payload = {
      name: 'Aya',
      email: 'aya@example.com',
      password: 'Secret123',
    };
    const mockResponse = {
      data: {
        success: true,
        message: 'Installation réussie',
        admin: { id: '123', name: 'Aya', email: 'aya@example.com', role: 'ADMIN' },
      },
    };
    http.post.mockResolvedValueOnce(mockResponse);

    const result = await runInstallation(payload);

    expect(http.post).toHaveBeenCalledWith('/installation/initialize', payload);
    expect(result).toEqual(mockResponse.data);
  });

  test('runInstallation propagates backend errors', async () => {
    const payload = { name: '', email: '', password: '' };
    const error = new Error('Bad Request');
    error.response = { status: 400, data: { message: "L'application est déjà installée." } };
    http.post.mockRejectedValueOnce(error);

    await expect(runInstallation(payload)).rejects.toThrow('Bad Request');
    expect(http.post).toHaveBeenCalledWith('/installation/initialize', payload);
  });
});
