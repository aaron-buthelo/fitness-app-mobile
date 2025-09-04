import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { getWorkoutPlanById } from '../../services/planService';

const PlanDetailsScreen = ({ route }) => {
  const { planId } = route.params;
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const { colors, spacing, borderRadius, shadows } = useTheme();
  const navigation = useNavigation();
  
  useEffect(() => {
    fetchPlanDetails();
  }, [planId]);
  
  const fetchPlanDetails = async () => {
    try {
      setLoading(true);
      const fetchedPlan = await getWorkoutPlanById(planId);
      setPlan(fetchedPlan);
    } catch (error) {
      console.error('Error fetching plan details:', error);
      Alert.alert('Error', 'Failed to load plan details. Please try again.');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };
  
  const handleEnroll = () => {
    navigation.navigate('PlanEnrollment', { planId: planId });
  };
  
  // Helper function to capitalize first letter
  const capitalizeFirstLetter = (string) => {
    return string.charAt(0).toUpperCase() + string.slice(1);
  };
  
  // Helper function to get color based on difficulty
  const getDifficultyColor = (difficulty) => {
    switch (difficulty.toLowerCase()) {
      case 'beginner':
        return colors.success;
      case 'intermediate':
        return colors.warning;
      case 'advanced':
        return colors.error;
      default:
        return colors.primary;
    }
  };
  
  if (loading) {
    return (
      <SafeAreaView style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{ color: colors.textSecondary, marginTop: spacing[2] }}>Loading plan details...</Text>
      </SafeAreaView>
    );
  }
  
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header with back button */}
        <View style={[styles.header, { paddingHorizontal: spacing[4], paddingTop: spacing[4] }]}>
          <TouchableOpacity 
            style={[styles.backButton, { 
              backgroundColor: colors.surface,
              borderRadius: borderRadius.full,
              ...shadows.sm
            }]}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>
        
        {/* Plan cover image */}
        <View style={[styles.coverImageContainer, { marginTop: spacing[4] }]}>
          <Image
            source={{ uri: plan.coverImage }}
            style={styles.coverImage}
            defaultSource={require('../../../assets/images/icon.png')}
          />
          <View style={[styles.difficultyBadge, { 
            backgroundColor: getDifficultyColor(plan.difficulty),
            borderRadius: borderRadius.full
          }]}>
            <Text style={[styles.difficultyText, { color: colors.textInverse }]}>
              {capitalizeFirstLetter(plan.difficulty)}
            </Text>
          </View>
        </View>
        
        {/* Plan content */}
        <View style={[styles.content, { padding: spacing[4] }]}>
          <Text style={[styles.planName, { 
            color: colors.text,
            fontSize: 24,
            fontWeight: '700',
            marginBottom: spacing[2]
          }]}>
            {plan.name}
          </Text>
          
          <View style={[styles.metaContainer, { marginBottom: spacing[4] }]}>
            <View style={styles.metaItem}>
              <Ionicons name="calendar-outline" size={18} color={colors.primary} style={{ marginRight: 4 }} />
              <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                {plan.duration.weeks} weeks
              </Text>
            </View>
            
            <View style={styles.metaItem}>
              <Ionicons name="barbell-outline" size={18} color={colors.primary} style={{ marginRight: 4 }} />
              <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                {plan.duration.daysPerWeek}x per week
              </Text>
            </View>
            
            <View style={styles.metaItem}>
              <Ionicons name="time-outline" size={18} color={colors.primary} style={{ marginRight: 4 }} />
              <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                ~{Math.round(plan.duration.totalMinutes / plan.duration.weeks / plan.duration.daysPerWeek)} min/workout
              </Text>
            </View>
          </View>
          
          <Text style={[styles.sectionTitle, { 
            color: colors.text,
            fontSize: 18,
            fontWeight: '600',
            marginBottom: spacing[2]
          }]}>
            Overview
          </Text>
          
          <Text style={[styles.description, { 
            color: colors.textSecondary,
            fontSize: 16,
            lineHeight: 24,
            marginBottom: spacing[4]
          }]}>
            {plan.description}
          </Text>
          
          <Text style={[styles.sectionTitle, { 
            color: colors.text,
            fontSize: 18,
            fontWeight: '600',
            marginBottom: spacing[2]
          }]}>
            Equipment Needed
          </Text>
          
          <View style={[styles.equipmentList, { marginBottom: spacing[4] }]}>
            {plan.equipment.map((item, index) => (
              <View key={index} style={[styles.equipmentItem, { 
                flexDirection: 'row',
                alignItems: 'center',
                marginBottom: spacing[2]
              }]}>
                <Ionicons name="checkmark-circle" size={20} color={colors.success} style={{ marginRight: spacing[2] }} />
                <Text style={[styles.equipmentText, { color: colors.text }]}>{item}</Text>
              </View>
            ))}
          </View>
          
          <Text style={[styles.sectionTitle, { 
            color: colors.text,
            fontSize: 18,
            fontWeight: '600',
            marginBottom: spacing[2]
          }]}>
            Sample Workout
          </Text>
          
          {plan.workoutTemplates && plan.workoutTemplates.length > 0 && (
            <View style={[styles.sampleWorkout, { 
              backgroundColor: colors.surfaceVariant,
              borderRadius: borderRadius.lg,
              padding: spacing[4],
              marginBottom: spacing[4]
            }]}>
              <Text style={[styles.workoutName, { 
                color: colors.text,
                fontSize: 16,
                fontWeight: '600',
                marginBottom: spacing[2]
              }]}>
                {plan.workoutTemplates[0].name}
              </Text>
              
              <View style={[styles.workoutMeta, { marginBottom: spacing[3] }]}>
                <View style={styles.workoutMetaItem}>
                  <Ionicons name="time-outline" size={16} color={colors.primary} style={{ marginRight: 4 }} />
                  <Text style={[styles.workoutMetaText, { color: colors.textSecondary }]}>
                    {plan.workoutTemplates[0].duration} min
                  </Text>
                </View>
                
                <View style={styles.workoutMetaItem}>
                  <Ionicons name="flame-outline" size={16} color={colors.primary} style={{ marginRight: 4 }} />
                  <Text style={[styles.workoutMetaText, { color: colors.textSecondary }]}>
                    ~{plan.workoutTemplates[0].calories} cal
                  </Text>
                </View>
              </View>
              
              {plan.workoutTemplates[0].exercises.map((exercise, index) => (
                <View key={index} style={[styles.exerciseItem, { 
                  borderBottomWidth: index < plan.workoutTemplates[0].exercises.length - 1 ? 1 : 0,
                  borderBottomColor: colors.border,
                  paddingVertical: spacing[2]
                }]}>
                  <Text style={[styles.exerciseName, { color: colors.text }]}>
                    {exercise.name}
                  </Text>
                  <Text style={[styles.exerciseDetails, { color: colors.textSecondary }]}>
                    {exercise.sets} sets × {exercise.reps} reps
                  </Text>
                </View>
              ))}
            </View>
          )}
          
          <TouchableOpacity
            style={[styles.enrollButton, { 
              backgroundColor: colors.primary,
              borderRadius: borderRadius.lg,
              paddingVertical: spacing[4],
              alignItems: 'center',
              marginBottom: spacing[6]
            }]}
            onPress={handleEnroll}
          >
            <Text style={[styles.enrollButtonText, { 
              color: colors.textInverse,
              fontSize: 16,
              fontWeight: '600'
            }]}>
              Enroll in Plan
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  coverImageContainer: {
    position: 'relative',
  },
  coverImage: {
    width: '100%',
    height: 200,
  },
  difficultyBadge: {
    position: 'absolute',
    top: 16,
    right: 16,
    paddingVertical: 4,
    paddingHorizontal: 12,
  },
  difficultyText: {
    fontSize: 12,
    fontWeight: '600',
  },
  content: {
  },
  planName: {
  },
  metaContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
    marginBottom: 4,
  },
  metaText: {
    fontSize: 14,
  },
  sectionTitle: {
  },
  description: {
  },
  equipmentList: {
  },
  equipmentItem: {
  },
  equipmentText: {
    fontSize: 16,
  },
  sampleWorkout: {
  },
  workoutName: {
  },
  workoutMeta: {
    flexDirection: 'row',
  },
  workoutMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  workoutMetaText: {
    fontSize: 14,
  },
  exerciseItem: {
  },
  exerciseName: {
    fontSize: 16,
    fontWeight: '500',
  },
  exerciseDetails: {
    fontSize: 14,
    marginTop: 2,
  },
  enrollButton: {
  },
  enrollButtonText: {
  }
});

export default PlanDetailsScreen;
