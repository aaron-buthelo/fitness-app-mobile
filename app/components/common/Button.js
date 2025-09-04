import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../context/ThemeContext';

const Button = ({
  title,
  onPress,
  type = 'primary',
  size = 'medium',
  gradient = false,
  icon,
  loading = false,
  disabled = false,
  style,
  textStyle,
  gradientColors,
}) => {
  const { colors, typography, spacing, borderRadius } = useTheme();
  
  // Determine button styles based on type
  const getButtonStyles = () => {
    switch (type) {
      case 'primary':
        return {
          backgroundColor: colors.primary,
          borderColor: colors.primary,
        };
      case 'secondary':
        return {
          backgroundColor: colors.accent,
          borderColor: colors.accent,
        };
      case 'outline':
        return {
          backgroundColor: 'transparent',
          borderColor: colors.border,
          borderWidth: 1,
        };
      case 'ghost':
        return {
          backgroundColor: 'transparent',
          borderColor: 'transparent',
        };
      default:
        return {
          backgroundColor: colors.primary,
          borderColor: colors.primary,
        };
    }
  };

  // Determine text color based on button type
  const getTextColor = () => {
    switch (type) {
      case 'primary':
      case 'secondary':
        return colors.textInverse;
      case 'outline':
        return colors.primary;
      case 'ghost':
        return colors.primary;
      default:
        return colors.textInverse;
    }
  };

  // Determine button size
  const getButtonSize = () => {
    switch (size) {
      case 'small':
        return {
          paddingVertical: spacing[2],
          paddingHorizontal: spacing[3],
          borderRadius: borderRadius.md,
        };
      case 'medium':
        return {
          paddingVertical: spacing[3],
          paddingHorizontal: spacing[5],
          borderRadius: borderRadius.md,
        };
      case 'large':
        return {
          paddingVertical: spacing[4],
          paddingHorizontal: spacing[6],
          borderRadius: borderRadius.lg,
        };
      default:
        return {
          paddingVertical: spacing[3],
          paddingHorizontal: spacing[5],
          borderRadius: borderRadius.md,
        };
    }
  };

  // Combine all styles
  const buttonStyles = {
    ...styles.button,
    ...getButtonStyles(),
    ...getButtonSize(),
    ...(disabled && { opacity: 0.6 }),
  };

  // Text styles
  const buttonTextStyles = {
    ...styles.text,
    color: getTextColor(),
    fontSize: size === 'small' ? typography.fontSize.sm : 
             size === 'large' ? typography.fontSize.md : 
             typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  };

  // Determine gradient colors
  const getGradientColors = () => {
    if (gradientColors) {
      return gradientColors;
    }
    
    switch (type) {
      case 'primary':
        return colors.gradients.primary;
      case 'secondary':
        return colors.gradients.accent;
      default:
        return colors.gradients.primary;
    }
  };

  // Render button content
  const renderContent = () => (
    <>
      {icon && <View style={styles.iconContainer}>{icon}</View>}
      {loading ? (
        <ActivityIndicator color={getTextColor()} size="small" />
      ) : (
        <Text style={[buttonTextStyles, textStyle]}>{title}</Text>
      )}
    </>
  );

  // Render button with or without gradient
  if (gradient && !disabled) {
    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={disabled || loading}
        style={[styles.buttonContainer, style]}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={getGradientColors()}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[buttonStyles, { borderWidth: 0 }]}
        >
          {renderContent()}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      style={[buttonStyles, style]}
      activeOpacity={0.8}
    >
      {renderContent()}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  buttonContainer: {
    overflow: 'hidden',
  },
  button: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    textAlign: 'center',
  },
  iconContainer: {
    marginRight: 8,
  },
});

export default Button;
