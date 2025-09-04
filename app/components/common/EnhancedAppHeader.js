import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { LinearGradient } from 'expo-linear-gradient';
import Logo from '../Logo';

/**
 * Enhanced App Header with logo and improved styling
 * 
 * @param {Object} props
 * @param {string} props.title - Header title
 * @param {React.ReactNode} props.leftIcon - Custom left icon
 * @param {React.ReactNode} props.rightIcon - Custom right icon
 * @param {Function} props.onLeftPress - Left icon press handler
 * @param {Function} props.onRightPress - Right icon press handler
 * @param {boolean} props.gradient - Whether to use gradient background
 * @param {boolean} props.transparent - Whether to use transparent background
 * @param {boolean} props.showLogo - Whether to show the logo
 * @param {Object} props.style - Additional style for the header
 */
const EnhancedAppHeader = ({
  title,
  leftIcon,
  rightIcon,
  onLeftPress,
  onRightPress,
  gradient = true,
  transparent = false,
  showLogo = true,
  style,
}) => {
  const { colors, typography, spacing, borderRadius } = useTheme();
  
  const renderContent = () => (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.iconButton}
        onPress={onLeftPress}
        disabled={!onLeftPress}
      >
        {leftIcon ? (
          leftIcon
        ) : onLeftPress ? (
          <Ionicons 
            name="arrow-back" 
            size={24} 
            color={transparent ? colors.text : colors.textInverse} 
            style={styles.icon}
          />
        ) : (
          <View style={styles.placeholder} />
        )}
      </TouchableOpacity>

      <View style={styles.titleContainer}>
        {showLogo && (
          <View style={styles.logoContainer}>
            <Logo size={32} showText={false} />
          </View>
        )}
        <Text
          style={[
            styles.title,
            {
              color: transparent ? colors.text : colors.textInverse,
              fontSize: typography.fontSize.lg,
              fontWeight: typography.fontWeight.bold,
            },
          ]}
          numberOfLines={1}
        >
          {title}
        </Text>
      </View>

      <TouchableOpacity
        style={styles.iconButton}
        onPress={onRightPress}
        disabled={!onRightPress}
      >
        {rightIcon ? (
          rightIcon
        ) : onRightPress ? (
          <Ionicons 
            name="notifications-outline" 
            size={24} 
            color={transparent ? colors.text : colors.textInverse} 
            style={styles.icon}
          />
        ) : (
          <View style={styles.placeholder} />
        )}
      </TouchableOpacity>
    </View>
  );

  if (gradient) {
    return (
      <LinearGradient
        colors={colors.gradients.primary}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[
          styles.header,
          { 
            paddingTop: spacing[8], 
            paddingBottom: spacing[4],
            borderBottomLeftRadius: borderRadius.lg,
            borderBottomRightRadius: borderRadius.lg,
          },
          style
        ]}
      >
        {renderContent()}
      </LinearGradient>
    );
  }

  if (transparent) {
    return (
      <View
        style={[
          styles.header,
          styles.transparentHeader,
          { paddingTop: spacing[8], paddingBottom: spacing[4] },
          style
        ]}
      >
        {renderContent()}
      </View>
    );
  }

  return (
    <View
      style={[
        styles.header,
        {
          backgroundColor: colors.primary,
          paddingTop: spacing[8],
          paddingBottom: spacing[4],
          borderBottomLeftRadius: borderRadius.lg,
          borderBottomRightRadius: borderRadius.lg,
        },
        style
      ]}
    >
      {renderContent()}
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    zIndex: 10,
  },
  transparentHeader: {
    backgroundColor: 'transparent',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  titleContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoContainer: {
    marginRight: 8,
  },
  title: {
    textAlign: 'center',
  },
  iconButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
  },
  icon: {
    // Add any icon-specific styling here
  },
  placeholder: {
    width: 24,
    height: 24,
  },
});

export default EnhancedAppHeader;
