/**
 * Servicio de autenticación con manejo de reintentos, timeouts y renovación automática
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';
const API_TIMEOUT = parseInt(import.meta.env.VITE_API_TIMEOUT) || 5000;
const MAX_RETRIES = parseInt(import.meta.env.VITE_API_MAX_RETRIES) || 3;
const REFRESH_THRESHOLD = parseInt(import.meta.env.VITE_REFRESH_THRESHOLD) || 120; // 2 minutos

class AuthService {
  constructor() {
    this.isRefreshing = false;
    this.refreshSubscribers = [];
  }
  /**
   * Realiza una petición con timeout
   */
  async fetchWithTimeout(url, options, timeout = API_TIMEOUT) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      return response;
    } catch (error) {
      clearTimeout(timeoutId);
      if (error.name === 'AbortError') {
        throw new Error('La solicitud ha excedido el tiempo de espera');
      }
      throw error;
    }
  }

  /**
   * Realiza login con reintentos automáticos
   */
  async login(credentials, retryCount = 0) {
    try {
      const response = await this.fetchWithTimeout(
        `${API_BASE_URL}/api/auth/login`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(credentials),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        // Errores del servidor
        if (response.status === 401) {
          throw new Error('Credenciales inválidas');
        }
        if (response.status === 429) {
          throw new Error('Demasiados intentos. Intenta más tarde');
        }
        throw new Error(data.message || 'Error en el servidor');
      }

      return data;
    } catch (error) {
      // Reintentar en caso de errores de red
      if (retryCount < MAX_RETRIES && this.shouldRetry(error)) {
        await this.delay(this.getRetryDelay(retryCount));
        return this.login(credentials, retryCount + 1);
      }
      throw error;
    }
  }

  /**
   * Determina si se debe reintentar la petición
   */
  shouldRetry(error) {
    return (
      error.message.includes('tiempo de espera') ||
      error.message.includes('Failed to fetch') ||
      error.message.includes('NetworkError')
    );
  }

  /**
   * Calcula el delay para el reintento (exponential backoff)
   */
  getRetryDelay(retryCount) {
    return Math.min(1000 * Math.pow(2, retryCount), 5000);
  }

  /**
   * Utilidad para delay
   */
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Renueva el token de acceso usando el refresh token
   */
  async refreshToken(refreshToken) {
    try {
      const response = await this.fetchWithTimeout(
        `${API_BASE_URL}/api/auth/refresh`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ refreshToken }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Error al renovar token');
      }

      return data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Cierra sesión en el servidor
   */
  async logout(refreshToken) {
    try {
      await this.fetchWithTimeout(
        `${API_BASE_URL}/api/auth/logout`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ refreshToken }),
        }
      );
      return true;
    } catch (error) {
      console.error('Error al cerrar sesión en el servidor:', error);
      return false;
    }
  }

  /**
   * Agrega un suscriptor para esperar la renovación del token
   */
  subscribeTokenRefresh(callback) {
    this.refreshSubscribers.push(callback);
  }

  /**
   * Notifica a todos los suscriptores que el token fue renovado
   */
  onTokenRefreshed(token) {
    this.refreshSubscribers.forEach(callback => callback(token));
    this.refreshSubscribers = [];
  }
}

export const authService = new AuthService();
