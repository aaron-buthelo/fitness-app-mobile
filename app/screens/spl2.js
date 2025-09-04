import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, StatusBar, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';

const SplashScreen = () => {
  const { colors } = useTheme();
  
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
    StatusBar.setBarStyle('light-content');
    if (Platform.OS === 'android') {
      StatusBar.setBackgroundColor(colors.primary);
      StatusBar.setTranslucent(false);
    }
    
    console.log("SplashScreen mounted");
    
    // Start animations
    Animated.sequence([
      // Fade in and scale up logo
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 800,
          easing: Easing.out(Easing.back(1.5)),
          useNativeDriver: true,
        }),
      ]),
      
      // Pulse animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.05,
            duration: 1000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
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
    };
  }, []);
  
  return (
    <View style={[styles.container, { backgroundColor: colors.primary }]}>
      <StatusBar backgroundColor={colors.primary} barStyle="light-content" />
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
          {/* Custom logo component with white background and primary color text */}
          <View style={[styles.logoCircle, { backgroundColor: colors.textInverse }]}>
            <Text style={[styles.logoText, { color: colors.primary }]}>AF</Text>
          </View>
        </Animated.View>
        
        <Animated.View style={{ opacity: fadeAnim }}>
          <Text style={[styles.appName, { color: colors.textInverse }]}>
            AiCentra Fitness
          </Text>
          <Text style={[styles.tagline, { color: colors.textInverse }]}>
            Your AI-powered fitness journey
          </Text>
        </Animated.View>
        
        <Animated.View style={styles.loadingContainer}>
          <Animated.View 
            style={[
              styles.loadingDot, 
              { 
                backgroundColor: colors.textInverse,
                opacity: dot1Opacity
              }
            ]} 
          />
          <Animated.View 
            style={[
              styles.loadingDot, 
              { 
                backgroundColor: colors.textInverse,
                opacity: dot2Opacity
              }
            ]} 
          />
          <Animated.View 
            style={[
              styles.loadingDot, 
              { 
                backgroundColor: colors.textInverse,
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
            color: `${colors.textInverse}CC`,
            opacity: fadeAnim 
          }
        ]}
      >
        Powered by AI
      </Animated.Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
  },
  logoContainer: {
    marginBottom: 24,
  },
  logoCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  logoText: {
    fontSize: 48,
    fontWeight: 'bold',
  },
  appName: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  tagline: {
    fontSize: 16,
    textAlign: 'center',
    opacity: 0.9,
  },
  loadingContainer: {
    flexDirection: 'row',
    marginTop: 40,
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
