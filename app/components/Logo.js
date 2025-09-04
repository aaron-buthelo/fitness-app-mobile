import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';

/**
 * App Logo Component
 * 
 * @param {Object} props
 * @param {number} [props.size=80] - Size of the logo
 * @param {boolean} [props.showText=true] - Whether to show the app name text
 * @param {string} [props.textPosition='below'] - Position of text ('below' or 'right')
 * @param {Object} [props.style] - Additional style for the container
 */
const Logo = ({ 
  size = 80, 
  showText = true, 
  textPosition = 'below',
  style 
}) => {
  const { colors } = useTheme();
  
  const logoSize = {
    width: size,
    height: size,
  };
  
  return (
    <View style={[
      styles.container, 
      textPosition === 'right' && styles.containerRow,
      style
    ]}>
      <Image
        source={require('../../assets/aiCentraLogo.png')}
        style={[styles.logoImage, logoSize]}
        resizeMode="contain"
      />
      
      {/* {showText && (
        <View style={[
          styles.textContainer,
          textPosition === 'right' && styles.textContainerRight
        ]}>
          <Text style={[
            styles.appName, 
            { 
              color: colors.text,
              fontSize: size * 0.14
            }
          ]}>
            Welcome to AiCentra Fitness
          </Text>
          <Text style={[
            styles.appTagline, 
            { 
              color: colors.primary,
              fontSize: size * 0.2
            }
          ]}>
          </Text>
        </View>
      )} */}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  containerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoImage: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 6,
  },
  textContainer: {
    marginTop: 12,
    alignItems: 'center',
  },
  textContainerRight: {
    marginLeft: 16,
    marginTop: 0,
    alignItems: 'flex-start',
  },
  appName: {
    fontWeight: 'bold',
  },
  appTagline: {
    fontWeight: '600',
  },
});

export default Logo;
