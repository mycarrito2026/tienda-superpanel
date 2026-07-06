import { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import { authApiClient } from '../utils/apiClient';
import toast from 'react-hot-toast';
import {
  PlusIcon,
  PencilIcon,
  UserPlusIcon,
  UserGroupIcon,
  TrashIcon,
  BuildingStorefrontIcon,
  CheckCircleIcon,
} from '@heroicons/react/24/outline';
import ModalCrearUsuario from '../components/ModalCrearUsuario';

const PAGE_TITLE = 'Tiendas - Super Panel';

export default function Tiendas() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [storeToDeactivate, setStoreToDeactivate] = useState(null);
  const [storeForNewUser, setStoreForNewUser] = useState(null);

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

  const openDeactivateModal = (store) => {
    setStoreToDeactivate(store);
  };

  const closeDeactivateModal = () => {
    setStoreToDeactivate(null);
  };

  const handleConfirmDeactivate = async () => {
    if (!storeToDeactivate) return;
    const { id } = storeToDeactivate;
    try {
      await authApiClient.delete(`/admin/stores/${id}`);
      toast.success('Tienda desactivada');
      setStores((prev) =>
        prev.map((s) => (s.id === id ? { ...s, activo: false } : s))
      );
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al desactivar');
    }
    closeDeactivateModal();
  };

  const handleActivate = async (store) => {
    const id = store.id;
    try {
      await authApiClient.put(`/admin/stores/${id}`, { activo: true });
      toast.success('Tienda activada');
      setStores((prev) =>
        prev.map((s) => (s.id === id ? { ...s, activo: true } : s))
      );
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al activar');
    }
  };

  if (!isAuthenticated || isLoading) return null;

  return (
    <>
      <Head>
        <title>{PAGE_TITLE}</title>
        <meta name="description" content="Gestión de tiendas del SaaS - Super Panel" />
      </Head>
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <BuildingStorefrontIcon className="h-6 w-6 text-indigo-600" />
              Tiendas
            </h1>
          <p className="text-sm text-gray-500 mt-1">
            Gestioná las tiendas del sistema. Podés editarlas, crear usuarios, activarlas o desactivarlas.
          </p>
        </div>
        <Link
          href="/tiendas/nueva"
          className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium shadow-sm"
        >
          <PlusIcon className="h-4 w-4" />
          <span>Nueva tienda</span>
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600" />
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow overflow-hidden">
          {stores.length === 0 ? (
            <div className="py-12 px-4 text-center">
              <p className="text-gray-500 mb-2">No hay tiendas registradas todavía.</p>
              <p className="text-gray-400 text-sm">
                Creá tu primera tienda con el botón &quot;Nueva tienda&quot;.
              </p>
            </div>
          ) : (
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">
                    ID
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">
                    Slug
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">
                    Nombre
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">
                    Estado
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wide">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {stores.map((s) => (
                  <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 text-sm text-gray-900">{s.id}</td>
                    <td className="px-4 py-3 text-sm font-mono text-gray-700">{s.slug}</td>
                    <td className="px-4 py-3 text-sm text-gray-900">
                      <div className="font-medium">{s.nombre || '-'}</div>
                      <div className="text-xs text-gray-500 mt-0.5">
                        ID:{' '}
                        <span className="font-mono text-gray-700">{s.id}</span>
                      </div>
                      {s.email && (
                        <div className="text-xs text-gray-500 truncate max-w-xs">{s.email}</div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1">
                        <span
                          className={`inline-flex px-2 py-1 text-xs rounded-full font-medium ${
                            s.activo
                              ? 'bg-green-100 text-green-800'
                              : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {s.activo ? 'Tienda activa' : 'Tienda inactiva'}
                        </span>
                        {s.page_status && (
                          <span
                            className={`inline-flex px-2 py-0.5 text-[11px] rounded-full ${
                              s.page_status === 'ACTIVA'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                : 'bg-red-50 text-red-700 border border-red-100'
                            }`}
                          >
                            Página {s.page_status === 'ACTIVA' ? 'ACTIVA' : 'INACTIVA'}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          href={`/tiendas/${s.id}/editar`}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100"
                        >
                          <PencilIcon className="h-3.5 w-3.5" />
                          <span>Editar</span>
                        </Link>
                        <Link
                          href={`/tiendas/${s.id}/usuarios`}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium text-violet-700 bg-violet-50 hover:bg-violet-100"
                        >
                          <UserGroupIcon className="h-3.5 w-3.5" />
                          <span>Usuarios</span>
                        </Link>
                        <button
                          type="button"
                          onClick={() => setStoreForNewUser(s)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium text-sky-700 bg-sky-50 hover:bg-sky-100"
                        >
                          <UserPlusIcon className="h-3.5 w-3.5" />
                          <span>Crear usuario</span>
                        </button>
                        {s.activo ? (
                          <button
                            type="button"
                            onClick={() => openDeactivateModal(s)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100"
                          >
                            <TrashIcon className="h-3.5 w-3.5" />
                            <span>Desactivar</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleActivate(s)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium text-green-700 bg-green-50 hover:bg-green-100"
                          >
                            <CheckCircleIcon className="h-3.5 w-3.5" />
                            <span>Activar</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Modal crear usuario */}
      {storeForNewUser && (
        <ModalCrearUsuario
          store={storeForNewUser}
          onClose={() => setStoreForNewUser(null)}
          onSuccess={() => setStoreForNewUser(null)}
        />
      )}

      {/* Modal de confirmación para desactivar tienda */}
      {storeToDeactivate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black bg-opacity-30"
            onClick={closeDeactivateModal}
          />
          <div className="relative bg-white rounded-xl shadow-xl max-w-sm w-full mx-4 p-6 z-50">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              Desactivar tienda
            </h2>
            <p className="text-sm text-gray-600 mb-4">
              ¿Seguro que querés desactivar la tienda{' '}
              <span className="font-semibold">
                {storeToDeactivate.nombre || storeToDeactivate.slug}
              </span>
              ? Podrás reactivarla más adelante desde este panel.
            </p>
            <div className="flex justify-end gap-3 mt-4">
              <button
                type="button"
                onClick={closeDeactivateModal}
                className="px-3 py-2 rounded-md border border-gray-300 text-sm text-gray-700 hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDeactivate}
                className="px-3 py-2 rounded-md bg-red-600 text-white text-sm font-medium hover:bg-red-700"
              >
                Desactivar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
    </>
  );
}
