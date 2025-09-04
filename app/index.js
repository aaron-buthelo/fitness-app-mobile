import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, StyleSheet, TouchableOpacity } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from './context/ThemeContext';

export default function Index() {
  const [isLoggedIn, setIsLoggedIn] = useState(null);
  const [updateTrigger, setUpdateTrigger] = useState(0);
  const { colors } = useTheme();
  
  // Provide a global function to update auth state
  useEffect(() => {
    global.updateAuthState = () => {
      console.log('[Index] Updating auth state...');
      setUpdateTrigger(prev => prev + 1);
    };
    
    return () => {
      global.updateAuthState = undefined;
    };
  }, []);
  
  // Listen for AsyncStorage changes as a fallback
  useEffect(() => {
    const checkForUpdates = async () => {
      try {
        const lastUpdate = await AsyncStorage.getItem('lastLoginTime');
        if (lastUpdate) {
          console.log('[Index] Detected login update:', lastUpdate);
          setUpdateTrigger(prev => prev + 1);
        }
      } catch (error) {
        console.error('[Index] Error checking for updates:', error);
      }
    };
    
    const interval = setInterval(checkForUpdates, 1000);
    return () => clearInterval(interval);
  }, []);
  
  // Check login state whenever updateTrigger changes
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const value = await AsyncStorage.getItem('isLoggedIn');
        console.log('[Index] Auth state:', value);
        setIsLoggedIn(value === 'true');
      } catch (error) {
        console.error('[Index] Error checking auth:', error);
        setIsLoggedIn(false);
      }
    };
    
    checkAuth();
  }, [updateTrigger]);
  
  // Show loading while checking auth state
  if (isLoggedIn === null) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.text }]}>Loading...</Text>
      </View>
    );
  }
  
  // Render the appropriate screen based on auth state
  if (isLoggedIn) {
    // User is logged in, render the dashboard
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={[styles.welcomeText, { color: colors.text }]}>Welcome to AiCentra Fitness!</Text>
        <Text style={[styles.subtitleText, { color: colors.textSecondary }]}>
          You are logged in. This is the dashboard.
        </Text>
        
        <TouchableOpacity
          style={[styles.button, { backgroundColor: colors.primary }]}
          onPress={async () => {
            await AsyncStorage.setItem('isLoggedIn', 'false');
            setIsLoggedIn(false);
          }}
        >
          <Text style={[styles.buttonText, { color: colors.textInverse }]}>Log Out</Text>
        </TouchableOpacity>
      </View>
    );
  } else {
    // User is not logged in, render the login screen
    const LoginScreen = require('./screens/auth/LoginScreen').default;
    return <LoginScreen />;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitleText: {
    fontSize: 16,
    marginBottom: 30,
    textAlign: 'center',
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
