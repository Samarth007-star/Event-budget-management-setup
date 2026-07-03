import { createContext, useContext, useState, useEffect } from 'react';
  import * as authApi from '../api/authApi';

  const AuthContext = createContext(null);

  export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
      const stored = localStorage.getItem('user');
      if (stored) setUser(JSON.parse(stored));
      setLoading(false);
    }, []);

    const login = async (username, password) => {
      const { data } = await authApi.login({ username, password });
      const payload = data.data || data;
      localStorage.setItem('token', payload.token);
      const u = {
        id: payload.id,
        username: payload.username,
        email: payload.email,
        role: payload.role,
        fullName: payload.fullName
      };
      localStorage.setItem('user', JSON.stringify(u));
      setUser(u);
      return u;
    };

    const register = async (form) => {
      const { data } = await authApi.register(form);
      return data;
    };

    const logout = () => {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setUser(null);
    };

    const hasRole = (...roles) => user && roles.includes(user.role);

    return (
      <AuthContext.Provider value={{ user, login, register, logout, hasRole, loading }}>
        {children}
      </AuthContext.Provider>
    );
  }

  export const useAuth = () => useContext(AuthContext);
  