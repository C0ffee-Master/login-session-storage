# Login Session Storage

Sistema de autenticación con React y gestión automática de sesión.

## Características

- ✅ Validación de formularios con Zod
- ✅ Almacenamiento seguro de tokens (localStorage ofuscado)
- ✅ Renovación automática de tokens
- ✅ Logout por inactividad (30 minutos)
- ✅ Reintentos automáticos en peticiones

## Instalación

```bash
pnpm install
cp .env.example .env
pnpm dev
```

## Configuración

```env
VITE_API_BASE_URL=http://localhost:3000
VITE_API_TIMEOUT=5000
VITE_API_MAX_RETRIES=3
```

## Estructura

```
src/
├── components/       # Input, Button
├── hooks/           # useAuth
├── schemas/         # loginSchema (Zod)
├── services/        
│   ├── authService.js      # API calls
│   └── sessionManager.js   # Renovación + Inactividad
└── utils/
    └── tokenStorage.js     # Almacenamiento seguro
```

## Uso

```javascript
import { useAuth } from './hooks/useAuth';

function App() {
  const { login, logout, isAuthenticated } = useAuth();
  
  return isAuthenticated ? <Dashboard /> : <LoginForm />;
}
```

## Gestión de Sesión

- **Access Token:** 15 minutos
- **Refresh Token:** 7 días
- **Renovación:** Automática 2 minutos antes de expirar
- **Inactividad:** Logout tras 30 minutos

Ver [SESSION_STRATEGY.md](./SESSION_STRATEGY.md) para más detalles.

## API Backend Requerida

- `POST /api/auth/login` - Autenticar
- `POST /api/auth/refresh` - Renovar token
- `POST /api/auth/logout` - Cerrar sesión

---

**Versión:** 2.0.0
