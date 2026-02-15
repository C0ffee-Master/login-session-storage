import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema } from './schemas/loginSchema';
import { Input } from './components/Input';
import { useAuth } from './hooks/useAuth';
import { useState } from 'react';

function App() {
  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm({
    resolver: zodResolver(loginSchema),
    mode: "onChange",
  });

  const { login, logout, isAuthenticated, isLoading, error: authError } = useAuth();
  const [successMessage, setSuccessMessage] = useState('');

  if (isAuthenticated) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-[#f8fafc] p-4">
        <div className="w-full max-w-105 bg-white rounded-3xl shadow-xl border border-gray-100 p-10">
          <header className="text-center mb-10">
            <h1 className="text-2xl font-bold text-gray-900">¡Bienvenido!</h1>
            <p className="text-gray-500 text-sm mt-1">Sesión activa</p>
          </header>

          <button
            onClick={logout}
            className="w-full py-4 rounded-xl font-bold text-white bg-red-500 hover:bg-red-600 transition-all duration-200 shadow-lg"
          >
            Cerrar Sesión
          </button>

          <footer className="text-center mt-8 text-sm text-gray-400">
            Sesión con renovación automática
          </footer>
        </div>
      </div>
    );
  }

  const onSubmit = async (data) => {
    setSuccessMessage('');
    const result = await login({ email: data.email, password: data.password });
    if (result.success) setSuccessMessage('¡Inicio de sesión exitoso!');
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#f8fafc] p-4">
      <div className="w-full max-w-105 bg-white rounded-3xl shadow-xl border border-gray-100 p-10">
        
        <header className="text-center mb-10">
          <h1 className="text-2xl font-bold text-gray-900">Acceso Seguro</h1>
          <p className="text-gray-500 text-sm mt-1">Ingresa tus datos validados</p>
        </header>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Mensajes de error y éxito */}
          {authError && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
              <span className="text-lg">⚠️</span>
              <span>{authError}</span>
            </div>
          )}
          
          {successMessage && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
              <span className="text-lg">✓</span>
              <span>{successMessage}</span>
            </div>
          )}

          <Input 
            label="Email Institucional"
            placeholder="usuario@empresa.com"
            error={errors.email}
            {...register("email")}
          />
          
          <div className="relative">
            <Input 
              label="Contraseña"
              type="password"
              placeholder="Min. 8 caracteres"
              error={errors.password}
              {...register("password")}
            />
            <button type="button" className="absolute right-0 top-0 text-[12px] font-bold text-[#0284c7] hover:underline">
              Recuperar acceso
            </button>
          </div>

          <button
            type="submit"
            disabled={!isValid || isLoading}
            className={`
              w-full py-4 rounded-xl font-bold text-white transition-all duration-200
              ${!isValid || isLoading 
                ? 'bg-gray-300 cursor-not-allowed shadow-none' 
                : 'bg-[#0284c7] hover:bg-[#0369a1] shadow-lg shadow-blue-500/20 active:scale-[0.98]'}
            `}
          >
            {isLoading ? "Verificando..." : "Iniciar Sesión"}
          </button>
        </form>

        <footer className="text-center mt-8 text-sm text-gray-400">
          Protección con renovación automática de sesión
        </footer>
      </div>
    </div>
  );
}

export default App;