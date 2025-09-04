import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Slot, Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { View, Text } from 'react-native';

import { useColorScheme } from '@/hooks/useColorScheme';
import { ThemeProvider as AppThemeProvider } from './context/ThemeContext';

// Create a global auth context
export const AuthContext = React.createContext({
  isLoggedIn: false,
  login: () => {},
  logout: () => {}
});

// Auth provider component
function AuthProvider({ children }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const segments = useSegments();
  const router = useRouter();

  // Check if the user is logged in
  useEffect(() => {
    const checkLoginState = async () => {
      try {
        const loginState = await AsyncStorage.getItem('isLoggedIn');
        setIsLoggedIn(loginState === 'true');
      } catch (e) {
        console.error('Failed to get login state', e);
      }
    };
    
    checkLoginState();
  }, []);

  // Handle routing based on auth state
  useEffect(() => {
    const inAuthGroup = segments[0] === 'auth';
    
    if (!isLoggedIn && !inAuthGroup) {
      // If not logged in and not in auth group, redirect to login
      router.replace('/auth/login');
    } else if (isLoggedIn && inAuthGroup) {
      // If logged in and in auth group, redirect to tabs
      router.replace('/(tabs)');
    }
  }, [isLoggedIn, segments]);

  return (
    <AuthContext.Provider
      value={{
        isLoggedIn,
        login: async () => {
          await AsyncStorage.setItem('isLoggedIn', 'true');
          setIsLoggedIn(true);
        },
        logout: async () => {
          await AsyncStorage.setItem('isLoggedIn', 'false');
          setIsLoggedIn(false);
        }
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [loaded] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });

  if (!loaded) {
    return null;
  }

  return (
    <AppThemeProvider>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <AuthProvider>
          <Slot />
        </AuthProvider>
        <StatusBar style="auto" />
      </ThemeProvider>
    </AppThemeProvider>
  );
}
