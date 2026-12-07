import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  // Los mismos campos de tu modelo User (el rol lo asigna el servidor)
  const [formData, setFormData] = useState({ userName: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await register(formData);
      toast.success('¡Cuenta creada! Ahora inicia sesión.');
      navigate('/login');
    } catch (error) {
      console.error('Register error:', error);
      toast.error(
        error.response?.data?.error ||
        error.response?.data?.password || 
        error.response?.data?.message || 
        'Error al crear la cuenta');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center py-16 px-4">
      <div className="max-w-md w-full">
        <div className="text-center">
          <img src="/logo-moneda.jpg" alt="Maxgold" className="mx-auto h-16 w-16 rounded-full object-cover" />
          <h1 className="mt-6 text-4xl font-semibold text-ink">Crear cuenta</h1>
          <p className="mt-2 text-sm text-gray-600">
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" className="font-semibold text-gold-dark underline">
              Inicia sesión
            </Link>
          </p>
        </div>

        <form className="mt-8 card space-y-5" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="userName" className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">
              Nombre de usuario
            </label>
            <input
              id="userName"
              name="userName"
              type="text"
              autoComplete="username"
              required
              className="input-field"
              placeholder="Juan Pérez"
              value={formData.userName}
              onChange={handleChange}
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">
              Correo electrónico
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              className="input-field"
              placeholder="tu@email.com"
              value={formData.email}
              onChange={handleChange}
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">
              Contraseña
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              required 
              minLength={8}
              className="input-field"
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
            />
          </div>

          <button type="submit" disabled={loading} className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed">
            {loading ? 'Creando cuenta...' : 'Crear cuenta'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Register;