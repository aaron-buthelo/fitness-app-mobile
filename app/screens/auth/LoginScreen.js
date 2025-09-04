import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import Logo from '../../components/Logo';
import { useTheme } from '../../context/ThemeContext';

const LoginScreen = () => {
  const { colors, typography, spacing, borderRadius } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  useEffect(() => {
    // Ensure proper StatusBar configuration for login screen
    StatusBar.setBarStyle('dark-content');
    if (Platform.OS === 'android') {
      StatusBar.setTranslucent(false);
      StatusBar.setBackgroundColor(colors.background);
    }
  }, []);
  
  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Missing Information', 'Please enter both email and password');
      return;
    }
    
    setIsLoading(true);
    
    try {
      // Simulate API call for login
      console.log('[LoginScreen] Simulating login process...');
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      console.log('[LoginScreen] Login successful');
      
      // Store authentication state
      await AsyncStorage.setItem('isLoggedIn', 'true');
      console.log('[LoginScreen] Auth state stored in AsyncStorage');
      
      // Update state in the parent component
      await AsyncStorage.setItem('forceUpdate', Date.now().toString());
      console.log('[LoginScreen] Force update timestamp set');
      
      // Try to navigate back to the root screen
      if (Platform.OS === 'web') {
        window.location.href = '/';
      } else {
        // For native, we'll use a global event to trigger a re-render
        if (global.updateAuthState) {
          console.log('[LoginScreen] Calling global update function');
          global.updateAuthState();
        } else {
          console.log('[LoginScreen] No global update function available');
          // As a fallback, try to force a re-render through AsyncStorage events
          AsyncStorage.setItem('lastLoginTime', Date.now().toString());
        }
      }
    } catch (error) {
      console.error('[LoginScreen] Login error:', error);
      Alert.alert('Login Error', 'An error occurred during login. Please try again.');
    } finally {
      console.log('[LoginScreen] Login process completed, setting loading to false');
      setIsLoading(false);
    }
  };
  
  const handleForgotPassword = () => {
    Alert.alert('Forgot Password', 'This feature will be implemented soon.');
  };
  
  const handleRegister = () => {
    Alert.alert('Register', 'This feature will be implemented soon.');
  };
  
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background, paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 0 }]}>
      <StatusBar 
        barStyle="dark-content" 
        backgroundColor={colors.background} 
        translucent={false} 
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoidView}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.logoContainer}>
            <Logo size={150} />
          </View>
          
          <View style={[styles.formContainer, { paddingHorizontal: spacing[6] }]}>
            <Text style={[styles.welcomeText, { 
              color: colors.text,
              fontSize: typography.fontSize.xl,
              fontWeight: typography.fontWeight.bold
            }]}>Welcome to AiCentra Fitness</Text>
            
            <View style={[styles.inputContainer, { marginBottom: spacing[6] }]}>
              <Text style={[styles.inputLabel, { 
                color: colors.text,
                fontSize: typography.fontSize.base,
                fontWeight: typography.fontWeight.semibold,
                marginBottom: spacing[2]
              }]}>Email</Text>
              <View style={[styles.inputWrapper, { 
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: borderRadius.lg,
                paddingHorizontal: spacing[4]
              }]}>
                <Ionicons name="mail-outline" size={20} color={colors.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { 
                    color: colors.text,
                    fontSize: typography.fontSize.base
                  }]}
                  placeholder="Enter your email"
                  placeholderTextColor={colors.textTertiary}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  returnKeyType="next"
                />
              </View>
            </View>
            
            <View style={[styles.inputContainer, { marginBottom: spacing[4] }]}>
              <Text style={[styles.inputLabel, { 
                color: colors.text,
                fontSize: typography.fontSize.base,
                fontWeight: typography.fontWeight.semibold,
                marginBottom: spacing[2]
              }]}>Password</Text>
              <View style={[styles.inputWrapper, { 
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: borderRadius.lg,
                paddingHorizontal: spacing[4]
              }]}>
                <Ionicons name="lock-closed-outline" size={20} color={colors.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { 
                    color: colors.text,
                    fontSize: typography.fontSize.base
                  }]}
                  placeholder="Enter your password"
                  placeholderTextColor={colors.textTertiary}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  returnKeyType="done"
                  onSubmitEditing={handleLogin}
                />
                <TouchableOpacity 
                  onPress={() => setShowPassword(!showPassword)}
                  style={styles.passwordToggle}
                >
                  <Ionicons 
                    name={showPassword ? "eye-off-outline" : "eye-outline"} 
                    size={20} 
                    color={colors.textSecondary} 
                  />
                </TouchableOpacity>
              </View>
            </View>
            
            <TouchableOpacity 
              style={[styles.forgotPasswordContainer, { marginBottom: spacing[6] }]}
              onPress={handleForgotPassword}
            >
              <Text style={[styles.forgotPasswordText, { 
                color: colors.primary,
                fontSize: typography.fontSize.base,
                fontWeight: typography.fontWeight.semibold
              }]}>Forgot Password?</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.signInButton, {
                backgroundColor: colors.primary,
                borderRadius: borderRadius.lg,
                height: 56,
                justifyContent: 'center',
                alignItems: 'center',
                marginBottom: spacing[4]
              }]}
              onPress={handleLogin}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color={colors.textInverse} />
              ) : (
                <Text style={{
                  color: colors.textInverse,
                  fontSize: typography.fontSize.base,
                  fontWeight: typography.fontWeight.bold
                }}>Sign In</Text>
              )}
            </TouchableOpacity>
            
            <View style={[styles.dividerContainer, { marginVertical: spacing[6] }]}>
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
              <Text style={[styles.dividerText, { 
                color: colors.textSecondary,
                paddingHorizontal: spacing[4],
                fontSize: typography.fontSize.base,
                fontWeight: typography.fontWeight.medium
              }]}>OR</Text>
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
            </View>
            
            <TouchableOpacity
              style={[styles.googleButton, {
                backgroundColor: colors.surface,
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: borderRadius.lg,
                height: 56,
                flexDirection: 'row',
                justifyContent: 'center',
                alignItems: 'center',
                marginBottom: spacing[6]
              }]}
              onPress={() => Alert.alert('Google Sign In', 'Google Sign In functionality will be implemented soon.')}
            >
              <Ionicons name="logo-google" size={20} color="#DB4437" style={{ marginRight: spacing[2] }} />
              <Text style={{
                color: colors.text,
                fontSize: typography.fontSize.base,
                fontWeight: typography.fontWeight.semibold
              }}>Sign In with Google</Text>
            </TouchableOpacity>
            
            <View style={styles.signupContainer}>
              <Text style={[styles.signupText, { 
                color: colors.textSecondary,
                fontSize: typography.fontSize.base
              }]}>Don't have an account? </Text>
              <TouchableOpacity onPress={handleRegister}>
                <Text style={[styles.signupLink, { 
                  color: colors.primary,
                  fontSize: typography.fontSize.base,
                  fontWeight: typography.fontWeight.bold
                }]}>Sign Up</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardAvoidView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 24,
  },
  logoContainer: {
    alignItems: 'center',
    marginTop: 40,
    marginBottom: 40,
  },
  formContainer: {
  },
  welcomeText: {
    marginBottom: 8,
  },
  instructionText: {
  },
  inputContainer: {
  },
  inputLabel: {
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    height: 56,
  },
  passwordToggle: {
    padding: 8,
  },
  forgotPasswordContainer: {
    alignItems: 'flex-end',
  },
  forgotPasswordText: {
  },
  signInButton: {
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  divider: {
    flex: 1,
    height: 1,
  },
  dividerText: {
  },
  googleButton: {
  },
  signupContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  signupText: {
  },
  signupLink: {
  },
});

export default LoginScreen;
