import React, { useState } from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import { BarChart } from 'react-native-chart-kit';
import Card from '../common/Card';

/**
 * MealBreakdownChart component
 * Shows calorie distribution by meal type with period selection
 * 
 * @param {Object} props
 * @param {Array} props.data - Array of meal objects
 * @param {Object} props.colors - Theme colors
 */
const MealBreakdownChart = ({ data = [], colors }) => {
  const [period, setPeriod] = useState('week'); // 'week', 'month', 'all'
  
  // Process data for the chart
  const processMealData = () => {
    if (!data || data.length === 0) {
      return {
        labels: [],
        values: [],
        mealCounts: {},
        totalMeals: 0,
        labelToType: {}
      };
    }
    
    // Get current date
    const today = new Date();
    
    // Filter meals based on selected period
    let filteredMeals;
    if (period === 'week') {
      // Last 7 days
      const weekAgo = new Date(today);
      weekAgo.setDate(weekAgo.getDate() - 7);
      
      filteredMeals = data.filter(meal => {
        const mealDate = new Date(meal.date);
        return mealDate >= weekAgo && mealDate <= today;
      });
    } else if (period === 'month') {
      // Last 30 days
      const monthAgo = new Date(today);
      monthAgo.setDate(monthAgo.getDate() - 30);
      
      filteredMeals = data.filter(meal => {
        const mealDate = new Date(meal.date);
        return mealDate >= monthAgo && mealDate <= today;
      });
    } else {
      // All time
      filteredMeals = data;
    }
    
    // Define common meal types
    const mealTypes = ['Breakfast', 'Lunch', 'Dinner', 'Snack', 'Pre-workout', 'Post-workout'];
    
    // Initialize meal data
    const mealData = {};
    mealTypes.forEach(type => {
      mealData[type] = {
        totalCalories: 0,
        count: 0
      };
    });
    
    // Group meals by type
    filteredMeals.forEach(meal => {
      // Find the matching meal type (case insensitive)
      const mealType = mealTypes.find(type => 
        meal.name.toLowerCase().includes(type.toLowerCase())
      ) || 'Other';
      
      // Initialize if not exists
      if (!mealData[mealType]) {
        mealData[mealType] = {
          totalCalories: 0,
          count: 0
        };
      }
      
      // Add meal data
      mealData[mealType].totalCalories += meal.calories || 0;
      mealData[mealType].count++;
    });
    
    // Filter out meal types with no data
    const activeMealTypes = Object.keys(mealData).filter(type => mealData[type].count > 0);
    
    // Sort by typical meal order
    const orderedMealTypes = activeMealTypes.sort((a, b) => {
      const order = {
        'Breakfast': 1,
        'Lunch': 2,
        'Dinner': 3,
        'Snack': 4,
        'Pre-workout': 5,
        'Post-workout': 6,
        'Other': 7
      };
      
      return (order[a] || 99) - (order[b] || 99);
    });
    
    // Format data for chart
    const formattedLabels = orderedMealTypes.map(type => {
      if (type === 'Pre-workout') return 'Pre-WO';
      if (type === 'Post-workout') return 'Post-WO';
      return type;
    });
    const values = orderedMealTypes.map(type => Math.round(mealData[type].totalCalories / mealData[type].count));
    
    // Create a mapping between formatted labels and original types
    const labelToType = {};
    orderedMealTypes.forEach((type, index) => {
      labelToType[formattedLabels[index]] = type;
    });
    
    // Get meal counts
    const mealCounts = {};
    orderedMealTypes.forEach((type, index) => {
      mealCounts[type] = mealData[type].count;
    });
    
    // Calculate total meals
    const totalMeals = Object.values(mealCounts).reduce((sum, count) => sum + count, 0);
    
    return {
      labels: formattedLabels,
      values,
      mealCounts,
      totalMeals,
      labelToType
    };
  };
  
  const { labels, values, mealCounts, totalMeals, labelToType } = processMealData();
  
  // Check if we have data to display
  const hasData = values.length > 0;
  
  // Format data for the chart
  const chartData = {
    labels,
    datasets: [
      {
        data: hasData ? values : [0]
      }
    ]
  };
  
  // Get period label for display
  const getPeriodLabel = () => {
    switch (period) {
      case 'week':
        return 'Last 7 Days';
      case 'month':
        return 'Last 30 Days';
      case 'all':
        return 'All Time';
      default:
        return '';
    }
  };
  
  return (
    <Card style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Meal Breakdown</Text>
        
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
          
          <TouchableOpacity
            style={[
              styles.periodButton,
              { borderColor: colors.border },
              period === 'all' && { 
                backgroundColor: colors.primary,
                borderColor: colors.primary
              }
            ]}
            onPress={() => setPeriod('all')}
          >
            <Text style={[
              styles.periodButtonText,
              { color: colors.text },
              period === 'all' && { color: colors.textInverse }
            ]}>
              All
            </Text>
          </TouchableOpacity>
        </View>
      </View>
      
      {hasData ? (
        <>
          <Text style={[styles.periodLabel, { color: colors.textSecondary }]}>
            {getPeriodLabel()} • {totalMeals} meals
          </Text>
          
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Average Calories per Meal Type
          </Text>
          
          <View style={styles.chartContainer}>
            <BarChart
              data={chartData}
              width={Dimensions.get('window').width - 40}
              height={220}
              yAxisLabel=""
              yAxisSuffix=" cal"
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
                  rotation: 0
                }
              }}
              style={styles.chart}
              showValuesOnTopOfBars={true}
              fromZero={true}
              withInnerLines={false}
              horizontalLabelRotation={-45}
            />
          </View>
          
          <View style={styles.mealCountContainer}>
            <Text style={[styles.mealCountTitle, { color: colors.textSecondary }]}>
              Meal Frequency
            </Text>
            
            <View style={styles.mealCountGrid}>
              {labels.map(label => (
                <View key={label} style={styles.mealCountItem}>
                  <Text style={[styles.mealCountLabel, { color: colors.text }]}>
                    {label === 'Pre-WO' ? 'Pre-workout' : 
                     label === 'Post-WO' ? 'Post-workout' : label}
                  </Text>
                  <Text style={[styles.mealCountValue, { color: colors.primary }]}>
                    {mealCounts[labelToType[label]]} meals
                  </Text>
                  <Text style={[styles.mealCountPercentage, { color: colors.textSecondary }]}>
                    {Math.round((mealCounts[labelToType[label]] / totalMeals) * 100)}%
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </>
      ) : (
        <View style={styles.noDataContainer}>
          <Text style={[styles.noDataText, { color: colors.textSecondary }]}>
            No meal data available for this period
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
    marginBottom: 8,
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
    paddingHorizontal: 10,
    borderRadius: 20,
    borderWidth: 1,
    marginLeft: 6,
  },
  periodButtonText: {
    fontSize: 12,
    fontWeight: '500',
  },
  periodLabel: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 16,
    textAlign: 'center',
  },
  chartContainer: {
    alignItems: 'flex-start',
    paddingLeft: 0,
    marginLeft: -20,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  mealCountContainer: {
    marginTop: 24,
  },
  mealCountTitle: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 16,
    textAlign: 'center',
  },
  mealCountGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  mealCountItem: {
    width: '48%',
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  mealCountLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
  },
  mealCountValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  mealCountPercentage: {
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

export default MealBreakdownChart;
