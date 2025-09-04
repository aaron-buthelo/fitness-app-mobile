import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

/**
 * Logo component for AiCentra Fitness
 * Can be used in different sizes and styles across the app
 */
const Logo = ({ size = 'medium', showText = true, style }) => {
  const { colors } = useTheme();
  
  // Determine logo size
  const logoSize = {
    small: 40,
    medium: 60,
    large: 100,
    xlarge: 120
  }[size] || 60;
  
  // Determine font size based on logo size
  const fontSize = logoSize * 0.4;
  
  // Determine text size if shown
  const textSize = {
    small: 14,
    medium: 18,
    large: 24,
    xlarge: 32
  }[size] || 18;
  
  return (
    <View style={[styles.container, style]}>
      <View 
        style={[
          styles.logoCircle, 
          { 
            width: logoSize, 
            height: logoSize, 
            borderRadius: logoSize / 2,
            backgroundColor: colors.primary
          }
        ]}
      >
        <Text style={[styles.logoText, { fontSize, color: colors.textInverse }]}>AF</Text>
      </View>
      
      {showText && (
        <Text 
          style={[
            styles.appName, 
            { 
              fontSize: textSize, 
              color: colors.text,
              marginTop: size === 'large' || size === 'xlarge' ? 16 : 8
            }
          ]}
        >
          AiCentra Fitness
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  logoCircle: {
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  logoText: {
    fontWeight: 'bold',
  },
  appName: {
    fontWeight: '600',
  },
});

export default Logo;
