import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuth } from '../../../context/AuthContext';
import { authApiClient } from '../../../utils/apiClient';
import toast from 'react-hot-toast';
import { UserPlusIcon, ArrowLeftIcon } from '@heroicons/react/24/outline';

const PAGE_TITLE = 'Crear usuario - Super Panel';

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
    <>
      <Head>
        <title>{PAGE_TITLE}</title>
        <meta name="description" content="Crear usuario para una tienda - Super Panel" />
      </Head>
      <div className="max-w-md mx-auto px-4 py-8">
        <nav className="mb-6 flex items-center gap-2 text-sm">
        <Link
          href="/tiendas"
          className="inline-flex items-center gap-1 text-gray-600 hover:text-gray-900"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          Volver a tiendas
        </Link>
      </nav>
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <UserPlusIcon className="h-5 w-5 text-indigo-600" />
            Crear usuario
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Agregá un usuario para la tienda{' '}
            <span className="font-medium text-gray-900">
              {storeNombre || `#${id}`}
            </span>
            .
          </p>
          <p className="text-xs text-gray-500 mt-1">
            ID tienda:{' '}
            <span className="font-mono text-gray-700">{id}</span>. Este ID se usa para actualizar catálogos.
          </p>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Usuario *
            </label>
            <input
              type="text"
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="Nombre de usuario"
              autoComplete="username"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Contraseña *
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="Contraseña"
              autoComplete="new-password"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Rol
            </label>
            <select
              value={rol}
              onChange={(e) => setRol(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="admin">Admin</option>
              <option value="kiosco">Kiosco</option>
            </select>
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 font-medium"
            >
              {submitting ? 'Creando...' : 'Crear usuario'}
            </button>
            <Link
              href="/tiendas"
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 font-medium text-gray-700"
            >
              Cancelar
            </Link>
          </div>
        </form>
      </div>
    </div>
    </>
  );
}
