import React from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';
import { BarChart } from 'react-native-chart-kit';
import Card from '../common/Card';

/**
 * WorkoutStreakChart component
 * Shows workout streaks and consistency over time
 * 
 * @param {Object} props
 * @param {Array} props.data - Array of workout objects
 * @param {Object} props.colors - Theme colors
 */
const WorkoutStreakChart = ({ data = [], colors }) => {
  // Calculate workout streaks
  const calculateStreaks = () => {
    if (!data || data.length === 0) {
      return {
        currentStreak: 0,
        longestStreak: 0,
        lastWeekStreak: 0,
        streakHistory: [0, 0, 0, 0, 0, 0, 0, 0]
      };
    }
    
    // Sort workouts by date
    const sortedWorkouts = [...data].sort((a, b) => new Date(a.date) - new Date(b.date));
    
    // Get dates of workouts
    const workoutDates = sortedWorkouts.map(workout => {
      const date = new Date(workout.date);
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    });
    
    // Remove duplicates (multiple workouts on same day count as 1 day for streak)
    const uniqueDates = [...new Set(workoutDates)].sort();
    
    // Calculate current streak
    let currentStreak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Check if there's a workout today
    const todayFormatted = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    const hasWorkoutToday = uniqueDates.includes(todayFormatted);
    
    // If there's a workout today, start counting from today
    // Otherwise, start from yesterday
    let checkDate = new Date(today);
    if (!hasWorkoutToday) {
      checkDate.setDate(checkDate.getDate() - 1);
    }
    
    // Count consecutive days with workouts
    while (true) {
      const dateStr = `${checkDate.getFullYear()}-${String(checkDate.getMonth() + 1).padStart(2, '0')}-${String(checkDate.getDate()).padStart(2, '0')}`;
      
      if (uniqueDates.includes(dateStr)) {
        currentStreak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }
    
    // Calculate longest streak
    let longestStreak = 0;
    let currentCount = 0;
    
    for (let i = 0; i < uniqueDates.length; i++) {
      if (i === 0) {
        currentCount = 1;
      } else {
        const currentDate = new Date(uniqueDates[i]);
        const prevDate = new Date(uniqueDates[i - 1]);
        
        // Check if dates are consecutive
        const diffTime = Math.abs(currentDate - prevDate);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 1) {
          currentCount++;
        } else {
          if (currentCount > longestStreak) {
            longestStreak = currentCount;
          }
          currentCount = 1;
        }
      }
    }
    
    // Check if the last streak is the longest
    if (currentCount > longestStreak) {
      longestStreak = currentCount;
    }
    
    // Calculate last 8 weeks of streaks
    const streakHistory = [];
    const eightWeeksAgo = new Date();
    eightWeeksAgo.setDate(eightWeeksAgo.getDate() - 56); // 8 weeks * 7 days
    
    for (let i = 0; i < 8; i++) {
      const weekStart = new Date(eightWeeksAgo);
      weekStart.setDate(weekStart.getDate() + (i * 7));
      
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 6);
      
      // Count workouts in this week
      let weekCount = 0;
      uniqueDates.forEach(dateStr => {
        const date = new Date(dateStr);
        if (date >= weekStart && date <= weekEnd) {
          weekCount++;
        }
      });
      
      streakHistory.push(weekCount);
    }
    
    // Calculate last week's streak (days with workouts)
    const lastWeekStart = new Date();
    lastWeekStart.setDate(lastWeekStart.getDate() - 7);
    
    let lastWeekStreak = 0;
    uniqueDates.forEach(dateStr => {
      const date = new Date(dateStr);
      if (date >= lastWeekStart && date <= today) {
        lastWeekStreak++;
      }
    });
    
    return {
      currentStreak,
      longestStreak,
      lastWeekStreak,
      streakHistory
    };
  };
  
  const { currentStreak, longestStreak, lastWeekStreak, streakHistory } = calculateStreaks();
  
  // Format data for the chart
  const chartData = {
    labels: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8'],
    datasets: [
      {
        data: streakHistory
      }
    ]
  };
  
  return (
    <Card style={[styles.container, { alignSelf: 'flex-start', width: '100%' }]}>
      <Text style={[styles.title, { color: colors.text }]}>Workout Streaks</Text>
      
      <View style={styles.statsContainer}>
        <View style={[styles.statItem, { backgroundColor: colors.surfaceVariant }]}>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Current Streak</Text>
          <Text style={[styles.statValue, { color: colors.primary }]}>{currentStreak}</Text>
          <Text style={[styles.statUnit, { color: colors.textSecondary }]}>days</Text>
        </View>
        
        <View style={[styles.statItem, { backgroundColor: colors.surfaceVariant }]}>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Longest Streak</Text>
          <Text style={[styles.statValue, { color: colors.success }]}>{longestStreak}</Text>
          <Text style={[styles.statUnit, { color: colors.textSecondary }]}>days</Text>
        </View>
        
        <View style={[styles.statItem, { backgroundColor: colors.surfaceVariant }]}>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Last Week</Text>
          <Text style={[styles.statValue, { color: colors.accent }]}>{lastWeekStreak}</Text>
          <Text style={[styles.statUnit, { color: colors.textSecondary }]}>days</Text>
        </View>
      </View>
      
      <Text style={[styles.subtitle, { color: colors.text }]}>Weekly Workout Days</Text>
      
      {data.length > 0 ? (
        <View style={styles.chartContainer}>
          <BarChart
            data={chartData}
            width={Dimensions.get('window').width - 40}
            height={180}
            chartConfig={{
              backgroundColor: colors.surface,
              backgroundGradientFrom: colors.surface,
              backgroundGradientTo: colors.surface,
              decimalPlaces: 0,
              color: (opacity = 1) => colors.accent + opacity.toString(16).padStart(2, '0'),
              labelColor: (opacity = 1) => colors.textSecondary,
              style: {
                borderRadius: 16
              },
              barPercentage: 0.7,
              propsForLabels: {
                fontSize: 10,
                alignmentBaseline: 'middle'
              }
            }}
            style={styles.chart}
            showValuesOnTopOfBars={true}
            fromZero={true}
            withInnerLines={false}
            yAxisLabel=""
            yAxisSuffix=""
            withHorizontalLabels={false}
          />
        </View>
      ) : (
        <View style={styles.noDataContainer}>
          <Text style={[styles.noDataText, { color: colors.textSecondary }]}>
            No workout data available
          </Text>
        </View>
      )}
      
      <Text style={[styles.caption, { color: colors.textSecondary }]}>
        Last 8 weeks of activity
      </Text>
    </Card>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 16,
    padding: 16,
    paddingRight: 0,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 16,
    fontWeight: '500',
    marginTop: 24,
    marginBottom: 8,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    marginHorizontal: 4,
  },
  statLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
  },
  statUnit: {
    fontSize: 12,
    marginTop: 2,
  },
  chartContainer: {
    alignItems: 'flex-start',
    paddingLeft: 0,
    marginLeft: -20,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
    marginLeft: -20,
  },
  noDataContainer: {
    height: 180,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noDataText: {
    fontSize: 16,
  },
  caption: {
    fontSize: 12,
    textAlign: 'center',
    fontStyle: 'italic',
    marginTop: 8,
  }
});

export default WorkoutStreakChart;
