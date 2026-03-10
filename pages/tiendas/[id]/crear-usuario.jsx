import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuth } from '../../../context/AuthContext';
import { authApiClient } from '../../../utils/apiClient';
import toast from 'react-hot-toast';

export default function CrearUsuarioTienda() {
  const router = useRouter();
  const { id } = router.query;
  const { isAuthenticated, isLoading } = useAuth();
  const [storeNombre, setStoreNombre] = useState('');
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [rol, setRol] = useState('admin');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) router.replace('/login');
  }, [isAuthenticated, isLoading, router]);

  useEffect(() => {
    if (!id) return;
    const fetchStore = async () => {
      try {
        const { data } = await authApiClient.get('/admin/stores');
        const store = (data.stores || []).find((s) => s.id === parseInt(id, 10));
        if (store) setStoreNombre(store.nombre || store.slug);
      } catch {
        toast.error('Error al cargar tienda');
      }
    };
    fetchStore();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!usuario.trim() || !password) {
      toast.error('Usuario y contraseña son obligatorios');
      return;
    }
    setSubmitting(true);
    try {
      await authApiClient.post(`/admin/stores/${id}/crear-usuario`, {
        usuario: usuario.trim(),
        password,
        rol,
      });
      toast.success('Usuario creado correctamente');
      router.push('/tiendas');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al crear usuario');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isAuthenticated || isLoading) return null;

  return (
    <div className="max-w-md mx-auto px-4 py-8">
      <div className="mb-6">
        <Link href="/tiendas" className="text-gray-600 hover:text-gray-900">
          ← Volver a tiendas
        </Link>
      </div>
      <div className="bg-white rounded-xl shadow p-6">
        <h1 className="text-xl font-bold text-gray-900 mb-1">Crear usuario inicial</h1>
        <p className="text-sm text-gray-600 mb-4">Tienda: {storeNombre || id}</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Usuario *</label>
            <input
              type="text"
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              placeholder="Nombre de usuario"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Contraseña *</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              placeholder="Contraseña"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Rol</label>
            <select
              value={rol}
              onChange={(e) => setRol(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            >
              <option value="admin">Admin</option>
              <option value="kiosco">Kiosco</option>
            </select>
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
            >
              {submitting ? 'Creando...' : 'Crear usuario'}
            </button>
            <Link
              href="/tiendas"
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancelar
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
