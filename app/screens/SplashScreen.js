import React, { useEffect, useRef } from 'react';
import { View, Image, StyleSheet, StatusBar, Platform, Animated, Easing, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../context/ThemeContext';

const SplashScreen = () => {
  const { colors } = useTheme();
  const { width, height } = Dimensions.get('window');
  
  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  
  // Loading dots animation
  const dot1Opacity = useRef(new Animated.Value(0.3)).current;
  const dot2Opacity = useRef(new Animated.Value(0.3)).current;
  const dot3Opacity = useRef(new Animated.Value(0.3)).current;
  
  useEffect(() => {
    // Configure status bar for splash screen
    StatusBar.setBarStyle('dark-content');
    
    if (Platform.OS === 'android') {
      StatusBar.setBackgroundColor('transparent');
      StatusBar.setTranslucent(true);
      
      // For Android, try to make the navigation bar transparent or match the background
      try {
        const { NativeModules } = require('react-native');
        const { NavigationBarColor } = NativeModules;
        if (NavigationBarColor) {
          NavigationBarColor.setColor('#FFFFFF', true);
        }
      } catch (e) {
        console.log('Error setting navigation bar color:', e);
      }
    }
    
    console.log("SplashScreen mounted");
    
    // Start animations
    Animated.sequence([
      // Fade in and scale up logo
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 1000,
          easing: Easing.out(Easing.back(1.2)),
          useNativeDriver: true,
        }),
      ]),
      
      // Pulse animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.05,
            duration: 1200,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1200,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
        { iterations: 2 }
      ),
    ]).start();
    
    // Animate loading dots
    Animated.loop(
      Animated.sequence([
        // First dot
        Animated.sequence([
          Animated.timing(dot1Opacity, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.timing(dot1Opacity, {
            toValue: 0.3,
            duration: 400,
            useNativeDriver: true,
          }),
        ]),
        // Second dot
        Animated.sequence([
          Animated.timing(dot2Opacity, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.timing(dot2Opacity, {
            toValue: 0.3,
            duration: 400,
            useNativeDriver: true,
          }),
        ]),
        // Third dot
        Animated.sequence([
          Animated.timing(dot3Opacity, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.timing(dot3Opacity, {
            toValue: 0.3,
            duration: 400,
            useNativeDriver: true,
          }),
        ]),
      ])
    ).start();
    
    return () => {
      console.log("SplashScreen unmounted");
      
      // Reset StatusBar settings
      if (Platform.OS === 'android') {
        StatusBar.setTranslucent(false);
        StatusBar.setBackgroundColor(colors.background);
      }
      StatusBar.setBarStyle('dark-content');
      
      // Reset navigation bar color when component unmounts
      if (Platform.OS === 'android') {
        try {
          const { NativeModules } = require('react-native');
          const { NavigationBarColor } = NativeModules;
          if (NavigationBarColor) {
            NavigationBarColor.setColor('#FFFFFF', true);
          }
        } catch (e) {
          console.log('Error resetting navigation bar color:', e);
        }
      }
    };
  }, []);
  
  return (
    <View style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" barStyle="dark-content" />
      <LinearGradient
        colors={['#FFFFFF', '#F5F5F5']}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {/* Background design elements */}
        <Animated.View 
          style={[
            styles.backgroundCircle, 
            { 
              opacity: fadeAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0, 0.05]
              }),
              transform: [
                { scale: fadeAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, 1]
                })}
              ]
            }
          ]}
        />
        
        <Animated.View 
          style={[
            styles.backgroundCircle2, 
            { 
              opacity: fadeAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0, 0.05]
              }),
              transform: [
                { scale: fadeAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, 1]
                })}
              ]
            }
          ]}
        />
        
        <View style={styles.content}>
          <Animated.View
            style={[
              styles.logoContainer,
              {
                opacity: fadeAnim,
                transform: [
                  { scale: Animated.multiply(scaleAnim, pulseAnim) }
                ],
              },
            ]}
          >
            {/* Use the actual logo from assets */}
            <Image 
              source={require('../../assets/aiCentraLogo.png')} 
              style={styles.logo}
              resizeMode="contain"
            />
          </Animated.View>
          
          <Animated.View 
            style={[
              styles.loadingContainer,
              { opacity: fadeAnim }
            ]}
          >
            <Animated.View 
              style={[
                styles.loadingDot, 
                { 
                  backgroundColor: '#333333',
                  opacity: dot1Opacity
                }
              ]} 
            />
            <Animated.View 
              style={[
                styles.loadingDot, 
                { 
                  backgroundColor: '#333333',
                  opacity: dot2Opacity
                }
              ]} 
            />
            <Animated.View 
              style={[
                styles.loadingDot, 
                { 
                  backgroundColor: '#333333',
                  opacity: dot3Opacity
                }
              ]} 
            />
          </Animated.View>
        </View>
        
        <Animated.Text 
          style={[
            styles.poweredBy, 
            { 
              color: '#666666',
              opacity: fadeAnim 
            }
          ]}
        >
          Powered by AI
        </Animated.Text>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    height: '100%',
  },
  backgroundCircle: {
    position: 'absolute',
    width: 500,
    height: 500,
    borderRadius: 250,
    backgroundColor: '#000000',
    top: -100,
    right: -100,
  },
  backgroundCircle2: {
    position: 'absolute',
    width: 400,
    height: 400,
    borderRadius: 200,
    backgroundColor: '#000000',
    bottom: -50,
    left: -100,
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoContainer: {
    marginBottom: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 180,
    height: 180,
  },
  loadingContainer: {
    flexDirection: 'row',
    marginTop: 20,
  },
  loadingDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginHorizontal: 4,
  },
  poweredBy: {
    position: 'absolute',
    bottom: 40,
    fontSize: 14,
    fontWeight: '500',
  },
});

export default SplashScreen;
