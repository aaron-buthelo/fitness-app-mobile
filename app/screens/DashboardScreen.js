import React from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import QuickActions from '../components/dashboard/QuickActions';
import ExerciseFormWidget from '../components/dashboard/ExerciseFormWidget';
import UpcomingWorkoutWidget from '../components/dashboard/UpcomingWorkoutWidget';
import WeeklyProgressWidget from '../components/dashboard/WeeklyProgressWidget';

const DashboardScreen = () => {
  const { colors } = useTheme();
  
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={[styles.greeting, { color: colors.text }]}>
            Good morning,
          </Text>
          <Text style={[styles.userName, { color: colors.text }]}>
            Aaron
          </Text>
        </View>
        
        {/* Quick Actions */}
        <QuickActions />
        
        {/* Upcoming Workout */}
        <UpcomingWorkoutWidget />
        
        {/* Exercise Forms */}
        <ExerciseFormWidget />
        
        {/* Weekly Progress */}
        <WeeklyProgressWidget />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 24,
  },
  greeting: {
    fontSize: 16,
  },
  userName: {
    fontSize: 28,
    fontWeight: '700',
  },
});

export default DashboardScreen;
