'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { User, UserResponse } from '@/types';
import { authApi, getErrorMessage } from '@/lib/api';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (data: { email: string; password: string; name: string; role: string; organizationId?: number }) => Promise<User>;
  logout: () => void;
  fetchCurrentUser: () => Promise<User>;
  isAuthenticated: boolean;
  isMerchant: boolean;
  isAdmin: boolean;
  loginWithOAuth: (provider: 'google' | 'github') => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function mapUserResponseToUser(userResponse: UserResponse): User {
  return {
    id: userResponse.id,
    email: userResponse.email,
    name: userResponse.name,
    role: userResponse.role as User['role'],
    organizationId: userResponse.organizationId,
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchCurrentUser = async () => {
    const response = await authApi.me();
    const userData = response.data;
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(mapUserResponseToUser(userData));
    return mapUserResponseToUser(userData);
  };

  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          await fetchCurrentUser();
        } catch {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        }
      }
      setLoading(false);
    };
    initializeAuth();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const response = await authApi.login(email, password);
      const { token, user: userResponse } = response.data;
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userResponse));
      const mappedUser = mapUserResponseToUser(userResponse);
      setUser(mappedUser);
      return mappedUser;
    } catch (error) {
      const message = getErrorMessage(error, 'Login failed. Please check your credentials and try again.');
      throw new Error(message);
    }
  };

  const register = async (data: { email: string; password: string; name: string; role: string; organizationId?: number }) => {
    const response = await authApi.register(data);
    const { token, user: userResponse } = response.data;
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userResponse));
    const mappedUser = mapUserResponseToUser(userResponse);
    setUser(mappedUser);
    return mappedUser;
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    window.location.href = '/login';
  };

  const loginWithOAuth = (provider: 'google' | 'github') => {
    window.location.href = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080'}/oauth2/authorization/${provider}`;
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    fetchCurrentUser,
    isAuthenticated: !!user,
    isMerchant: user?.role === 'merchant',
    isAdmin: user?.role === 'admin',
    loginWithOAuth,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
