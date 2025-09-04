import React, { createContext, useContext, useState } from 'react';

// Create context with default values to avoid null context errors
const defaultThemeContext = {
  isDarkMode: false,
  colors: {},
  fonts: {},
  typography: {},
  spacing: {},
  borderRadius: {},
  shadows: {},
  toggleTheme: () => {}
};

const ThemeContext = createContext(defaultThemeContext);

export const ThemeProvider = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState(false);
  
  // Typography system
  const typography = {
    fontFamily: {
      base: 'System',
      heading: 'System',
    },
    fontWeight: {
      thin: '100',
      light: '300',
      regular: '400',
      medium: '500',
      semibold: '600',
      bold: '700',
      black: '900',
    },
    fontSize: {
      xs: 12,
      sm: 14,
      base: 16,
      md: 18,
      lg: 20,
      xl: 24,
      '2xl': 28,
      '3xl': 32,
      '4xl': 36,
    },
    lineHeight: {
      tight: 1.2,
      normal: 1.5,
      relaxed: 1.75,
    }
  };
  
  // Spacing system
  const spacing = {
    '0': 0,
    '0.5': 2,
    '1': 4,
    '2': 8,
    '3': 12,
    '4': 16,
    '5': 20,
    '6': 24,
    '8': 32,
    '10': 40,
    '12': 48,
    '16': 64,
    '20': 80,
    '24': 96,
  };
  
  // Border radius system
  const borderRadius = {
    none: 0,
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    '2xl': 24,
    full: 9999,
  };
  
  // Shadow system
  const shadows = {
    none: {
      shadowColor: 'transparent',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0,
      shadowRadius: 0,
      elevation: 0,
    },
    sm: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 2,
      elevation: 1,
    },
    md: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 2,
    },
    lg: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 8,
      elevation: 4,
    },
    xl: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.2,
      shadowRadius: 16,
      elevation: 8,
    },
  };
  
  // Light mode colors
  const lightColors = {
    primary: '#2563EB',          // More professional blue
    primaryLight: '#60A5FA',     // Lighter blue for accents
    primaryDark: '#1E40AF',      // Darker blue for depth
    accent: '#F43F5E',           // Refined accent (rose)
    accentLight: '#FB7185',      // Lighter accent
    background: '#F8FAFC',       // Subtle off-white background
    surface: '#FFFFFF',          // Pure white surfaces
    surfaceVariant: '#F1F5F9',   // Alternate surface color
    text: '#0F172A',             // Near-black text
    textSecondary: '#64748B',    // Slate gray for secondary text
    textTertiary: '#94A3B8',     // Lighter text for less emphasis
    textInverse: '#FFFFFF',      // White text for dark backgrounds
    border: '#E2E8F0',           // Subtle border color
    divider: '#CBD5E1',          // Slightly more visible dividers
    error: '#DC2626',            // Red for errors
    success: '#10B981',          // Green for success
    warning: '#F59E0B',          // Amber for warnings
    info: '#0EA5E9',             // Sky blue for info
    inputBackground: '#F1F5F9',  // Subtle input backgrounds
    shadow: 'rgba(15, 23, 42, 0.08)', // Subtle shadows
    
    // Gradients
    gradients: {
      primary: ['#2563EB', '#3B82F6'],
      accent: ['#F43F5E', '#FB7185'],
      cool: ['#2563EB', '#38BDF8'],
      warmToHot: ['#F59E0B', '#EF4444'],
      purpleToBlue: ['#8B5CF6', '#3B82F6'],
      greenToBlue: ['#10B981', '#0EA5E9']
    },
    
    // Chart colors
    chart: {
      blue: '#3B82F6',
      green: '#10B981',
      yellow: '#F59E0B',
      teal: '#14B8A6',
      purple: '#8B5CF6',
      red: '#EF4444',
      orange: '#F97316',
      indigo: '#6366F1'
    },
    
    // Workout type colors
    workoutTypes: {
      strength: '#EF4444',      // Red
      cardio: '#3B82F6',        // Blue
      flexibility: '#14B8A6',   // Teal
      hiit: '#F59E0B',          // Amber
      other: '#8B5CF6'          // Purple
    }
  };
  
  // Dark mode colors
  const darkColors = {
    primary: '#3B82F6',          // Brighter blue for dark mode
    primaryLight: '#60A5FA',     // Light blue
    primaryDark: '#1D4ED8',      // Darker blue
    accent: '#F43F5E',           // Rose accent
    accentLight: '#FB7185',      // Lighter accent
    background: '#0F172A',       // Dark blue-gray background
    surface: '#1E293B',          // Slightly lighter surface
    surfaceVariant: '#334155',   // Alternate surface
    text: '#F8FAFC',             // Off-white text
    textSecondary: '#CBD5E1',    // Light gray text
    textTertiary: '#94A3B8',     // Medium gray text
    textInverse: '#FFFFFF',      // Pure white text
    border: '#334155',           // Dark borders
    divider: '#475569',          // Visible dividers
    error: '#F87171',            // Lighter red for dark mode
    success: '#34D399',          // Lighter green for dark mode
    warning: '#FBBF24',          // Lighter amber for dark mode
    info: '#38BDF8',             // Lighter sky blue for dark mode
    inputBackground: '#1E293B',  // Input backgrounds
    shadow: 'rgba(0, 0, 0, 0.3)', // Darker shadows
    
    // Gradients
    gradients: {
      primary: ['#3B82F6', '#60A5FA'],
      accent: ['#F43F5E', '#FB7185'],
      cool: ['#3B82F6', '#38BDF8'],
      warmToHot: ['#FBBF24', '#F87171'],
      purpleToBlue: ['#A78BFA', '#60A5FA'],
      greenToBlue: ['#34D399', '#38BDF8']
    },
    
    // Chart colors - brighter for dark mode
    chart: {
      blue: '#60A5FA',
      green: '#34D399',
      yellow: '#FBBF24',
      teal: '#2DD4BF',
      purple: '#A78BFA',
      red: '#F87171',
      orange: '#FB923C',
      indigo: '#818CF8'
    },
    
    // Workout type colors - brighter for dark mode
    workoutTypes: {
      strength: '#F87171',      // Red
      cardio: '#60A5FA',        // Blue
      flexibility: '#2DD4BF',   // Teal
      hiit: '#FBBF24',          // Amber
      other: '#A78BFA'          // Purple
    }
  };
  
  // Select colors based on theme
  const colors = isDarkMode ? darkColors : lightColors;
  
  // Font definitions for compatibility with existing code
  const fonts = {
    regular: {
      fontFamily: typography.fontFamily.base,
      fontWeight: typography.fontWeight.regular,
    },
    medium: {
      fontFamily: typography.fontFamily.base,
      fontWeight: typography.fontWeight.medium,
    },
    semibold: {
      fontFamily: typography.fontFamily.base,
      fontWeight: typography.fontWeight.semibold,
    },
    bold: {
      fontFamily: typography.fontFamily.base,
      fontWeight: typography.fontWeight.bold,
    },
    light: {
      fontFamily: typography.fontFamily.base,
      fontWeight: typography.fontWeight.light,
    },
    thin: {
      fontFamily: typography.fontFamily.base,
      fontWeight: typography.fontWeight.thin,
    },
  };
  
  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };
  
  return (
    <ThemeContext.Provider value={{ 
      isDarkMode, 
      colors, 
      fonts, 
      typography, 
      spacing, 
      borderRadius, 
      shadows,
      toggleTheme 
    }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const theme = useContext(ThemeContext);
  if (!theme) {
    console.warn('useTheme must be used within a ThemeProvider');
    return defaultThemeContext;
  }
  return theme;
};
