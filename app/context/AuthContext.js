import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkLoginState = async () => {
      try {
        const value = await AsyncStorage.getItem('isLoggedIn');
        console.log('[AuthContext] Checking login state:', value);
        setIsLoggedIn(value === 'true');
      } catch (error) {
        console.error('[AuthContext] Failed to get login state:', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    checkLoginState();
  }, []);

  const login = async () => {
    try {
      await AsyncStorage.setItem('isLoggedIn', 'true');
      console.log('[AuthContext] Login state set to true');
      setIsLoggedIn(true);
      return true;
    } catch (error) {
      console.error('[AuthContext] Login error:', error);
      return false;
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.setItem('isLoggedIn', 'false');
      console.log('[AuthContext] Login state set to false');
      setIsLoggedIn(false);
      return true;
    } catch (error) {
      console.error('[AuthContext] Logout error:', error);
      return false;
    }
  };

  return (
    <AuthContext.Provider value={{ isLoggedIn, isLoading, login, logout }}>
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
