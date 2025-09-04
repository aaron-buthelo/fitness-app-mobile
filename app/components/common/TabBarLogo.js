import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';

/**
 * Custom TabBar Logo component for the center tab
 */
const TabBarLogo = () => {
  const { colors } = useTheme();
  
  return (
    <View style={styles.container}>
      <LinearGradient
        colors={colors.gradients.primary}
        style={styles.logoBackground}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.iconContainer}>
          <Ionicons name="fitness" size={22} color="#FFFFFF" style={styles.icon} />
        </View>
        <Text style={styles.logoText}>FT</Text>
      </LinearGradient>
      <Text style={[styles.label, { color: colors.primary }]}>Nutrition</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -30, // Lift the logo above the tab bar
  },
  logoBackground: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    position: 'relative',
  },
  iconContainer: {
    position: 'absolute',
    opacity: 0.5,
  },
  logoText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  label: {
    fontSize: 10,
    fontWeight: '700',
    marginTop: 4,
  }
});

export default TabBarLogo;
