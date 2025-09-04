import React, { useState } from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import Card from '../common/Card';

/**
 * Custom Y-Axis component to display labels on the left side
 */
const CustomYAxis = ({ minValue, maxValue, height, colors }) => {
  // Calculate step size for 5 labels
  const step = (maxValue - minValue) / 4;
  const labels = [];
  
  // Generate 5 evenly spaced labels
  for (let i = 0; i <= 4; i++) {
    labels.push(Math.round(minValue + step * i));
  }
  
  return (
    <View style={{ height, justifyContent: 'space-between', paddingVertical: 10 }}>
      {labels.reverse().map((value, index) => (
        <Text 
          key={index} 
          style={{ 
            color: colors.textSecondary, 
            fontSize: 12,
            textAlign: 'right',
            width: 50
          }}
        >
          {value} cal
        </Text>
      ))}
    </View>
  );
};

/**
 * CalorieIntakeChart component
 * Shows calorie intake over time
 * 
 * @param {Object} props
 * @param {Array} props.data - Array of meal objects
 * @param {Object} props.colors - Theme colors
 */
const CalorieIntakeChart = ({ data = [], colors }) => {
  const [period, setPeriod] = useState('week'); // 'week', 'month'
  
  // Process data for the chart
  const processData = () => {
    if (!data || data.length === 0) {
      return {
        labels: [],
        values: [],
        average: 0,
        total: 0,
        highest: 0,
        lowest: 0
      };
    }
    
    // Sort meals by date
    const sortedMeals = [...data].sort((a, b) => new Date(a.date) - new Date(b.date));
    
    // Group meals by date
    const mealsByDate = {};
    sortedMeals.forEach(meal => {
      const date = new Date(meal.date);
      const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      
      if (!mealsByDate[dateStr]) {
        mealsByDate[dateStr] = {
          date: dateStr,
          calories: 0
        };
      }
      
      mealsByDate[dateStr].calories += meal.calories || 0;
    });
    
    // Convert to array
    const dailyCalories = Object.values(mealsByDate);
    
    // Get current date
    const today = new Date();
    
    // Filter based on selected period
    let filteredCalories;
    if (period === 'week') {
      // Last 7 days
      const weekAgo = new Date(today);
      weekAgo.setDate(weekAgo.getDate() - 7);
      
      filteredCalories = dailyCalories.filter(day => {
        const dayDate = new Date(day.date);
        return dayDate >= weekAgo && dayDate <= today;
      });
    } else {
      // Last 30 days
      const monthAgo = new Date(today);
      monthAgo.setDate(monthAgo.getDate() - 30);
      
      filteredCalories = dailyCalories.filter(day => {
        const dayDate = new Date(day.date);
        return dayDate >= monthAgo && dayDate <= today;
      });
    }
    
    // Sort by date
    filteredCalories.sort((a, b) => new Date(a.date) - new Date(b.date));
    
    // Format labels and values
    const labels = filteredCalories.map(day => {
      const date = new Date(day.date);
      return period === 'week' 
        ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][date.getDay()]
        : `${date.getDate()}/${date.getMonth() + 1}`;
    });
    
    const values = filteredCalories.map(day => day.calories);
    
    // Calculate statistics
    const total = values.reduce((sum, val) => sum + val, 0);
    const average = values.length > 0 ? Math.round(total / values.length) : 0;
    const highest = values.length > 0 ? Math.max(...values) : 0;
    const lowest = values.length > 0 ? Math.min(...values) : 0;
    
    return {
      labels,
      values,
      average,
      total,
      highest,
      lowest
    };
  };
  
  const { labels, values, average, total, highest, lowest } = processData();
  
  // Check if we have data to display
  const hasData = values.length > 0;
  
  // Calculate min and max values for y-axis with some padding
  const minValue = hasData ? Math.max(0, Math.floor(Math.min(...values) * 0.9)) : 0;
  const maxValue = hasData ? Math.ceil(Math.max(...values) * 1.1) : 1000;
  
  // Format data for the chart
  const chartData = {
    labels,
    datasets: [
      {
        data: hasData ? values : [0],
        color: (opacity = 1) => colors.primary,
        strokeWidth: 3
      },
      {
        data: hasData ? [average, average] : [0],
        color: (opacity = 1) => colors.accent,
        strokeWidth: 2,
        withDots: false
      }
    ],
    legend: ['Daily Calories', 'Average']
  };
  
  return (
    <Card style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Calorie Intake</Text>
        
        <View style={styles.periodSelector}>
          <TouchableOpacity
            style={[
              styles.periodButton,
              { borderColor: colors.border },
              period === 'week' && { 
                backgroundColor: colors.primary,
                borderColor: colors.primary
              }
            ]}
            onPress={() => setPeriod('week')}
          >
            <Text style={[
              styles.periodButtonText,
              { color: colors.text },
              period === 'week' && { color: colors.textInverse }
            ]}>
              Week
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.periodButton,
              { borderColor: colors.border },
              period === 'month' && { 
                backgroundColor: colors.primary,
                borderColor: colors.primary
              }
            ]}
            onPress={() => setPeriod('month')}
          >
            <Text style={[
              styles.periodButtonText,
              { color: colors.text },
              period === 'month' && { color: colors.textInverse }
            ]}>
              Month
            </Text>
          </TouchableOpacity>
        </View>
      </View>
      
      {hasData ? (
        <>
          <View style={styles.chartWithAxisContainer}>
            <CustomYAxis 
              minValue={minValue} 
              maxValue={maxValue} 
              height={200} 
              colors={colors} 
            />
            <View style={styles.chartContainer}>
              <LineChart
                data={chartData}
                width={Dimensions.get('window').width - 100}
                height={220}
                chartConfig={{
                  backgroundColor: colors.surface,
                  backgroundGradientFrom: colors.surface,
                  backgroundGradientTo: colors.surface,
                  decimalPlaces: 0,
                  color: (opacity = 1) => colors.primary,
                  labelColor: (opacity = 1) => colors.textSecondary,
                  style: {
                    borderRadius: 16
                  },
                  propsForDots: {
                    r: '6',
                    strokeWidth: '2',
                    stroke: colors.surface
                  },
                  propsForLabels: {
                    fontSize: 12
                  },
                  fillShadowGradient: colors.primary,
                  fillShadowGradientOpacity: 0.2,
                }}
                bezier
                style={styles.chart}
                withDots={true}
                withShadow={false}
                withInnerLines={false}
                withOuterLines={false}
                withVerticalLines={false}
                withHorizontalLines={true}
                withVerticalLabels={true}
                withHorizontalLabels={true}
                yAxisSuffix=""
                fromZero={false}
                yAxisInterval={1}
                hidePointsAtIndex={[]}
                withYAxisLabel={false}
                hideYAxisLabels={true}
              />
            </View>
          </View>
          
          <View style={styles.statsContainer}>
            <View style={[styles.statItem, { backgroundColor: colors.surfaceVariant }]}>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Average</Text>
              <Text style={[styles.statValue, { color: colors.accent }]}>{average}</Text>
              <Text style={[styles.statUnit, { color: colors.textSecondary }]}>cal/day</Text>
            </View>
            
            <View style={[styles.statItem, { backgroundColor: colors.surfaceVariant }]}>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Highest</Text>
              <Text style={[styles.statValue, { color: colors.success }]}>{highest}</Text>
              <Text style={[styles.statUnit, { color: colors.textSecondary }]}>calories</Text>
            </View>
            
            <View style={[styles.statItem, { backgroundColor: colors.surfaceVariant }]}>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Lowest</Text>
              <Text style={[styles.statValue, { color: colors.error }]}>{lowest}</Text>
              <Text style={[styles.statUnit, { color: colors.textSecondary }]}>calories</Text>
            </View>
          </View>
        </>
      ) : (
        <View style={styles.noDataContainer}>
          <Text style={[styles.noDataText, { color: colors.textSecondary }]}>
            No calorie data available for this period
          </Text>
        </View>
      )}
    </Card>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 16,
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  periodSelector: {
    flexDirection: 'row',
  },
  periodButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    marginLeft: 8,
  },
  periodButtonText: {
    fontSize: 12,
    fontWeight: '500',
  },
  chartWithAxisContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  chartContainer: {
    flex: 1,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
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
    fontSize: 18,
    fontWeight: '700',
  },
  statUnit: {
    fontSize: 12,
    marginTop: 2,
  },
  noDataContainer: {
    height: 220,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noDataText: {
    fontSize: 16,
    textAlign: 'center',
  }
});

export default CalorieIntakeChart;
