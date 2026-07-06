import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import { authApiClient } from '../../utils/apiClient';
import toast from 'react-hot-toast';
import { BuildingStorefrontIcon, ArrowLeftIcon } from '@heroicons/react/24/outline';

const PAGE_TITLE = 'Nueva tienda - Super Panel';

const defaultStore = {
  slug: '',
  nombre: '',
  direccion: '',
  telefono: '',
  descripcion: '',
  instagram: '',
  email: '',
  envio_base: 0,
  envio_km: 0,
  envio_max_km: 0,
  mercado_pago_token: '',
  iva: '',
  page_status: 'ACTIVA',
  hora_inicio: '',
  hora_fin: '',
  activo: true,
};

export default function NuevaTienda() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();
  const [form, setForm] = useState(defaultStore);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) router.replace('/login');
  }, [isAuthenticated, isLoading, router]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const val = name === 'activo' ? e.target.checked : value;
    setForm((prev) => ({ ...prev, [name]: val }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.slug?.trim() || !form.nombre?.trim()) {
      toast.error('Slug y nombre son obligatorios');
      return;
    }
    setSubmitting(true);
    try {
      await authApiClient.post('/admin/stores', {
        ...form,
        envio_base: parseFloat(form.envio_base) || 0,
        envio_km: parseFloat(form.envio_km) || 0,
        envio_max_km: parseFloat(form.envio_max_km) ?? 0,
      });
      toast.success('Tienda creada');
      router.push('/tiendas');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al crear tienda');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isAuthenticated || isLoading) return null;

  return (
    <>
      <Head>
        <title>{PAGE_TITLE}</title>
        <meta name="description" content="Crear una nueva tienda en el SaaS - Super Panel" />
      </Head>
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="mb-6 flex items-center gap-4">
          <Link href="/tiendas" className="inline-flex items-center gap-1 text-gray-600 hover:text-gray-900">
            <ArrowLeftIcon className="h-4 w-4" />
            Volver
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <BuildingStorefrontIcon className="h-6 w-6 text-indigo-600" />
            Nueva tienda
          </h1>
        </div>
      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow p-6 space-y-6">
        {/* Datos básicos */}
        <section className="space-y-4">
          <h2 className="text-sm font-semibold text-gray-900">Datos básicos</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Slug *</label>
              <input
                name="slug"
                value={form.slug}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                placeholder="ej: mi-tienda"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nombre *</label>
              <input
                name="nombre"
                value={form.nombre}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                placeholder="Nombre de la tienda"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
            <textarea
              name="descripcion"
              value={form.descripcion}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg resize-none"
              rows={2}
              placeholder="Descripción breve de la tienda (opcional)"
            />
          </div>
        </section>

        {/* Contacto */}
        <section className="space-y-4">
          <h2 className="text-sm font-semibold text-gray-900">Contacto</h2>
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
        </section>

        {/* Envíos */}
        <section className="space-y-4">
          <h2 className="text-sm font-semibold text-gray-900">Envíos</h2>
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
        </section>

        {/* Horarios */}
        <section className="space-y-4">
          <h2 className="text-sm font-semibold text-gray-900">Horarios</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Hora inicio</label>
              <input
                name="hora_inicio"
                value={form.hora_inicio}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                placeholder="08:00"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Hora fin</label>
              <input
                name="hora_fin"
                value={form.hora_fin}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                placeholder="22:00"
              />
            </div>
          </div>
        </section>

        {/* Estado */}
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-gray-900">Estado</h2>
          <div className="flex flex-col gap-3 rounded-lg border border-gray-200 p-3 sm:p-4 bg-gray-50">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-gray-900">Estado de la página</p>
                <p className="text-xs text-gray-600">
                  {form.page_status === 'ACTIVA'
                    ? '🟢 La tienda estará visible y permitirá pedidos.'
                    : '🔴 La tienda estará inactiva y no permitirá pedidos.'}
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={(form.page_status || 'ACTIVA') === 'ACTIVA'}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      page_status: e.target.checked ? 'ACTIVA' : 'INACTIVA',
                    }))
                  }
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600" />
              </label>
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
                <span className="text-sm text-gray-700">Tienda activa en el sistema</span>
              </label>
            </div>
          </div>
        </section>

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
          >
            {submitting ? 'Guardando...' : 'Crear tienda'}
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
    </>
  );
}
