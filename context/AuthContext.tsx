import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { api } from '../services/mockStore';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  requestOTP: (phone: string) => Promise<void>;
  verifyLoginOTP: (phone: string, code: string, role: UserRole) => Promise<void>;
  registerWithOTP: (data: any, code: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuth = () => {
      const currentUser = api.getCurrentUser();
      setUser(currentUser);
      setIsLoading(false);
    };
    checkAuth();
  }, []);

  const requestOTP = async (phone: string) => {
    // In real app, this triggers API to send SMS/WhatsApp
    await api.sendOTP(phone);
  };

  const verifyLoginOTP = async (phone: string, code: string, role: UserRole) => {
    setIsLoading(true);
    try {
      const isValid = await api.verifyOTP(phone, code);
      if (!isValid) throw new Error('Invalid OTP');

      const foundUser = await api.loginWithPhone(phone, role);
      if (foundUser) {
        setUser(foundUser);
      } else {
        throw new Error('User not found. Please Sign Up first.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const registerWithOTP = async (data: any, code: string) => {
    setIsLoading(true);
    try {
      const isValid = await api.verifyOTP(data.phone, code);
      if (!isValid) throw new Error('Invalid OTP');

      const newUser = await api.register(data);
      setUser(newUser);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    api.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, requestOTP, verifyLoginOTP, registerWithOTP, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};