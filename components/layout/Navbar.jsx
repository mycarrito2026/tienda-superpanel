import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '../../context/AuthContext';
import {
  BuildingStorefrontIcon,
  ArrowRightOnRectangleIcon,
  Bars3Icon,
  XMarkIcon,
  UserIcon,
  HomeIcon,
} from '@heroicons/react/24/outline';

export default function Navbar() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const isInicio = router.pathname === '/inicio';
  const isTiendas = router.pathname === '/tiendas' || router.pathname.startsWith('/tiendas/');

  const displayName = 'Super Panel';
  const initials = 'SP';

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen((prev) => !prev);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  const handleLogout = () => {
    closeMobileMenu();
    logout();
  };

  return (
    <>
      <nav className="bg-white shadow-lg border-b border-gray-200 fixed top-0 left-0 right-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-14">
            {/* Logo y título */}
            <div className="flex items-center">
              <div className="flex-shrink-0 flex items-center">
                <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center mr-3">
                  <span className="text-white font-bold text-sm">{initials}</span>
                </div>
                <div className="hidden sm:block">
                  <h1 className="text-lg font-bold text-gray-800">{displayName}</h1>
                  <p className="text-xs text-gray-500">Super administrador</p>
                </div>
              </div>
            </div>

            {/* Menú principal - Desktop */}
            <div className="hidden md:flex items-center gap-6">
              <Link
                href="/inicio"
                className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isInicio
                    ? 'bg-indigo-100 text-indigo-700'
                    : 'text-gray-600 hover:text-indigo-700 hover:bg-gray-50'
                }`}
              >
                <HomeIcon className="h-4 w-4" />
                <span>Inicio</span>
              </Link>
              <Link
                href="/tiendas"
                className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isTiendas
                    ? 'bg-indigo-100 text-indigo-700'
                    : 'text-gray-600 hover:text-indigo-700 hover:bg-gray-50'
                }`}
              >
                <BuildingStorefrontIcon className="h-4 w-4" />
                <span>Tiendas</span>
              </Link>
            </div>

            {/* Usuario + logout - Desktop */}
            <div className="hidden md:flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <UserIcon className="h-4 w-4" />
                <div className="flex flex-col leading-tight">
                  <span className="font-medium truncate max-w-[160px]">
                    {user?.usuario || 'Super admin'}
                  </span>
                  <span className="text-xs text-gray-500 uppercase">Superadmin</span>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-md text-sm font-medium transition-colors"
              >
                <ArrowRightOnRectangleIcon className="h-4 w-4" />
                <span>Salir</span>
              </button>
            </div>

            {/* Botón menú móvil */}
            <div className="md:hidden">
              <button
                type="button"
                onClick={toggleMobileMenu}
                className="bg-gray-100 hover:bg-gray-200 p-2 rounded-md text-gray-600 hover:text-gray-900 transition-colors"
                aria-label="Abrir menú"
              >
                {isMobileMenuOpen ? (
                  <XMarkIcon className="h-5 w-5" />
                ) : (
                  <Bars3Icon className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Menú móvil */}
        <div
          className={`md:hidden bg-white border-t border-gray-200 transition-all duration-200 ${
            isMobileMenuOpen ? 'max-h-64 opacity-100' : 'max-h-0 opacity-0'
          } overflow-hidden`}
        >
          <div className="px-4 pt-3 pb-4 space-y-3">
            {/* Usuario */}
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-indigo-600 rounded-full flex items-center justify-center">
                <UserIcon className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">
                  {user?.usuario || 'Super admin'}
                </p>
                <p className="text-xs text-gray-500 uppercase">Superadmin</p>
              </div>
            </div>

            {/* Enlaces */}
            <div className="space-y-1 pt-2">
              <Link
                href="/inicio"
                onClick={closeMobileMenu}
                className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium ${
                  isInicio ? 'bg-indigo-100 text-indigo-700' : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <HomeIcon className="h-4 w-4" />
                <span>Inicio</span>
              </Link>
              <Link
                href="/tiendas"
                onClick={closeMobileMenu}
                className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium ${
                  isTiendas ? 'bg-indigo-100 text-indigo-700' : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <BuildingStorefrontIcon className="h-4 w-4" />
                <span>Tiendas</span>
              </Link>
            </div>

            {/* Logout */}
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium text-red-600 hover:bg-red-50 mt-2"
            >
              <ArrowRightOnRectangleIcon className="h-4 w-4" />
              <span>Cerrar sesión</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Overlay para cerrar menú móvil */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-25 z-40 md:hidden"
          onClick={closeMobileMenu}
        />
      )}
    </>
  );
}
