import React, { createContext, useContext, useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { authService, User, AuthResponse } from '@/services/auth';

interface AuthContextType {
  user: User | null | undefined;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<AuthResponse>;
  setAuthData: (user: User, token: string) => void;
  register: (email: string, password: string, username: string, referralCode?: string) => Promise<AuthResponse>;
  logout: () => void;
  updateUserInfo: (updatedUser: User) => void;
  error: Error | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const queryClient = useQueryClient();

  const { data: user, isLoading: loading, error } = useQuery<User, Error>({
    queryKey: ['currentUser'],
    queryFn: authService.getCurrentUser,
    enabled: authService.isAuthenticated(),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });

  const login = useCallback(async (email: string, password: string): Promise<AuthResponse> => {
    const response = await authService.login(email, password);
    await queryClient.clear();
    queryClient.setQueryData(['currentUser'], response.user);
    return response;
  }, [queryClient]);

  const setAuthData = useCallback(async (user: User, token: string) => {
    localStorage.setItem('user', JSON.stringify(user));
    localStorage.setItem('token', token);
    queryClient.setQueryData(['currentUser'], user);
  }, [queryClient]);

  const register = useCallback(async (email: string, password: string, username: string, referralCode?: string): Promise<AuthResponse> => {
    return await authService.register(email, password, username, referralCode);
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    queryClient.clear();
  }, [queryClient]);

  const updateUserInfo = useCallback((updatedUser: User) => {
    queryClient.setQueryData(['currentUser'], updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  }, [queryClient]);

  const value = {
    user,
    isAuthenticated: !!user,
    loading,
    login,
    setAuthData,
    register,
    logout,
    updateUserInfo,
    error,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
