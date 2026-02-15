/**
 * Gestor simple de sesión con renovación automática
 */

import { tokenStorage } from '../utils/tokenStorage';
import { authService } from './authService';

const REFRESH_THRESHOLD = 120; // Renovar cuando queden 2 minutos
const INACTIVITY_TIMEOUT = 1800000; // 30 minutos

class SessionManager {
  constructor() {
    this.refreshTimer = null;
    this.inactivityTimer = null;
    this.onSessionExpired = null;
  }

  start(onSessionExpiredCallback) {
    this.onSessionExpired = onSessionExpiredCallback;
    this.scheduleTokenRefresh();
    this.startInactivityMonitor();
  }

  stop() {
    if (this.refreshTimer) clearTimeout(this.refreshTimer);
    if (this.inactivityTimer) clearTimeout(this.inactivityTimer);
    
    const events = ['mousedown', 'keydown', 'scroll', 'touchstart'];
    events.forEach(event => document.removeEventListener(event, this.resetInactivity));
  }

  scheduleTokenRefresh() {
    if (this.refreshTimer) clearTimeout(this.refreshTimer);

    const timeRemaining = tokenStorage.getTokenTimeRemaining();
    if (timeRemaining <= 0) {
      this.handleSessionExpired();
      return;
    }

    const timeUntilRefresh = Math.max(0, (timeRemaining - REFRESH_THRESHOLD) * 1000);
    this.refreshTimer = setTimeout(() => this.refreshToken(), timeUntilRefresh);
  }

  async refreshToken() {
    try {
      const refreshToken = tokenStorage.getRefreshToken();
      if (!refreshToken) throw new Error('No refresh token');

      const response = await authService.refreshToken(refreshToken);
      
      tokenStorage.setToken(response.token, response.expiresIn || 900);
      if (response.refreshToken) {
        tokenStorage.setRefreshToken(response.refreshToken);
      }

      this.scheduleTokenRefresh();
    } catch (error) {
      console.error('Error al renovar token:', error);
      this.handleSessionExpired();
    }
  }

  handleSessionExpired() {
    this.stop();
    tokenStorage.clearToken();
    if (this.onSessionExpired) this.onSessionExpired();
  }

  startInactivityMonitor() {
    this.resetInactivity();
    const events = ['mousedown', 'keydown', 'scroll', 'touchstart'];
    events.forEach(event => document.addEventListener(event, this.resetInactivity));
  }

  resetInactivity = () => {
    if (this.inactivityTimer) clearTimeout(this.inactivityTimer);
    this.inactivityTimer = setTimeout(() => this.handleSessionExpired(), INACTIVITY_TIMEOUT);
  }
}

export const sessionManager = new SessionManager();
