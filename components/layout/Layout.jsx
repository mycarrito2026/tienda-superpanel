import { useRouter } from 'next/router';
import { useAuth } from '../../context/AuthContext';
import Navbar from './Navbar';

export default function Layout({ children }) {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();
  const isLogin = router.pathname === '/login';

  if (isLoading && !isLogin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {isAuthenticated && <Navbar />}
      <main className={isAuthenticated ? 'pt-16' : ''}>{children}</main>
    </div>
  );
}
