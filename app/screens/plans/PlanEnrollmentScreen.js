import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useTheme } from '../../context/ThemeContext';
import { enrollInPlan, getWorkoutPlanById } from '../../services/planService';

const PlanEnrollmentScreen = ({ route }) => {
  const { planId } = route.params;
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [startDate, setStartDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  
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
  
  const handleDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setStartDate(selectedDate);
    }
  };
  
  const handleEnroll = async () => {
    try {
      setEnrolling(true);
      
      // In a real app, you would get the user ID from authentication
      const userId = 'test-user-123';
      
      // Enroll the user in the plan
      const result = await enrollInPlan(userId, planId, startDate);
      
      // Show success message
      Alert.alert(
        'Enrollment Successful',
        `You've successfully enrolled in ${plan.name}. Your first workout is scheduled for ${formatDate(startDate)}.`,
        [
          { 
            text: 'View Schedule', 
            onPress: () => {
              // Navigate to workouts screen
              navigation.navigate('(tabs)', { screen: 'workouts' });
            }
          }
        ]
      );
    } catch (error) {
      console.error('Error enrolling in plan:', error);
      Alert.alert('Enrollment Failed', 'Failed to enroll in the plan. Please try again.');
    } finally {
      setEnrolling(false);
    }
  };
  
  // Helper function to format date
  const formatDate = (date) => {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString(undefined, options);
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
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        {/* Header with back button */}
        <View style={[styles.header, { 
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: spacing[4],
          paddingTop: spacing[4],
          paddingBottom: spacing[2]
        }]}>
          <TouchableOpacity 
            style={[styles.backButton, { 
              backgroundColor: colors.surface,
              borderRadius: borderRadius.full,
              width: 40,
              height: 40,
              justifyContent: 'center',
              alignItems: 'center',
              ...shadows.sm
            }]}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { 
            color: colors.text,
            fontSize: 20,
            fontWeight: '600',
            marginLeft: spacing[4]
          }]}>
            Enroll in Plan
          </Text>
        </View>
        
        <View style={[styles.content, { padding: spacing[4] }]}>
          <View style={[styles.planSummary, { 
            backgroundColor: colors.surface,
            borderRadius: borderRadius.lg,
            padding: spacing[4],
            marginBottom: spacing[6],
            ...shadows.sm
          }]}>
            <Text style={[styles.planName, { 
              color: colors.text,
              fontSize: 20,
              fontWeight: '600',
              marginBottom: spacing[2]
            }]}>
              {plan.name}
            </Text>
            
            <View style={styles.planMeta}>
              <View style={[styles.metaItem, { marginBottom: spacing[2] }]}>
                <Ionicons name="calendar-outline" size={18} color={colors.primary} style={{ marginRight: spacing[2] }} />
                <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                  {plan.duration.weeks} weeks
                </Text>
              </View>
              
              <View style={[styles.metaItem, { marginBottom: spacing[2] }]}>
                <Ionicons name="barbell-outline" size={18} color={colors.primary} style={{ marginRight: spacing[2] }} />
                <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                  {plan.duration.daysPerWeek} workouts per week
                </Text>
              </View>
              
              <View style={[styles.metaItem, { marginBottom: spacing[2] }]}>
                <Ionicons name="fitness-outline" size={18} color={colors.primary} style={{ marginRight: spacing[2] }} />
                <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                  {plan.difficulty.charAt(0).toUpperCase() + plan.difficulty.slice(1)} difficulty
                </Text>
              </View>
            </View>
          </View>
          
          <Text style={[styles.sectionTitle, { 
            color: colors.text,
            fontSize: 18,
            fontWeight: '600',
            marginBottom: spacing[4]
          }]}>
            When would you like to start?
          </Text>
          
          <TouchableOpacity
            style={[styles.dateSelector, { 
              backgroundColor: colors.surface,
              borderRadius: borderRadius.lg,
              padding: spacing[4],
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: spacing[6],
              ...shadows.sm
            }]}
            onPress={() => setShowDatePicker(true)}
          >
            <View style={styles.dateInfo}>
              <Text style={[styles.dateLabel, { 
                color: colors.textSecondary,
                fontSize: 14,
                marginBottom: spacing[1]
              }]}>
                Start Date
              </Text>
              <Text style={[styles.dateValue, { 
                color: colors.text,
                fontSize: 16,
                fontWeight: '500'
              }]}>
                {formatDate(startDate)}
              </Text>
            </View>
            <Ionicons name="calendar" size={24} color={colors.primary} />
          </TouchableOpacity>
          
          {showDatePicker && (
            <DateTimePicker
              value={startDate}
              mode="date"
              display="default"
              onChange={handleDateChange}
              minimumDate={new Date()}
            />
          )}
          
          <View style={[styles.summaryContainer, { 
            backgroundColor: colors.surfaceVariant,
            borderRadius: borderRadius.lg,
            padding: spacing[4],
            marginBottom: spacing[6]
          }]}>
            <Text style={[styles.summaryTitle, { 
              color: colors.text,
              fontSize: 16,
              fontWeight: '600',
              marginBottom: spacing[2]
            }]}>
              Plan Summary
            </Text>
            
            <View style={[styles.summaryItem, { 
              flexDirection: 'row',
              justifyContent: 'space-between',
              marginBottom: spacing[2]
            }]}>
              <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>
                Total Workouts
              </Text>
              <Text style={[styles.summaryValue, { color: colors.text, fontWeight: '500' }]}>
                {plan.duration.weeks * plan.duration.daysPerWeek}
              </Text>
            </View>
            
            <View style={[styles.summaryItem, { 
              flexDirection: 'row',
              justifyContent: 'space-between',
              marginBottom: spacing[2]
            }]}>
              <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>
                Start Date
              </Text>
              <Text style={[styles.summaryValue, { color: colors.text, fontWeight: '500' }]}>
                {startDate.toLocaleDateString()}
              </Text>
            </View>
            
            <View style={[styles.summaryItem, { 
              flexDirection: 'row',
              justifyContent: 'space-between'
            }]}>
              <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>
                End Date (Estimated)
              </Text>
              <Text style={[styles.summaryValue, { color: colors.text, fontWeight: '500' }]}>
                {(() => {
                  const endDate = new Date(startDate);
                  // Add weeks to the start date
                  endDate.setDate(endDate.getDate() + (plan.duration.weeks * 7));
                  return endDate.toLocaleDateString();
                })()}
              </Text>
            </View>
          </View>
          
          <TouchableOpacity
            style={[styles.enrollButton, { 
              backgroundColor: colors.primary,
              borderRadius: borderRadius.lg,
              paddingVertical: spacing[4],
              alignItems: 'center',
              marginBottom: spacing[6]
            }]}
            onPress={handleEnroll}
            disabled={enrolling}
          >
            {enrolling ? (
              <ActivityIndicator color={colors.textInverse} />
            ) : (
              <Text style={[styles.enrollButtonText, { 
                color: colors.textInverse,
                fontSize: 16,
                fontWeight: '600'
              }]}>
                Confirm Enrollment
              </Text>
            )}
          </TouchableOpacity>
          
          <Text style={[styles.disclaimer, { 
            color: colors.textTertiary,
            fontSize: 14,
            textAlign: 'center',
            marginBottom: spacing[6]
          }]}>
            You can pause or cancel this plan at any time from your profile.
          </Text>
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
  },
  headerTitle: {
  },
  backButton: {
  },
  content: {
    flex: 1,
  },
  planSummary: {
  },
  planName: {
  },
  planMeta: {
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 14,
  },
  sectionTitle: {
  },
  dateSelector: {
  },
  dateInfo: {
  },
  dateLabel: {
  },
  dateValue: {
  },
  summaryContainer: {
  },
  summaryTitle: {
  },
  summaryItem: {
  },
  summaryLabel: {
    fontSize: 14,
  },
  summaryValue: {
    fontSize: 14,
  },
  enrollButton: {
  },
  enrollButtonText: {
  },
  disclaimer: {
  }
});

export default PlanEnrollmentScreen;
