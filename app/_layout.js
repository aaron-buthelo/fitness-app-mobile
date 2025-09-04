import { DarkTheme, DefaultTheme, NavigationContainer, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';

import { useColorScheme } from '@/hooks/useColorScheme';
import { ThemeProvider as AppThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import SplashScreen from './screens/SplashScreen';
import AppNavigator from './navigation/AppNavigator';

function RootLayoutNav() {
  const { isLoggedIn, isLoading } = useAuth();
  const [showSplash, setShowSplash] = useState(true);
  const { colors } = useTheme();
  
  // Show splash screen for 3 seconds
  useEffect(() => {
    console.log('[RootLayoutNav] Showing splash screen');
    const timer = setTimeout(() => {
      console.log('[RootLayoutNav] Splash screen timer complete');
      setShowSplash(false);
    }, 3000);
    
    return () => clearTimeout(timer);
  }, []);
  
  // Show splash screen
  if (showSplash) {
    console.log('[RootLayoutNav] Rendering splash screen');
    return <SplashScreen />;
  }
  
  // Show loading indicator while checking auth state
  if (isLoading) {
    console.log('[RootLayoutNav] Rendering loading screen');
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{ marginTop: 10, color: colors.text }}>Loading...</Text>
      </View>
    );
  }

  console.log('[RootLayoutNav] Auth state:', isLoggedIn ? 'logged in' : 'logged out');
  
  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        {isLoggedIn ? (
          // User is logged in - show app screens
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        ) : (
          // User is not logged in - show auth screens
          <Stack.Screen name="auth/login" options={{ headerShown: false }} />
        )}
        <Stack.Screen name="auth/register" options={{ headerShown: false }} />
        <Stack.Screen name="auth/forgot-password" options={{ headerShown: false }} />
        <Stack.Screen name="+not-found" options={{ title: 'Not Found' }} />
      </Stack>
      
      {/* Additional navigation for screens outside the tab navigation */}
      {isLoggedIn && (
        <NavigationContainer independent={true}>
          <AppNavigator />
        </NavigationContainer>
      )}
    </>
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
          <RootLayoutNav />
        </AuthProvider>
        <StatusBar style="auto" />
      </ThemeProvider>
    </AppThemeProvider>
  );
}
