import { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import { authApiClient } from '../utils/apiClient';
import toast from 'react-hot-toast';
import {
  BuildingStorefrontIcon,
  CheckCircleIcon,
  XCircleIcon,
  UserGroupIcon,
  ArrowRightIcon,
  HomeIcon,
} from '@heroicons/react/24/outline';

const PAGE_TITLE = 'Inicio - Super Panel';

export default function Inicio() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();
  const [resumen, setResumen] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace('/login');
      return;
    }
    if (!isAuthenticated) return;
    const fetchResumen = async () => {
      try {
        const { data } = await authApiClient.get('/admin/super/resumen');
        setResumen(data);
      } catch (err) {
        toast.error(err.response?.data?.error || 'Error al cargar resumen');
      } finally {
        setLoading(false);
      }
    };
    fetchResumen();
  }, [isAuthenticated, isLoading, router]);

  if (!isAuthenticated || isLoading) return null;

  const cards = [
    {
      title: 'Tiendas',
      value: resumen?.totalTiendas ?? '–',
      subtitle: 'Total en el sistema',
      icon: BuildingStorefrontIcon,
      color: 'indigo',
      bgClass: 'bg-indigo-50',
      iconClass: 'text-indigo-600',
    },
    {
      title: 'Activas',
      value: resumen?.activas ?? '–',
      subtitle: 'Tiendas activas',
      icon: CheckCircleIcon,
      color: 'green',
      bgClass: 'bg-green-50',
      iconClass: 'text-green-600',
    },
    {
      title: 'Inactivas',
      value: resumen?.inactivas ?? '–',
      subtitle: 'Tiendas desactivadas',
      icon: XCircleIcon,
      color: 'gray',
      bgClass: 'bg-gray-50',
      iconClass: 'text-gray-600',
    },
    {
      title: 'Usuarios',
      value: resumen?.totalUsuarios ?? '–',
      subtitle: 'Total de usuarios',
      icon: UserGroupIcon,
      color: 'sky',
      bgClass: 'bg-sky-50',
      iconClass: 'text-sky-600',
    },
  ];

  return (
    <>
      <Head>
        <title>{PAGE_TITLE}</title>
        <meta name="description" content="Resumen del sistema y métricas del Super Panel" />
      </Head>
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <HomeIcon className="h-6 w-6 text-indigo-600" />
            Inicio
          </h1>
        <p className="text-sm text-gray-500 mt-1">
          Resumen del sistema. Desde acá podés ver métricas y acceder a la gestión de tiendas.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="bg-white rounded-xl shadow border border-gray-100 p-6 animate-pulse"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-gray-200" />
                <div className="flex-1">
                  <div className="h-4 bg-gray-200 rounded w-16 mb-2" />
                  <div className="h-6 bg-gray-200 rounded w-12" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="bg-white rounded-xl shadow border border-gray-100 p-6"
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`w-12 h-12 rounded-lg flex items-center justify-center ${card.bgClass}`}
                  >
                    <Icon className={`h-6 w-6 ${card.iconClass}`} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">
                      {card.subtitle}
                    </p>
                    <p className="text-2xl font-bold text-gray-900">
                      {card.value}
                    </p>
                  </div>
                </div>
                <p className="text-sm font-semibold text-gray-700 mt-2">
                  {card.title}
                </p>
              </div>
            );
          })}
        </div>
      )}

      <div className="bg-white rounded-xl shadow border border-gray-100 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-2">
          Acciones rápidas
        </h2>
        <p className="text-sm text-gray-600 mb-4">
          Gestioná tiendas, creá nuevas o agregá usuarios desde el listado.
        </p>
        <Link
          href="/tiendas"
          className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium"
        >
          <ArrowRightIcon className="h-4 w-4" />
          Ver tiendas
        </Link>
      </div>
    </div>
    </>
  );
}
