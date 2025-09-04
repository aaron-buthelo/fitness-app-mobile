import React from 'react';
import { StatusBar, View, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigator from './app/navigation/AppNavigator';
import { ThemeProvider, useTheme } from './app/context/ThemeContext';
import { NotificationProvider } from './app/context/NotificationContext';

// Main app component wrapped with theme provider
export default function App() {
  return (
    <ThemeProvider>
      <NotificationProvider>
        <AppContent />
      </NotificationProvider>
    </ThemeProvider>
  );
}

// App content that uses the theme context
function AppContent() {
  const { isDarkMode, colors } = useTheme();
  
  return (
    <View style={[styles.rootContainer, { backgroundColor: colors.background }]}>
      <SafeAreaProvider style={{ backgroundColor: colors.background }}>
        <StatusBar 
          barStyle={isDarkMode ? "light-content" : "dark-content"} 
          backgroundColor={colors.background}
        />
        <AppNavigator />
      </SafeAreaProvider>
      
      {/* This view ensures the color extends to the bottom of the screen */}
      <View 
        style={[styles.bottomFill, { backgroundColor: colors.background }]} 
        pointerEvents="none"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  rootContainer: {
    flex: 1,
    position: 'relative',
  },
  bottomFill: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 50, // Extend beyond the bottom navigation
    zIndex: -1,
  }
});
