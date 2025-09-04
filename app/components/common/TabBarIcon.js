import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';

/**
 * Custom TabBarIcon component with enhanced styling
 * 
 * @param {Object} props
 * @param {string} props.name - Ionicon name
 * @param {boolean} props.focused - Whether the tab is focused
 * @param {string} props.label - Tab label text
 * @param {Object} props.color - Color for the icon and text
 */
const TabBarIcon = ({ name, focused, label, color }) => {
  const { colors, spacing } = useTheme();
  
  return (
    <View style={styles.container}>
      <View style={[
        styles.iconContainer,
        focused && { 
          backgroundColor: `${color}20`, // 20% opacity background
        }
      ]}>
        <Ionicons 
          name={name} 
          size={22} 
          color={color}
          style={styles.icon}
        />
      </View>
      <Text 
        style={[
          styles.label, 
          { color },
          focused && styles.labelFocused
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
      {focused && <View style={[styles.indicator, { backgroundColor: color }]} />}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    paddingHorizontal: 2,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 2,
  },
  icon: {
    marginBottom: 0,
  },
  label: {
    fontSize: 10,
    fontWeight: '500',
    marginTop: 0,
    textAlign: 'center',
  },
  labelFocused: {
    fontWeight: '700',
  },
  indicator: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginTop: 2,
  }
});

export default TabBarIcon;
