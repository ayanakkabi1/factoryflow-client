// src/__tests__/useInstallationGuard.test.js
/* global jest, describe, test, beforeEach, expect */
/**
 * Tests for the hook that decides whether to show the Setup wizard or the normal app.
 * We mock the API call (`fetchInstallationStatus`) and the router navigation (`useNavigate`).
 */

import { renderHook, waitFor } from '@testing-library/react';
import { useInstallationGuard } from '../hooks/useInstallationGuard';
import * as api from '../api/installationService';
import { useNavigate } from 'react-router-dom';

jest.mock('../api/installationService', () => ({
  fetchInstallationStatus: jest.fn(),
  runInstallation: jest.fn(),
}));
jest.mock('react-router-dom', () => ({
  useNavigate: jest.fn(),
}));

describe('useInstallationGuard', () => {
  const mockNavigate = jest.fn();

  beforeEach(() => {
    useNavigate.mockReturnValue(mockNavigate);
    jest.clearAllMocks();
  });

  test('redirects to /setup when not installed', async () => {
    api.fetchInstallationStatus.mockResolvedValue({ data: { isInstalled: false } });

    const { result } = renderHook(() => useInstallationGuard());

    // initially loading
    expect(result.current).toBe(true);
    await waitFor(() => expect(result.current).toBe(false));
    expect(result.current).toBe(false);
    expect(mockNavigate).toHaveBeenCalledWith('/setup', { replace: true });
  });

  test('redirects to /login when already installed', async () => {
    api.fetchInstallationStatus.mockResolvedValue({ data: { isInstalled: true } });

    const { result } = renderHook(() => useInstallationGuard());
    await waitFor(() => expect(result.current).toBe(false));

    expect(result.current).toBe(false);
    expect(mockNavigate).toHaveBeenCalledWith('/login', { replace: true });
  });

  test('handles API error without navigation', async () => {
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    api.fetchInstallationStatus.mockRejectedValue(new Error('Network error'));

    const { result } = renderHook(() => useInstallationGuard());
    await waitFor(() => expect(result.current).toBe(false));

    expect(result.current).toBe(false);
    expect(mockNavigate).not.toHaveBeenCalled();
    expect(consoleErrorSpy).toHaveBeenCalledWith('Installation status check failed', expect.any(Error));

    consoleErrorSpy.mockRestore();
  });
});
