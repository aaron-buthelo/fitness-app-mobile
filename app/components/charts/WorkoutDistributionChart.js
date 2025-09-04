import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import Card from '../common/Card';

/**
 * WorkoutDistributionChart component
 * Shows distribution of workouts by day of week
 * 
 * @param {Object} props
 * @param {Array} props.data - Array of workout objects
 */
const WorkoutDistributionChart = ({ data = [] }) => {
  const { colors } = useTheme();
  
  // Calculate workout distribution by day of week
  const calculateDayDistribution = () => {
    // Initialize counts for each day
    const dayCounts = {
      'Mon': 0,
      'Tue': 0,
      'Wed': 0,
      'Thu': 0,
      'Fri': 0,
      'Sat': 0,
      'Sun': 0
    };
    
    // Count workouts for each day
    data.forEach(workout => {
      if (!workout.date) return;
      
      try {
        const date = new Date(workout.date);
        const dayIndex = date.getDay(); // 0 = Sunday, 1 = Monday, etc.
        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const dayName = dayNames[dayIndex];
        
        dayCounts[dayName]++;
      } catch (error) {
        console.error('Error processing workout date:', error);
      }
    });
    
    // Convert to array format with specific order (Mon-Sun)
    const dayOrder = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return dayOrder.map(day => ({
      day,
      count: dayCounts[day]
    }));
  };
  
  const dayDistribution = calculateDayDistribution();
  
  // Find the maximum count for scaling
  const maxCount = Math.max(...dayDistribution.map(d => d.count), 1);
  
  // Calculate height percentage for each day (0 to 1)
  const calculateHeightPercentage = (count) => {
    return count / maxCount;
  };
  
  return (
    <Card style={styles.container}>
      <Text style={[styles.title, { color: colors.text }]}>
        Most frequent workout days
      </Text>
      
      <View style={styles.chartContainer}>
        {dayDistribution.map(({ day, count }) => {
          const heightPercentage = calculateHeightPercentage(count);
          const height = heightPercentage * 100;
          
          return (
            <View key={day} style={styles.dayColumn}>
              <View 
                style={[
                  styles.dayBar, 
                  { 
                    height, 
                    backgroundColor: height > 70 ? colors.primary : colors.chart?.blue || '#4299E1'
                  }
                ]} 
              />
              <Text style={[styles.dayLabel, { color: colors.textSecondary }]}>{day}</Text>
              <Text style={[styles.countLabel, { color: colors.text }]}>{count}</Text>
            </View>
          );
        })}
      </View>
      
      {data.length === 0 && (
        <View style={styles.noDataContainer}>
          <Text style={[styles.noDataText, { color: colors.textSecondary }]}>
            No workout data available
          </Text>
        </View>
      )}
    </Card>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    marginBottom: 16,
    // Increase the overall height to accommodate the title and chart
    minHeight: 220,
  },
  title: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 24, // Increased from 16 to 24 for more space
    paddingTop: 8, // Added padding at the top
  },
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 120,
    marginTop: 16, // Increased from 8 to 16 for more space between title and chart
  },
  dayColumn: {
    alignItems: 'center',
    width: 30,
  },
  dayBar: {
    width: 20,
    borderRadius: 10,
    minHeight: 4, // Ensure even zero values have a tiny bar
  },
  dayLabel: {
    marginTop: 8,
    fontSize: 12,
  },
  countLabel: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: '500',
  },
  noDataContainer: {
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noDataText: {
    fontSize: 14,
  }
});

export default WorkoutDistributionChart;
