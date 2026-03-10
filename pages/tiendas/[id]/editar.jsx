import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuth } from '../../../context/AuthContext';
import { authApiClient } from '../../../utils/apiClient';
import toast from 'react-hot-toast';

export default function EditarTienda() {
  const router = useRouter();
  const { id } = router.query;
  const { isAuthenticated, isLoading } = useAuth();
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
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
        if (store) {
          setForm({
            slug: store.slug || '',
            nombre: store.nombre || '',
            direccion: store.direccion || '',
            telefono: store.telefono || '',
            descripcion: store.descripcion || '',
            instagram: store.instagram || '',
            email: store.email || '',
            envio_base: store.envio_base ?? 0,
            envio_km: store.envio_km ?? 0,
            envio_max_km: store.envio_max_km ?? 0,
            mercado_pago_token: store.mercado_pago_token || '',
            iva: store.iva ?? '',
            page_status: store.page_status || 'ACTIVA',
            hora_inicio: store.hora_inicio || '',
            hora_fin: store.hora_fin || '',
            activo: !!store.activo,
          });
        } else {
          toast.error('Tienda no encontrada');
          router.push('/tiendas');
        }
      } catch (err) {
        toast.error(err.response?.data?.error || 'Error al cargar tienda');
        router.push('/tiendas');
      } finally {
        setLoading(false);
      }
    };
    fetchStore();
  }, [id, router, isAuthenticated]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const val = name === 'activo' ? e.target.checked : value;
    setForm((prev) => (prev ? { ...prev, [name]: val } : null));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form?.slug?.trim() || !form?.nombre?.trim()) {
      toast.error('Slug y nombre son obligatorios');
      return;
    }
    setSubmitting(true);
    try {
      await authApiClient.put(`/admin/stores/${id}`, {
        ...form,
        envio_base: parseFloat(form.envio_base) || 0,
        envio_km: parseFloat(form.envio_km) || 0,
        envio_max_km: parseFloat(form.envio_max_km) ?? 0,
      });
      toast.success('Tienda actualizada');
      router.push('/tiendas');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al actualizar');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isAuthenticated || isLoading || loading || !form) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="mb-6 flex items-center gap-4">
        <Link href="/tiendas" className="text-gray-600 hover:text-gray-900">
          ← Volver
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Editar tienda</h1>
      </div>
      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Slug *</label>
            <input
              name="slug"
              value={form.slug}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre *</label>
            <input
              name="nombre"
              value={form.nombre}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Dirección</label>
          <input
            name="direccion"
            value={form.direccion}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono</label>
            <input
              name="telefono"
              value={form.telefono}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Envío base</label>
            <input
              name="envio_base"
              type="number"
              step="0.01"
              value={form.envio_base}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Envío por km</label>
            <input
              name="envio_km"
              type="number"
              step="0.01"
              value={form.envio_km}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Envío máx km</label>
            <input
              name="envio_max_km"
              type="number"
              step="0.01"
              value={form.envio_max_km}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
          </div>
        </div>
        <div>
          <label className="flex items-center gap-2">
            <input
              name="activo"
              type="checkbox"
              checked={form.activo}
              onChange={handleChange}
              className="rounded border-gray-300"
            />
            <span className="text-sm text-gray-700">Activa</span>
          </label>
        </div>
        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
          >
            {submitting ? 'Guardando...' : 'Guardar'}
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
  );
}
