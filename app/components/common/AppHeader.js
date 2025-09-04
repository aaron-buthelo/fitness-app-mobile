import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

const AppHeader = ({
  title,
  leftIcon,
  rightIcon,
  onLeftPress,
  onRightPress,
  gradient = false,
  transparent = false,
  showLogo = false,
}) => {
  const { colors, typography, spacing } = useTheme();
  
  const renderContent = () => (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.iconButton}
        onPress={onLeftPress}
        disabled={!onLeftPress && !showLogo}
      >
        {leftIcon ? (
          leftIcon
        ) : showLogo ? (
          <Image 
            source={require('../../../assets/aiCentraLogo.png')} 
            style={styles.smallLogo} 
            resizeMode="contain"
          />
        ) : onLeftPress ? (
          <Ionicons name="arrow-back" size={24} color={transparent ? colors.text : colors.text} />
        ) : (
          <View style={styles.placeholder} />
        )}
      </TouchableOpacity>

      <Text
        style={[
          styles.title,
          {
            color: transparent ? colors.text : colors.text,
            fontSize: typography.fontSize.lg,
            fontWeight: typography.fontWeight.semibold,
          },
        ]}
        numberOfLines={1}
      >
        {title === "AiCentra Fitness" ? (
          <View style={styles.logoContainer}>
            <Image 
              source={require('../../../assets/aiCentraLogoNoText.png')} 
              style={[styles.logoImage, { marginTop: 5 }]} 
              resizeMode="contain"
            />
            <Text style={[styles.logoText, { color: colors.text, marginLeft: 10 }]}>
              AiCentra Fitness
            </Text>
          </View>
        ) : (
          title
        )}
      </Text>

      <TouchableOpacity
        style={styles.iconButton}
        onPress={onRightPress}
        disabled={!onRightPress}
      >
        {rightIcon ? (
          rightIcon
        ) : onRightPress ? (
          <Ionicons name="ellipsis-vertical" size={24} color={transparent ? colors.text : colors.text} />
        ) : (
          <View style={styles.placeholder} />
        )}
      </TouchableOpacity>
    </View>
  );

  if (gradient) {
    return (
      <LinearGradient
        colors={colors.gradients.cool}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[
          styles.header,
          { paddingTop: spacing[4], paddingBottom: spacing[1] },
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
          { paddingTop: spacing[4], paddingBottom: spacing[1] },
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
          backgroundColor: transparent ? 'transparent' : colors.background,
          paddingTop: spacing[4],  // Reduced from spacing[6]
          paddingBottom: spacing[1],  // Reduced from spacing[2]
          borderBottomWidth: 1,
          borderBottomColor: colors.border + '30',
        },
      ]}
    >
      {renderContent()}
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    width: '100%',
    paddingVertical: 0,  // Removed vertical padding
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
    paddingHorizontal: 12,
    height: 65,  // Increased height slightly to accommodate larger logo
  },
  title: {
    flex: 1,
    textAlign: 'center',
  },
  logoContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 5,  // Added padding to move logo down a bit
  },
  logoImage: {
    width: 45,
    height: 45,
  },
  logoText: {
    fontSize: 20,
    fontWeight: '600',
  },
  iconButton: {
    width: 56,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholder: {
    width: 24,
    height: 24,
  },
  smallLogo: {
    width: 42,
    height: 42,
  },
});

export default AppHeader;
