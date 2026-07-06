import { useState, useEffect, useCallback } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuth } from '../../../context/AuthContext';
import { authApiClient } from '../../../utils/apiClient';
import toast from 'react-hot-toast';
import {
  ArrowLeftIcon,
  UserGroupIcon,
  KeyIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';

const PAGE_TITLE = 'Usuarios de la tienda - Super Panel';

export default function UsuariosTienda() {
  const router = useRouter();
  const { id } = router.query;
  const { isAuthenticated, isLoading } = useAuth();
  const [storeMeta, setStoreMeta] = useState(null);
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pwdModal, setPwdModal] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [pwdSubmitting, setPwdSubmitting] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [delSubmitting, setDelSubmitting] = useState(false);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const { data } = await authApiClient.get(`/admin/stores/${id}/usuarios`);
      setStoreMeta(data.store || null);
      setUsuarios(data.usuarios || []);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al cargar usuarios');
      router.push('/tiendas');
    } finally {
      setLoading(false);
    }
  }, [id, router]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) router.replace('/login');
  }, [isAuthenticated, isLoading, router]);

  useEffect(() => {
    if (!isAuthenticated || !id) return;
    load();
  }, [isAuthenticated, id, load]);

  const handleRolChange = async (userId, rol) => {
    try {
      await authApiClient.patch(`/admin/stores/${id}/usuarios/${userId}`, { rol });
      toast.success('Rol actualizado');
      setUsuarios((prev) => prev.map((u) => (u.id === userId ? { ...u, rol } : u)));
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al cambiar rol');
    }
  };

  const submitPassword = async (e) => {
    e.preventDefault();
    if (!pwdModal || !newPassword.trim()) {
      toast.error('Ingrese una contraseña');
      return;
    }
    setPwdSubmitting(true);
    try {
      await authApiClient.put(`/admin/stores/${id}/usuarios/${pwdModal.id}/password`, {
        password: newPassword,
      });
      toast.success('Contraseña actualizada');
      setPwdModal(null);
      setNewPassword('');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al actualizar contraseña');
    } finally {
      setPwdSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteConfirm) return;
    setDelSubmitting(true);
    try {
      await authApiClient.delete(`/admin/stores/${id}/usuarios/${deleteConfirm.id}`);
      toast.success('Usuario eliminado');
      setUsuarios((prev) => prev.filter((u) => u.id !== deleteConfirm.id));
      setDeleteConfirm(null);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al eliminar');
    } finally {
      setDelSubmitting(false);
    }
  };

  if (!isAuthenticated || isLoading) return null;

  return (
    <>
      <Head>
        <title>{PAGE_TITLE}</title>
        <meta name="description" content="Usuarios del panel de la tienda - Super Panel" />
      </Head>
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="mb-6">
          <Link
            href="/tiendas"
            className="inline-flex items-center gap-1 text-sm text-indigo-600 hover:text-indigo-800 mb-4"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            Volver a tiendas
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <UserGroupIcon className="h-7 w-7 text-indigo-600" />
            Usuarios del panel
          </h1>
          {storeMeta && (
            <p className="text-sm text-gray-600 mt-1">
              Tienda: <span className="font-medium">{storeMeta.nombre || storeMeta.slug}</span>{' '}
              <span className="font-mono text-gray-500">({storeMeta.slug})</span>
            </p>
          )}
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          <Link
            href={`/tiendas/${id}/crear-usuario`}
            className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium"
          >
            Crear usuario
          </Link>
          <Link
            href={`/tiendas/${id}/editar`}
            className="inline-flex items-center px-4 py-2 bg-gray-100 text-gray-800 rounded-lg hover:bg-gray-200 text-sm font-medium"
          >
            Editar tienda
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600" />
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow overflow-hidden">
            {usuarios.length === 0 ? (
              <div className="py-12 px-4 text-center text-gray-500">
                No hay usuarios de panel para esta tienda. Creá uno con &quot;Crear usuario&quot;.
              </div>
            ) : (
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Usuario</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rol</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Alta</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {usuarios.map((u) => (
                    <tr key={u.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-mono text-gray-900">{u.usuario}</td>
                      <td className="px-4 py-3">
                        <select
                          value={u.rol}
                          onChange={(e) => handleRolChange(u.id, e.target.value)}
                          className="text-sm border border-gray-300 rounded-md px-2 py-1 bg-white"
                        >
                          <option value="admin">admin</option>
                          <option value="kiosco">kiosco</option>
                        </select>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-500">
                        {u.created_at ? new Date(u.created_at).toLocaleString() : '—'}
                      </td>
                      <td className="px-4 py-3 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => {
                            setPwdModal(u);
                            setNewPassword('');
                          }}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium text-amber-800 bg-amber-50 hover:bg-amber-100"
                        >
                          <KeyIcon className="h-3.5 w-3.5" />
                          Contraseña
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteConfirm(u)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100"
                        >
                          <TrashIcon className="h-3.5 w-3.5" />
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>

      {pwdModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/30" onClick={() => !pwdSubmitting && setPwdModal(null)} />
          <form
            onSubmit={submitPassword}
            className="relative bg-white rounded-xl shadow-xl max-w-md w-full mx-4 p-6 z-50"
          >
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Nueva contraseña</h2>
            <p className="text-sm text-gray-600 mb-4">
              Usuario: <span className="font-mono">{pwdModal.usuario}</span>
            </p>
            <input
              type="password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-4"
              placeholder="Nueva contraseña"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={pwdSubmitting}
                onClick={() => setPwdModal(null)}
                className="px-4 py-2 text-sm text-gray-700"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={pwdSubmitting}
                className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
              >
                {pwdSubmitting ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </form>
        </div>
      )}

      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/30" onClick={() => !delSubmitting && setDeleteConfirm(null)} />
          <div className="relative bg-white rounded-xl shadow-xl max-w-sm w-full mx-4 p-6 z-50">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Eliminar usuario</h2>
            <p className="text-sm text-gray-600 mb-4">
              ¿Eliminar a <span className="font-mono font-medium">{deleteConfirm.usuario}</span>? No se puede
              deshacer.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={delSubmitting}
                onClick={() => setDeleteConfirm(null)}
                className="px-4 py-2 text-sm text-gray-700"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={delSubmitting}
                onClick={confirmDelete}
                className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
              >
                {delSubmitting ? 'Eliminando...' : 'Eliminar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
