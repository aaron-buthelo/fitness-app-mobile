import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

const Card = ({ children, style, variant = 'default' }) => {
  const { colors, borderRadius, shadows, spacing } = useTheme();
  
  const getCardStyle = () => {
    switch (variant) {
      case 'elevated':
        return {
          ...shadows.lg,
          backgroundColor: colors.surface,
        };
      case 'outlined':
        return {
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: colors.border,
        };
      case 'flat':
        return {
          backgroundColor: colors.surfaceVariant,
        };
      default:
        return {
          ...shadows.md,
          backgroundColor: colors.surface,
        };
    }
  };
  
  return (
    <View 
      style={[
        styles.card, 
        { 
          borderRadius: borderRadius.lg,
          padding: spacing[5],
          marginBottom: spacing[4],
        },
        getCardStyle(),
        style
      ]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
  },
});

export default Card;
