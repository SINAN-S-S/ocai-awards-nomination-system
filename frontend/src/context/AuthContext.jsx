import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { TOKEN_STORAGE_KEY } from '../services/api';
import { fetchCurrentUser, loginUser, registerUser } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setUser(null);
  }, []);

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const response = await fetchCurrentUser();
      setUser(response.data);
    } catch {
      clearSession();
    } finally {
      setLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  useEffect(() => {
    function handleUnauthorized() {
      clearSession();
    }
    window.addEventListener('ocai:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('ocai:unauthorized', handleUnauthorized);
  }, [clearSession]);

  async function register(payload) {
    const response = await registerUser(payload);
    localStorage.setItem(TOKEN_STORAGE_KEY, response.data.token);
    setUser(response.data.user);
    return response;
  }

  async function login(payload) {
    const response = await loginUser(payload);
    localStorage.setItem(TOKEN_STORAGE_KEY, response.data.token);
    setUser(response.data.user);
    return response;
  }

  function logout() {
    clearSession();
  }

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    isAdmin: user?.role === 'admin',
    isCustomer: user?.role === 'customer',
    register,
    login,
    logout,
    refreshUser: loadUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

