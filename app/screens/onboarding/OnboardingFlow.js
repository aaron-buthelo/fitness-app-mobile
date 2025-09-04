import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Animated,
  Dimensions,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Slider from '@react-native-community/slider';
import LottieView from 'lottie-react-native';
import { useTheme } from '../../context/ThemeContext';
import userService from '../../services/userService';

const { width } = Dimensions.get('window');

const OnboardingFlow = ({ navigation, route }) => {
  const { colors } = useTheme();
  const [currentStep, setCurrentStep] = useState(0);
  const [slideAnim] = useState(new Animated.Value(0));
  const [fadeAnim] = useState(new Animated.Value(1));
  const [userData, setUserData] = useState({
    name: '',
    primaryGoal: '',
    activityLevel: 3, // Scale of 1-5
    height: '',
    weight: '',
    preferredTime: 'morning',
    workoutDuration: 'medium',
  });
  
  // Goals options with icons and descriptions
  const goalOptions = [
    { id: 'strength', label: 'Get Stronger', icon: 'barbell', color: colors.workoutTypes.strength },
    { id: 'weight-loss', label: 'Lose Weight', icon: 'trending-down', color: colors.chart.blue },
    { id: 'health', label: 'Feel Healthier', icon: 'heart', color: colors.chart.red },
    { id: 'endurance', label: 'Build Endurance', icon: 'speedometer', color: colors.chart.orange },
    { id: 'event', label: 'Train for Event', icon: 'trophy', color: colors.chart.yellow },
  ];
  
  // Time preference options
  const timeOptions = [
    { id: 'morning', label: 'Early Bird', description: 'Morning workouts', icon: 'sunny' },
    { id: 'midday', label: 'Lunch Breaker', description: 'Midday energy boost', icon: 'partly-sunny' },
    { id: 'evening', label: 'Night Owl', description: 'Evening sessions', icon: 'moon' },
  ];
  
  // Duration options
  const durationOptions = [
    { id: 'short', label: 'Quick Hits', description: '15-20 min sessions', icon: 'flash' },
    { id: 'medium', label: 'Standard Session', description: '30-45 min workouts', icon: 'time' },
    { id: 'long', label: 'Full Power Hour', description: '60+ min training', icon: 'fitness' },
  ];
  
  // Activity level descriptions
  const getActivityDescription = (level) => {
    switch(Math.round(level)) {
      case 1: return "Netflix Marathon Pro";
      case 2: return "Occasional Walker";
      case 3: return "Weekend Warrior";
      case 4: return "Regular Exerciser";
      case 5: return "Gym is My Second Home";
      default: return "Weekend Warrior";
    }
  };
  
  // Handle next step transition
  const goToNextStep = () => {
    // Validate current step
    if (!validateCurrentStep()) {
      return;
    }
    
    // Animate transition
    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: -width,
        duration: 0,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setCurrentStep(currentStep + 1);
      slideAnim.setValue(width);
      
      Animated.sequence([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    });
  };
  
  // Handle previous step transition
  const goToPreviousStep = () => {
    if (currentStep === 0) return;
    
    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: width,
        duration: 0,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setCurrentStep(currentStep - 1);
      slideAnim.setValue(-width);
      
      Animated.sequence([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    });
  };
  
  // Validate current step input
  const validateCurrentStep = () => {
    switch (currentStep) {
      case 0: // Name
        if (!userData.name.trim()) {
          alert("Please tell us your name so we can personalize your experience!");
          return false;
        }
        return true;
      
      case 1: // Goal
        if (!userData.primaryGoal) {
          alert("Please select a fitness goal to help us customize your journey!");
          return false;
        }
        return true;
      
      case 3: // Height and Weight
        if (!userData.height || !userData.weight) {
          alert("Please enter both your height and weight for accurate tracking!");
          return false;
        }
        if (isNaN(parseFloat(userData.height)) || isNaN(parseFloat(userData.weight))) {
          alert("Please enter valid numbers for height and weight!");
          return false;
        }
        return true;
      
      default:
        return true;
    }
  };
  
  // Handle input changes
  const handleChange = (field, value) => {
    setUserData({
      ...userData,
      [field]: value,
    });
  };
  
  // Complete onboarding and save user data
  const completeOnboarding = async () => {
    try {
      // Calculate BMI
      const heightInMeters = parseFloat(userData.height) / 100;
      const weightInKg = parseFloat(userData.weight);
      const bmi = Math.round((weightInKg / (heightInMeters * heightInMeters)) * 10) / 10;
      
      // Map activity level to a secondary goal
      const activityToGoal = {
        1: "Improve Activity Level",
        2: "Build Consistency",
        3: "Increase Stamina",
        4: "Enhance Performance",
        5: "Maintain Fitness",
      };
      
      // Prepare user profile data
      const userProfile = {
        name: userData.name,
        email: '',
        profileImage: 'https://randomuser.me/api/portraits/lego/1.jpg',
        joinDate: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
        stats: {
          workouts: 0,
          calories: 0,
          hours: 0
        },
        goals: {
          primary: goalOptions.find(goal => goal.id === userData.primaryGoal)?.label || userData.primaryGoal,
          secondary: activityToGoal[Math.round(userData.activityLevel)]
        },
        preferences: {
          notifications: true,
          darkMode: false,
          units: 'metric',
          privacyMode: false,
          preferredTime: userData.preferredTime,
          workoutDuration: userData.workoutDuration
        },
        bodyMetrics: {
          height: parseFloat(userData.height),
          weight: parseFloat(userData.weight),
          bmi: bmi,
          bodyFat: 0 // Default as we don't collect this in onboarding
        }
      };
      
      // Save user profile
      await userService.saveUserProfile(userProfile);
      
      // Mark onboarding as completed
      await userService.completeOnboarding();
      
      // Navigate to Dashboard (first tab in TabNavigator)
      // Use global auth state setter to update authentication state
      global.setIsAuthenticated(true);
    } catch (error) {
      console.error('Error saving user profile:', error);
      alert('Something went wrong. Please try again.');
    }
  };
  
  // Render step content based on current step
  const renderStepContent = () => {
    switch (currentStep) {
      case 0: // Name input
        return (
          <View style={styles.stepContainer}>
            <Text style={[styles.questionText, { color: colors.text }]}>
              Hey there! Let's get your fitness journey started.
            </Text>
            <Text style={[styles.questionSubtext, { color: colors.textSecondary }]}>
              First things first, what should we call you?
            </Text>
            <TextInput
              style={[styles.input, { 
                backgroundColor: colors.surface, 
                borderColor: colors.border,
                color: colors.text
              }]}
              placeholder="Your awesome name"
              placeholderTextColor={colors.textTertiary}
              value={userData.name}
              onChangeText={(value) => handleChange('name', value)}
              autoFocus
            />
          </View>
        );
      
      case 1: // Goal selection
        return (
          <View style={styles.stepContainer}>
            <Text style={[styles.questionText, { color: colors.text }]}>
              Great to meet you, {userData.name}!
            </Text>
            <Text style={[styles.questionSubtext, { color: colors.textSecondary }]}>
              What brings you here today?
            </Text>
            <View style={styles.goalsContainer}>
              {goalOptions.map((goal) => (
                <TouchableOpacity
                  key={goal.id}
                  style={[
                    styles.goalCard,
                    { borderColor: colors.border },
                    userData.primaryGoal === goal.id && [styles.goalCardSelected, { borderColor: goal.color }]
                  ]}
                  onPress={() => handleChange('primaryGoal', goal.id)}
                >
                  <View style={[styles.goalIconContainer, { backgroundColor: goal.color + '20' }]}>
                    <Ionicons name={goal.icon} size={28} color={goal.color} />
                  </View>
                  <Text style={[styles.goalText, { color: colors.text }]}>{goal.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );
      
      case 2: // Activity level
        return (
          <View style={styles.stepContainer}>
            <Text style={[styles.questionText, { color: colors.text }]}>
              How would you describe your relationship with fitness so far?
            </Text>
            <View style={styles.activityContainer}>
              <Text style={[styles.activityLabel, { color: colors.text }]}>
                {getActivityDescription(userData.activityLevel)}
              </Text>
              <Slider
                style={styles.slider}
                minimumValue={1}
                maximumValue={5}
                step={1}
                value={userData.activityLevel}
                onValueChange={(value) => handleChange('activityLevel', value)}
                minimumTrackTintColor={colors.primary}
                maximumTrackTintColor={colors.border}
                thumbTintColor={colors.primary}
              />
              <View style={styles.sliderLabels}>
                <Text style={[styles.sliderLabel, { color: colors.textSecondary }]}>Beginner</Text>
                <Text style={[styles.sliderLabel, { color: colors.textSecondary }]}>Advanced</Text>
              </View>
            </View>
          </View>
        );
      
      case 3: // Height and weight
        return (
          <View style={styles.stepContainer}>
            <Text style={[styles.questionText, { color: colors.text }]}>
              Let's get to know your starting point.
            </Text>
            <Text style={[styles.questionSubtext, { color: colors.textSecondary }]}>
              No judgment here - just data to track your amazing progress!
            </Text>
            
            <View style={styles.metricsContainer}>
              <View style={styles.metricInputContainer}>
                <Text style={[styles.metricLabel, { color: colors.text }]}>
                  How far are you from the clouds?
                </Text>
                <View style={styles.metricInputWrapper}>
                  <TextInput
                    style={[styles.metricInput, { 
                      backgroundColor: colors.surface, 
                      borderColor: colors.border,
                      color: colors.text
                    }]}
                    placeholder="Height"
                    placeholderTextColor={colors.textTertiary}
                    value={userData.height}
                    onChangeText={(value) => handleChange('height', value)}
                    keyboardType="numeric"
                  />
                  <Text style={[styles.metricUnit, { color: colors.textSecondary }]}>cm</Text>
                </View>
              </View>
              
              <View style={styles.metricInputContainer}>
                <Text style={[styles.metricLabel, { color: colors.text }]}>
                  Just a number that we'll be changing together!
                </Text>
                <View style={styles.metricInputWrapper}>
                  <TextInput
                    style={[styles.metricInput, { 
                      backgroundColor: colors.surface, 
                      borderColor: colors.border,
                      color: colors.text
                    }]}
                    placeholder="Weight"
                    placeholderTextColor={colors.textTertiary}
                    value={userData.weight}
                    onChangeText={(value) => handleChange('weight', value)}
                    keyboardType="numeric"
                  />
                  <Text style={[styles.metricUnit, { color: colors.textSecondary }]}>kg</Text>
                </View>
              </View>
            </View>
          </View>
        );
      
      case 4: // Workout preferences - time
        return (
          <View style={styles.stepContainer}>
            <Text style={[styles.questionText, { color: colors.text }]}>
              When do you feel most energized to move?
            </Text>
            <View style={styles.preferencesContainer}>
              {timeOptions.map((option) => (
                <TouchableOpacity
                  key={option.id}
                  style={[
                    styles.preferenceCard,
                    { borderColor: colors.border },
                    userData.preferredTime === option.id && [styles.preferenceCardSelected, { borderColor: colors.primary }]
                  ]}
                  onPress={() => handleChange('preferredTime', option.id)}
                >
                  <View style={[styles.preferenceIconContainer, { 
                    backgroundColor: userData.preferredTime === option.id ? colors.primary : colors.surfaceVariant 
                  }]}>
                    <Ionicons 
                      name={option.icon} 
                      size={24} 
                      color={userData.preferredTime === option.id ? colors.textInverse : colors.textSecondary} 
                    />
                  </View>
                  <View style={styles.preferenceTextContainer}>
                    <Text style={[styles.preferenceTitle, { color: colors.text }]}>{option.label}</Text>
                    <Text style={[styles.preferenceDescription, { color: colors.textSecondary }]}>
                      {option.description}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );
      
      case 5: // Workout preferences - duration
        return (
          <View style={styles.stepContainer}>
            <Text style={[styles.questionText, { color: colors.text }]}>
              How long can you typically dedicate to workouts?
            </Text>
            <View style={styles.preferencesContainer}>
              {durationOptions.map((option) => (
                <TouchableOpacity
                  key={option.id}
                  style={[
                    styles.preferenceCard,
                    { borderColor: colors.border },
                    userData.workoutDuration === option.id && [styles.preferenceCardSelected, { borderColor: colors.primary }]
                  ]}
                  onPress={() => handleChange('workoutDuration', option.id)}
                >
                  <View style={[styles.preferenceIconContainer, { 
                    backgroundColor: userData.workoutDuration === option.id ? colors.primary : colors.surfaceVariant 
                  }]}>
                    <Ionicons 
                      name={option.icon} 
                      size={24} 
                      color={userData.workoutDuration === option.id ? colors.textInverse : colors.textSecondary} 
                    />
                  </View>
                  <View style={styles.preferenceTextContainer}>
                    <Text style={[styles.preferenceTitle, { color: colors.text }]}>{option.label}</Text>
                    <Text style={[styles.preferenceDescription, { color: colors.textSecondary }]}>
                      {option.description}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );
      
      case 6: // Celebration screen
        return (
          <View style={styles.celebrationContainer}>
            <Text style={[styles.celebrationTitle, { color: colors.text }]}>
              You're all set, {userData.name}!
            </Text>
            <Text style={[styles.celebrationText, { color: colors.textSecondary }]}>
              Your fitness adventure begins now. We've created a personalized plan based on your goals.
            </Text>
            <View style={styles.lottieContainer}>
              {/* Lottie animation would go here */}
              <View style={[styles.celebrationIcon, { backgroundColor: colors.primary + '20' }]}>
                <Ionicons name="checkmark-circle" size={80} color={colors.primary} />
              </View>
            </View>
            <TouchableOpacity
              style={[styles.getStartedButton, { backgroundColor: colors.primary }]}
              onPress={completeOnboarding}
            >
              <Text style={[styles.getStartedText, { color: colors.textInverse }]}>
                Let's Get Started!
              </Text>
            </TouchableOpacity>
          </View>
        );
      
      default:
        return null;
    }
  };
  
  return (
    <KeyboardAvoidingView 
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 40 : 0}
    >
      {/* Progress bar */}
      <View style={styles.progressContainer}>
        <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
          <View 
            style={[
              styles.progressFill, 
              { 
                backgroundColor: colors.primary,
                width: `${(currentStep / 6) * 100}%`
              }
            ]} 
          />
        </View>
      </View>
      
      {/* Step content */}
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Animated.View 
          style={[
            styles.animatedContainer,
            {
              transform: [{ translateX: slideAnim }],
              opacity: fadeAnim,
            },
          ]}
        >
          {renderStepContent()}
        </Animated.View>
      </ScrollView>
      
      {/* Navigation buttons */}
      {currentStep < 6 && (
        <View style={styles.buttonsContainer}>
          {currentStep > 0 && (
            <TouchableOpacity
              style={[styles.backButton, { borderColor: colors.border }]}
              onPress={goToPreviousStep}
            >
              <Ionicons name="arrow-back" size={24} color={colors.textSecondary} />
            </TouchableOpacity>
          )}
          
          <TouchableOpacity
            style={[styles.nextButton, { backgroundColor: colors.primary }]}
            onPress={goToNextStep}
          >
            <Text style={[styles.nextButtonText, { color: colors.textInverse }]}>
              {currentStep === 5 ? 'Finish' : 'Next'}
            </Text>
            <Ionicons name="arrow-forward" size={24} color={colors.textInverse} />
          </TouchableOpacity>
        </View>
      )}
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  progressContainer: {
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  progressBar: {
    height: 6,
    borderRadius: 3,
    width: '100%',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
  },
  animatedContainer: {
    flex: 1,
    width: '100%',
  },
  stepContainer: {
    flex: 1,
    paddingVertical: 20,
  },
  questionText: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 12,
  },
  questionSubtext: {
    fontSize: 16,
    marginBottom: 24,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 18,
    marginTop: 8,
  },
  goalsContainer: {
    marginTop: 16,
  },
  goalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderWidth: 1,
    borderRadius: 12,
    marginBottom: 12,
  },
  goalCardSelected: {
    borderWidth: 2,
  },
  goalIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  goalText: {
    fontSize: 18,
    fontWeight: '500',
  },
  activityContainer: {
    marginTop: 24,
    alignItems: 'center',
  },
  activityLabel: {
    fontSize: 22,
    fontWeight: '600',
    marginBottom: 24,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  sliderLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 10,
  },
  sliderLabel: {
    fontSize: 14,
  },
  metricsContainer: {
    marginTop: 16,
  },
  metricInputContainer: {
    marginBottom: 24,
  },
  metricLabel: {
    fontSize: 16,
    marginBottom: 12,
  },
  metricInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metricInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 18,
  },
  metricUnit: {
    fontSize: 18,
    marginLeft: 12,
  },
  preferencesContainer: {
    marginTop: 16,
  },
  preferenceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderWidth: 1,
    borderRadius: 12,
    marginBottom: 12,
  },
  preferenceCardSelected: {
    borderWidth: 2,
  },
  preferenceIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  preferenceTextContainer: {
    flex: 1,
  },
  preferenceTitle: {
    fontSize: 18,
    fontWeight: '500',
    marginBottom: 4,
  },
  preferenceDescription: {
    fontSize: 14,
  },
  celebrationContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  celebrationTitle: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 16,
    textAlign: 'center',
  },
  celebrationText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 32,
    paddingHorizontal: 20,
  },
  lottieContainer: {
    height: 200,
    marginBottom: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  celebrationIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  getStartedButton: {
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 30,
  },
  getStartedText: {
    fontSize: 18,
    fontWeight: '600',
  },
  buttonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  backButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 30,
    flex: 1,
    marginLeft: 16,
  },
  nextButtonText: {
    fontSize: 18,
    fontWeight: '600',
    marginRight: 8,
  },
});

export default OnboardingFlow;
