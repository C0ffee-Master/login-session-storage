# Estrategia de Gestión de Sesión

## Decisión: localStorage con Renovación Automática

### Por qué localStorage
- Control total desde el frontend
- Facilita renovación automática de tokens
- Compatible con SPAs
- Persistencia entre recargas

### Arquitectura de Tokens

**Sistema de doble token:**
- **Access Token:** 15 minutos - para autenticar peticiones
- **Refresh Token:** 7 días - para renovar el access token

### Política de Sesión

| Aspecto | Configuración |
|---------|---------------|
| Duración access token | 15 minutos (900 seg) |
| Duración refresh token | 7 días (604800 seg) |
| Renovación automática | 2 minutos antes de expirar |
| Logout por inactividad | 30 minutos sin actividad |

## Seguridad Implementada

1. **Ofuscación de tokens:** Base64 + URI encoding
2. **Validación continua:** Verificación de expiración antes de usar
3. **Renovación proactiva:** Se renueva antes de expirar (2 min)
4. **Control de inactividad:** Logout automático tras 30 min
5. **Limpieza automática:** Tokens expirados se eliminan

## Flujos Principales

### Login
```
Usuario → Credenciales → API → Guardar tokens → 
Iniciar sessionManager → Usuario autenticado
```

### Renovación Automática
```
Timer detecta: quedan < 2 min → 
Llamar /api/auth/refresh → 
Guardar nuevos tokens → 
Programar próxima renovación
```

### Logout por Inactividad
```
30 min sin actividad → 
Limpiar tokens → 
Redirigir a login
```

## Endpoints Backend Requeridos

### POST /api/auth/login
```json
Request: { "email": "user@mail.com", "password": "pass" }
Response: {
  "token": "jwt_access_token",
  "refreshToken": "jwt_refresh_token",
  "expiresIn": 900
}
```

### POST /api/auth/refresh
```json
Request: { "refreshToken": "jwt_refresh_token" }
Response: {
  "token": "new_jwt_access_token",
  "refreshToken": "new_jwt_refresh_token",
  "expiresIn": 900
}
```

### POST /api/auth/logout
```json
Request: { "refreshToken": "jwt_refresh_token" }
Response: { "message": "Sesión cerrada" }
```

## Configuración

Variables en `.env`:
```env
VITE_API_BASE_URL=http://localhost:3000
VITE_API_TIMEOUT=5000
VITE_API_MAX_RETRIES=3
```

## Componentes del Sistema

```
useAuth (Hook)
    ↓
sessionManager (Renovación + Inactividad)
    ↓
authService (API calls)
    ↓
tokenStorage (Almacenamiento seguro)
```

## Casos de Prueba Básicos

1. **Login exitoso:** Guarda tokens y mantiene sesión
2. **Renovación automática:** Token se renueva antes de expirar
3. **Logout manual:** Limpia tokens y cierra sesión
4. **Inactividad:** Cierra sesión tras 30 min sin actividad
5. **Token expirado:** Redirige a login si falla renovación
6. **Persistencia:** Sesión se mantiene al recargar página

## Uso

```javascript
import { useAuth } from './hooks/useAuth';

function MyComponent() {
  const { login, logout, isAuthenticated, isLoading, error } = useAuth();

  const handleLogin = async () => {
    const result = await login({ email, password });
    if (result.success) {
      // Usuario autenticado
    }
  };

  return isAuthenticated ? <Dashboard /> : <LoginForm />;
}
```

## Notas para el Equipo

- **Backend:** Implementar los 3 endpoints con JWT
- **QA:** Probar renovación automática y logout por inactividad
- **Frontend:** El sistema funciona automáticamente una vez autenticado

---

**Versión:** 1.0  
**Fecha:** 2026-02-14
