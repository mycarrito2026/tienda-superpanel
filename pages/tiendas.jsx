import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import { authApiClient } from '../utils/apiClient';
import toast from 'react-hot-toast';

export default function Tiendas() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace('/login');
      return;
    }
    if (!isAuthenticated) return;
    const fetchStores = async () => {
      try {
        const { data } = await authApiClient.get('/admin/stores');
        setStores(data.stores || []);
      } catch (err) {
        toast.error(err.response?.data?.error || 'Error al cargar tiendas');
      } finally {
        setLoading(false);
      }
    };
    fetchStores();
  }, [isAuthenticated, isLoading, router]);

  const handleDelete = async (id, nombre) => {
    if (!confirm(`¿Desactivar la tienda "${nombre}"?`)) return;
    try {
      await authApiClient.delete(`/admin/stores/${id}`);
      toast.success('Tienda desactivada');
      setStores((prev) => prev.filter((s) => s.id !== id));
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al desactivar');
    }
  };

  if (!isAuthenticated || isLoading) return null;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Tiendas</h1>
        <Link
          href="/tiendas/nueva"
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
        >
          Nueva tienda
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600" />
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Slug</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nombre</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {stores.map((s) => (
                <tr key={s.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm text-gray-900">{s.id}</td>
                  <td className="px-4 py-3 text-sm font-mono text-gray-700">{s.slug}</td>
                  <td className="px-4 py-3 text-sm text-gray-900">{s.nombre || '-'}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex px-2 py-1 text-xs rounded-full ${
                        s.activo ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {s.activo ? 'Activa' : 'Inactiva'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <Link
                      href={`/tiendas/${s.id}/editar`}
                      className="text-indigo-600 hover:text-indigo-800 text-sm"
                    >
                      Editar
                    </Link>
                    <Link
                      href={`/tiendas/${s.id}/crear-usuario`}
                      className="text-indigo-600 hover:text-indigo-800 text-sm"
                    >
                      Crear usuario
                    </Link>
                    {s.activo && (
                      <button
                        type="button"
                        onClick={() => handleDelete(s.id, s.nombre)}
                        className="text-red-600 hover:text-red-800 text-sm"
                      >
                        Desactivar
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {stores.length === 0 && !loading && (
            <p className="text-center py-8 text-gray-500">No hay tiendas.</p>
          )}
        </div>
      )}
    </div>
  );
}
