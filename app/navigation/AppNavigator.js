import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React, { useEffect, useState } from 'react';
import {
  Platform,
  StatusBar,
  StyleSheet,
  View
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { navigationRef } from './navigationRef';

// Auth Screens
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import ResetPasswordScreen from '../screens/auth/ResetPasswordScreen';
import OnboardingFlow from '../screens/onboarding/OnboardingFlow';
import SplashScreen from '../screens/SplashScreen';

// Main App Screens
import AICoachScreen from '../screens/ai/AICoachScreen';
import { BodyMetricsCalendarScreen } from '../screens/bodymetrics';
import BodyMetricsScreen from '../screens/bodymetrics/BodyMetricsScreen';
import DashboardScreen from '../screens/dashboard/DashboardScreen';
import DevicesScreen from '../screens/devices/DevicesScreen';
import ExerciseDetailScreen from '../screens/exercises/ExerciseDetailScreen';
import ExerciseListScreen from '../screens/exercises/ExerciseListScreen';
import MuscleGroupsScreen from '../screens/exercises/MuscleGroupsScreen';
import AddMealScreen from '../screens/nutrition/AddMealScreen';
import MealDetailsScreen from '../screens/nutrition/MealDetailsScreen';
import NutritionScreen from '../screens/nutrition/NutritionScreen';
import PredictiveAnalysisScreen from '../screens/PredictiveAnalysisScreen';
import EditProfileScreen from '../screens/profile/EditProfileScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import ProgressScreen from '../screens/progress/ProgressScreen';
import AddWellnessDataScreen from '../screens/wellness/AddWellnessDataScreen';
import WellnessScreen from '../screens/wellness/WellnessScreen';
import AddWorkoutScreen from '../screens/workouts/AddWorkoutScreen';
import WorkoutDetailsScreen from '../screens/workouts/WorkoutDetailsScreen';
import WorkoutsScreen from '../screens/workouts/WorkoutsScreen';

// Plans Screens
import PlanDetailsScreen from '../screens/plans/PlanDetailsScreen';
import PlanEnrollmentScreen from '../screens/plans/PlanEnrollmentScreen';
import WorkoutPlansScreen from '../screens/plans/WorkoutPlansScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Auth Navigator
const AuthNavigator = () => {
  const { colors } = useTheme();
  
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
      <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
    </Stack.Navigator>
  );
};

// Main Tab Navigator
const TabNavigator = () => {
  const { colors, spacing, borderRadius, isDarkMode } = useTheme();
  
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Dashboard') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Workouts') {
            iconName = focused ? 'barbell' : 'barbell-outline';
          } else if (route.name === 'Nutrition') {
            iconName = focused ? 'restaurant' : 'restaurant-outline';
          } else if (route.name === 'Wellness') {
            iconName = focused ? 'heart' : 'heart-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          }

          return <Ionicons name={iconName} size={24} color={color} />;
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopWidth: 1,
          borderTopColor: colors.border,
          height: 60,  // Further decreased height
          paddingBottom: 6,  // Even less padding at the bottom
          paddingTop: 6,
          shadowColor: colors.shadow,
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.1,
          shadowRadius: 8,
          elevation: 8,
          borderTopLeftRadius: borderRadius.xl,
          borderTopRightRadius: borderRadius.xl,
        },
        tabBarItemStyle: {
          padding: spacing[1],
          height: 44,  // Further decreased height
          paddingBottom: 2,  // Minimal padding
        },
        tabBarShowLabel: true,
        tabBarLabelStyle: {
          fontSize: 9,  // Slightly smaller font
          fontWeight: '500',
          marginTop: 0,
          marginBottom: 1,  // Minimal margin
        },
        tabBarBackground: () => (
          <View style={[styles.tabBarBackground, { backgroundColor: colors.surface }]} />
        ),
      })}
      sceneContainerStyle={{ backgroundColor: colors.background }}
    >
      <Tab.Screen 
        name="Dashboard" 
        component={DashboardScreen}
        options={{
          tabBarLabel: 'Home'
        }}
      />
      <Tab.Screen name="Workouts" component={WorkoutsScreen} />
      <Tab.Screen name="Nutrition" component={NutritionScreen} />
      <Tab.Screen name="Wellness" component={WellnessScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
};

// Main App Navigator
const AppNavigator = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false); // Set to false to show login screen first
  const { colors, fonts, isDarkMode } = useTheme();
  
  // Make setIsAuthenticated available globally for login/logout
  global.setIsAuthenticated = setIsAuthenticated;
  
  // Make RootNavigation available globally
  global.RootNavigation = { navigate, reset, goBack };
  
  function navigate(name, params) {
    if (navigationRef.current) {
      navigationRef.current.navigate(name, params);
    } else {
      console.log(`Navigation to ${name} failed - navigator not mounted`);
    }
  }
  
  function reset(state) {
    if (navigationRef.current) {
      navigationRef.current.reset(state);
    } else {
      console.log('Navigation reset failed - navigator not mounted');
    }
  }
  
  function goBack() {
    if (navigationRef.current) {
      navigationRef.current.goBack();
    } else {
      console.log('Navigation goBack failed - navigator not mounted');
    }
  }

  // Check if user has completed onboarding and is logged in
  useEffect(() => {
    // Reset StatusBar configuration for main app
    StatusBar.setBarStyle('dark-content');
    if (Platform.OS === 'android') {
      StatusBar.setTranslucent(false);
      StatusBar.setBackgroundColor(colors.background);
    }
    
    const checkStatus = async () => {
      try {
        // Show splash screen first
        setIsLoading(true);
        
        // Wait for splash screen duration
        await new Promise(resolve => setTimeout(resolve, 3000));
        
        // Check if user is logged in
        const loginState = await AsyncStorage.getItem('isLoggedIn');
        console.log('[AppNavigator] Login state:', loginState);
        setIsAuthenticated(loginState === 'true');
        setIsLoading(false);
      } catch (error) {
        console.error('[AppNavigator] Error checking status:', error);
        setIsLoading(false);
      }
    };
    
    checkStatus();
    
    // Listen for changes to login state
    const interval = setInterval(async () => {
      try {
        const loginState = await AsyncStorage.getItem('isLoggedIn');
        if (loginState === 'true' && !isAuthenticated) {
          console.log('[AppNavigator] Login state changed to true');
          setIsAuthenticated(true);
        } else if (loginState !== 'true' && isAuthenticated) {
          console.log('[AppNavigator] Login state changed to false');
          setIsAuthenticated(false);
        }
      } catch (error) {
        console.error('[AppNavigator] Error checking login state:', error);
      }
    }, 1000);
    
    return () => clearInterval(interval);
  }, [isAuthenticated]);

  const navigationTheme = {
    dark: isDarkMode,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
      notification: colors.primary,
    },
    fonts: {
      regular: {
        fontFamily: 'System',
        fontWeight: '400',
      },
      medium: {
        fontFamily: 'System',
        fontWeight: '500',
      },
      light: {
        fontFamily: 'System',
        fontWeight: '300',
      },
      thin: {
        fontFamily: 'System',
        fontWeight: '100',
      },
    },
  };

  // Create separate navigators for auth and main app flows
  const renderNavigator = () => {
    if (isLoading) {
      // Show splash screen while loading
      return <SplashScreen />;
    } else if (!isAuthenticated) {
      return (
        <Stack.Navigator
          screenOptions={{
            headerShown: false,
            contentStyle: {
              backgroundColor: colors.background,
            },
          }}
        >
          <Stack.Screen name="Auth" component={AuthNavigator} />
          <Stack.Screen name="Onboarding" component={OnboardingFlow} />
        </Stack.Navigator>
      );
    } else {
      return (
        <Stack.Navigator
          screenOptions={{
            headerShown: false,
            contentStyle: {
              backgroundColor: colors.background,
            },
          }}
        >
          <Stack.Screen name="MainApp" component={TabNavigator} />
          <Stack.Screen name="WorkoutDetails" component={WorkoutDetailsScreen} />
          <Stack.Screen name="AddWorkout" component={AddWorkoutScreen} />
          <Stack.Screen name="MealDetails" component={MealDetailsScreen} />
          <Stack.Screen name="AddMeal" component={AddMealScreen} />
          <Stack.Screen name="EditProfile" component={EditProfileScreen} />
          <Stack.Screen name="AICoach" component={AICoachScreen} />
          <Stack.Screen name="Devices" component={DevicesScreen} />
          <Stack.Screen name="Progress" component={ProgressScreen} />
          <Stack.Screen name="BodyMetrics" component={BodyMetricsScreen} />
          <Stack.Screen name="BodyMetricsCalendar" component={BodyMetricsCalendarScreen} />
          <Stack.Screen name="Predictions" component={PredictiveAnalysisScreen} />
          <Stack.Screen name="AddWellnessData" component={AddWellnessDataScreen} />
          {/* Plans Screens */}
          <Stack.Screen name="Plans" component={WorkoutPlansScreen} />
          <Stack.Screen name="PlanDetails" component={PlanDetailsScreen} />
          <Stack.Screen name="PlanEnrollment" component={PlanEnrollmentScreen} />
          <Stack.Screen name="MuscleGroups" component={MuscleGroupsScreen} />
          <Stack.Screen name="ExerciseList" component={ExerciseListScreen} />
          <Stack.Screen name="ExerciseDetail" component={ExerciseDetailScreen} />
        </Stack.Navigator>
      );
    }  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <NavigationContainer 
        ref={navigationRef}
        theme={navigationTheme}
        style={{ backgroundColor: colors.background }}
      >
        {renderNavigator()}
      </NavigationContainer>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  tabBarBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  }
});

export default AppNavigator;

