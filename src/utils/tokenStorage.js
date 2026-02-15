/**
 * Gestión segura de tokens de autenticación
 * Utiliza localStorage con encriptación básica y validación
 */

const TOKEN_KEY = 'auth_token';
const TOKEN_EXPIRY_KEY = 'auth_token_expiry';
const REFRESH_TOKEN_KEY = 'refresh_token';

// Simple ofuscación (en producción considera usar crypto-js o similar)
const encode = (str) => btoa(encodeURIComponent(str));
const decode = (str) => {
  try {
    return decodeURIComponent(atob(str));
  } catch {
    return null;
  }
};

export const tokenStorage = {
  /**
   * Guarda el token de acceso
   */
  setToken(token, expiresIn = 3600) {
    try {
      const encodedToken = encode(token);
      const expiryTime = Date.now() + expiresIn * 1000;
      
      localStorage.setItem(TOKEN_KEY, encodedToken);
      localStorage.setItem(TOKEN_EXPIRY_KEY, expiryTime.toString());
      return true;
    } catch (error) {
      console.error('Error al guardar token:', error);
      return false;
    }
  },

  /**
   * Obtiene el token de acceso si es válido
   */
  getToken() {
    try {
      const encodedToken = localStorage.getItem(TOKEN_KEY);
      const expiry = localStorage.getItem(TOKEN_EXPIRY_KEY);

      if (!encodedToken || !expiry) {
        return null;
      }

      // Verificar si el token ha expirado
      if (Date.now() > parseInt(expiry)) {
        this.clearToken();
        return null;
      }

      return decode(encodedToken);
    } catch (error) {
      console.error('Error al obtener token:', error);
      return null;
    }
  },

  /**
   * Guarda el refresh token
   */
  setRefreshToken(refreshToken) {
    try {
      const encodedToken = encode(refreshToken);
      localStorage.setItem(REFRESH_TOKEN_KEY, encodedToken);
      return true;
    } catch (error) {
      console.error('Error al guardar refresh token:', error);
      return false;
    }
  },

  /**
   * Obtiene el refresh token
   */
  getRefreshToken() {
    try {
      const encodedToken = localStorage.getItem(REFRESH_TOKEN_KEY);
      return encodedToken ? decode(encodedToken) : null;
    } catch (error) {
      console.error('Error al obtener refresh token:', error);
      return null;
    }
  },

  /**
   * Limpia todos los tokens
   */
  clearToken() {
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(TOKEN_EXPIRY_KEY);
      localStorage.removeItem(REFRESH_TOKEN_KEY);
      return true;
    } catch (error) {
      console.error('Error al limpiar tokens:', error);
      return false;
    }
  },

  /**
   * Verifica si hay un token válido
   */
  hasValidToken() {
    return this.getToken() !== null;
  },

  /**
   * Obtiene el tiempo restante del token en segundos
   */
  getTokenTimeRemaining() {
    try {
      const expiry = localStorage.getItem(TOKEN_EXPIRY_KEY);
      if (!expiry) return 0;
      
      const remaining = parseInt(expiry) - Date.now();
      return Math.max(0, Math.floor(remaining / 1000));
    } catch {
      return 0;
    }
  }
};
