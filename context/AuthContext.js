import { createContext, useContext, useReducer, useEffect, useMemo } from 'react';

const decodeJWT = (token) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
};

const initialState = {
  isAuthenticated: false,
  isLoading: true,
  user: null,
  error: null,
};

const authReducer = (state, action) => {
  switch (action.type) {
    case 'LOGIN_START':
      return { ...state, isLoading: true, error: null };
    case 'LOGIN_SUCCESS':
      return {
        ...state,
        isAuthenticated: true,
        isLoading: false,
        user: action.payload.user,
        error: null,
      };
    case 'LOGIN_ERROR':
      return {
        ...state,
        isAuthenticated: false,
        isLoading: false,
        user: null,
        error: action.payload?.error ?? null,
      };
    case 'LOGOUT':
      return { ...state, isAuthenticated: false, user: null, error: null };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    default:
      return state;
  }
};

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const token = localStorage.getItem('superadmin_token');
    if (!token) {
      dispatch({ type: 'SET_LOADING', payload: false });
      return;
    }
    const decoded = decodeJWT(token);
    if (!decoded || (decoded.exp && Date.now() >= decoded.exp * 1000)) {
      localStorage.removeItem('superadmin_token');
      dispatch({ type: 'LOGOUT' });
      dispatch({ type: 'SET_LOADING', payload: false });
      return;
    }
    if ((decoded.rol || '').toLowerCase() !== 'superadmin') {
      localStorage.removeItem('superadmin_token');
      dispatch({ type: 'LOGOUT' });
      dispatch({ type: 'SET_LOADING', payload: false });
      return;
    }
    dispatch({
      type: 'LOGIN_SUCCESS',
      payload: {
        user: {
          id: decoded.id,
          usuario: decoded.usuario,
          rol: decoded.rol,
        },
      },
    });
  }, []);

  const login = async (username, password) => {
    dispatch({ type: 'LOGIN_START' });
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL;
      const res = await fetch(`${apiUrl}/admin/loginCheck`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, rememberMe: true }),
      });
      const data = await res.json();
      if (res.ok && data.token) {
        const decoded = decodeJWT(data.token);
        if ((decoded.rol || '').toLowerCase() !== 'superadmin') {
          dispatch({
            type: 'LOGIN_ERROR',
            payload: { error: 'Solo usuarios Super Admin pueden acceder aquí.' },
          });
          return { success: false, message: 'Solo usuarios Super Admin pueden acceder aquí.' };
        }
        if (typeof window !== 'undefined') {
          localStorage.setItem('superadmin_token', data.token);
        }
        dispatch({
          type: 'LOGIN_SUCCESS',
          payload: {
            user: {
              id: data.usuario?.id ?? decoded.id,
              usuario: data.usuario?.usuario ?? decoded.usuario,
              rol: data.usuario?.rol ?? decoded.rol,
            },
          },
        });
        return { success: true, message: data.message };
      }
      dispatch({
        type: 'LOGIN_ERROR',
        payload: { error: data.message || 'Usuario o contraseña incorrectos' },
      });
      return { success: false, message: data.message || 'Usuario o contraseña incorrectos' };
    } catch (err) {
      dispatch({
        type: 'LOGIN_ERROR',
        payload: { error: 'Error de conexión con el servidor' },
      });
      return { success: false, message: 'Error de conexión' };
    }
  };

  const logout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('superadmin_token');
      window.location.href = '/login';
    }
    dispatch({ type: 'LOGOUT' });
  };

  const value = useMemo(
    () => ({ ...state, login, logout }),
    [state]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
};
