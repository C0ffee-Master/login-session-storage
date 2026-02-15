import { useState, useEffect } from 'react';
import { authService } from '../services/authService';
import { tokenStorage } from '../utils/tokenStorage';
import { sessionManager } from '../services/sessionManager';

/**
 * Hook para manejar autenticación con gestión de sesión
 */
export const useAuth = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const hasValidToken = tokenStorage.hasValidToken();
    setIsAuthenticated(hasValidToken);

    if (hasValidToken) {
      sessionManager.start(() => handleSessionExpired());
    }

    return () => sessionManager.stop();
  }, []);

  const login = async (credentials) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await authService.login(credentials);
      
      tokenStorage.setToken(response.token, response.expiresIn || 900);
      if (response.refreshToken) {
        tokenStorage.setRefreshToken(response.refreshToken);
      }

      setIsAuthenticated(true);
      sessionManager.start(() => handleSessionExpired());

      return { success: true, data: response };
    } catch (err) {
      const errorMessage = err.message || 'Error al iniciar sesión';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      const refreshToken = tokenStorage.getRefreshToken();
      if (refreshToken) {
        await authService.logout(refreshToken);
      }
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    } finally {
      sessionManager.stop();
      tokenStorage.clearToken();
      setIsAuthenticated(false);
    }
  };

  const handleSessionExpired = () => {
    sessionManager.stop();
    tokenStorage.clearToken();
    setIsAuthenticated(false);
    setError('Tu sesión ha expirado');
  };

  return {
    login,
    logout,
    isAuthenticated,
    isLoading,
    error,
  };
};
