import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import AppHeader from '../../components/common/AppHeader';
import Card from '../../components/common/Card';
import WorkoutProgressChart from '../../components/charts/WorkoutProgressChart';
import WorkoutStreakChart from '../../components/charts/WorkoutStreakChart';
import BodyMetricsChart from '../../components/charts/BodyMetricsChart';
import ConsistencyCalendar from '../../components/progress/ConsistencyCalendar';
import WorkoutDistributionChart from '../../components/charts/WorkoutDistributionChart';
import MacroDistributionChart from '../../components/charts/MacroDistributionChart';
import CalorieIntakeChart from '../../components/charts/CalorieIntakeChart';
import MealBreakdownChart from '../../components/charts/MealBreakdownChart';
import {
  fetchBodyMetricsData,
  fetchWorkoutProgressData,
  fetchWorkoutTypeData,
  generateConsistencyData,
  calculateWorkoutDayDistribution
} from '../../services/chartDataService';
import workoutService from '../../services/workoutService';
import nutritionService from '../../services/nutritionService';

const ProgressScreen = ({ navigation }) => {
  const { colors } = useTheme();
  const [activeTab, setActiveTab] = useState('workouts');
  const [loading, setLoading] = useState(true);
  const [workoutData, setWorkoutData] = useState(null);
  const [metricsData, setMetricsData] = useState(null);
  const [workoutTypeData, setWorkoutTypeData] = useState(null);
  const [consistencyData, setConsistencyData] = useState([]);
  const [dayDistributionData, setDayDistributionData] = useState([]);
  const [workouts, setWorkouts] = useState([]);
  const [nutritionData, setNutritionData] = useState([]);
  
  // Fetch data on component mount
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        
        // In a real app, you would use the actual user ID
        const userId = 'current-user';
        
        // Fetch data in parallel
        const [
          workoutProgressData, 
          bodyMetricsData, 
          workoutTypeDistribution,
          fetchedWorkouts,
          fetchedNutritionData
        ] = await Promise.all([
          fetchWorkoutProgressData(userId),
          fetchBodyMetricsData(userId),
          fetchWorkoutTypeData(userId),
          workoutService.getWorkouts(),
          nutritionService.getMeals()
        ]);
        
        setWorkoutData(workoutProgressData);
        setMetricsData(bodyMetricsData);
        setWorkoutTypeData(workoutTypeDistribution);
        setWorkouts(fetchedWorkouts);
        setNutritionData(fetchedNutritionData);
        
        // Generate consistency data from workouts
        const consistencyMap = generateConsistencyData(fetchedWorkouts);
        setConsistencyData(consistencyMap);
        
        // Calculate workout day distribution
        const dayDistribution = calculateWorkoutDayDistribution(fetchedWorkouts);
        setDayDistributionData(dayDistribution);
      } catch (error) {
        console.error('Error loading progress data:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadData();
  }, []);
  
  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
          Loading your progress data...
        </Text>
      </View>
    );
  }
  
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <AppHeader 
        title="Progress" 
        leftIcon={<Ionicons name="arrow-back" size={24} color={colors.textInverse} />}
        onLeftPress={() => navigation.goBack()}
      />
      
      <View style={[styles.tabBar, { borderBottomColor: colors.border }]}>
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'workouts' && [styles.activeTab, { borderBottomColor: colors.primary }]
          ]}
          onPress={() => setActiveTab('workouts')}
        >
          <Text style={[
            styles.tabText,
            { color: colors.textSecondary },
            activeTab === 'workouts' && { color: colors.primary, fontWeight: '600' }
          ]}>
            Workouts
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'body' && [styles.activeTab, { borderBottomColor: colors.primary }]
          ]}
          onPress={() => setActiveTab('body')}
        >
          <Text style={[
            styles.tabText,
            { color: colors.textSecondary },
            activeTab === 'body' && { color: colors.primary, fontWeight: '600' }
          ]}>
            Body
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'nutrition' && [styles.activeTab, { borderBottomColor: colors.primary }]
          ]}
          onPress={() => setActiveTab('nutrition')}
        >
          <Text style={[
            styles.tabText,
            { color: colors.textSecondary },
            activeTab === 'nutrition' && { color: colors.primary, fontWeight: '600' }
          ]}>
            Nutrition
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'habits' && [styles.activeTab, { borderBottomColor: colors.primary }]
          ]}
          onPress={() => setActiveTab('habits')}
        >
          <Text style={[
            styles.tabText,
            { color: colors.textSecondary },
            activeTab === 'habits' && { color: colors.primary, fontWeight: '600' }
          ]}>
            Habits
          </Text>
        </TouchableOpacity>
      </View>
      
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === 'workouts' && (
          <>
            <WorkoutProgressChart data={workoutData} initialPeriod="month" />
            <WorkoutStreakChart data={workouts} colors={colors} />
          </>
        )}
        
        {activeTab === 'body' && (
          <>
            <BodyMetricsChart data={metricsData} initialMetric="weight" />
          </>
        )}
        
        {activeTab === 'nutrition' && (
          <>
            <MacroDistributionChart data={nutritionData} colors={colors} />
            <CalorieIntakeChart data={nutritionData} colors={colors} />
            <MealBreakdownChart data={nutritionData} colors={colors} />
          </>
        )}
        
        {activeTab === 'habits' && (
          <>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Workout Consistency</Text>
            <Card style={styles.calendarCard}>
              <ConsistencyCalendar data={consistencyData} colors={colors} />
            </Card>
            
            <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 32 }]}>Workout Distribution</Text>
            <WorkoutDistributionChart data={workouts} />
          </>
        )}
      </ScrollView>
    </View>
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
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  tabBar: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    paddingHorizontal: 16,
  },
  tab: {
    paddingVertical: 16,
    marginRight: 24,
  },
  activeTab: {
    borderBottomWidth: 2,
  },
  tabText: {
    fontSize: 16,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 24,
    marginBottom: 16,
  },
  calendarCard: {
    padding: 16,
  },
  distributionCard: {
    padding: 0, // Remove padding since the WorkoutDistributionChart has its own padding
    marginBottom: 24, // Increased bottom margin
    marginTop: 8, // Added top margin
  }
});

export default ProgressScreen;
