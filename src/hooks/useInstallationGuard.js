import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchInstallationStatus } from '../api/installationService';

export const useInstallationGuard = () => {
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const isSetupPage = typeof window !== 'undefined' && window.location.pathname === '/setup';

  useEffect(() => {
    let isActive = true;

    if (isSetupPage) {
      return () => {
        isActive = false;
      };
    }

    const checkInstallationStatus = async () => {
      try {
        const { data } = await fetchInstallationStatus();
        navigate(data.isInstalled ? '/login' : '/setup', { replace: true });
      } catch (error) {
        console.error('Installation status check failed', error);
      } finally {
        if (isActive) setIsLoading(false);
      }
    };

    checkInstallationStatus();
    return () => {
      isActive = false;
    };
  }, [isSetupPage, navigate]);

  return isSetupPage ? false : isLoading;
};
