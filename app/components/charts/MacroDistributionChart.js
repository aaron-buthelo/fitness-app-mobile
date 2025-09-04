import React, { useState } from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import { PieChart } from 'react-native-chart-kit';
import Card from '../common/Card';

/**
 * MacroDistributionChart component
 * Shows the distribution of macronutrients (protein, carbs, fat) with period selection
 * 
 * @param {Object} props
 * @param {Array} props.data - Array of meal objects
 * @param {Object} props.colors - Theme colors
 */
const MacroDistributionChart = ({ data = [], colors }) => {
  const [period, setPeriod] = useState('week'); // 'week', 'month', 'all'
  
  // Calculate total macros from meals based on selected period
  const calculateMacros = () => {
    if (!data || data.length === 0) {
      return {
        totalCalories: 0,
        totalProtein: 0,
        totalCarbs: 0,
        totalFat: 0,
        mealCount: 0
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
    
    let totalCalories = 0;
    let totalProtein = 0;
    let totalCarbs = 0;
    let totalFat = 0;
    
    filteredMeals.forEach(meal => {
      totalCalories += meal.calories || 0;
      totalProtein += meal.protein || 0;
      totalCarbs += meal.carbs || 0;
      totalFat += meal.fat || 0;
    });
    
    return {
      totalCalories,
      totalProtein,
      totalCarbs,
      totalFat,
      mealCount: filteredMeals.length
    };
  };
  
  const { totalCalories, totalProtein, totalCarbs, totalFat, mealCount } = calculateMacros();
  
  // Calculate percentages
  const calculatePercentages = () => {
    if (totalCalories === 0) return { proteinPercentage: 0, carbsPercentage: 0, fatPercentage: 0 };
    
    // Calculate calories from each macro
    const proteinCalories = totalProtein * 4; // 4 calories per gram of protein
    const carbsCalories = totalCarbs * 4; // 4 calories per gram of carbs
    const fatCalories = totalFat * 9; // 9 calories per gram of fat
    
    // Calculate percentages
    const proteinPercentage = Math.round((proteinCalories / totalCalories) * 100);
    const carbsPercentage = Math.round((carbsCalories / totalCalories) * 100);
    const fatPercentage = Math.round((fatCalories / totalCalories) * 100);
    
    return {
      proteinPercentage,
      carbsPercentage,
      fatPercentage
    };
  };
  
  const { proteinPercentage, carbsPercentage, fatPercentage } = calculatePercentages();
  
  // Format data for the pie chart
  const chartData = [
    {
      name: 'Protein',
      population: proteinPercentage || 1, // Ensure at least 1% to show in chart
      color: '#FF6B6B',
      legendFontColor: colors.textSecondary,
      legendFontSize: 12
    },
    {
      name: 'Carbs',
      population: carbsPercentage || 1,
      color: '#4ECDC4',
      legendFontColor: colors.textSecondary,
      legendFontSize: 12
    },
    {
      name: 'Fat',
      population: fatPercentage || 1,
      color: '#FFD166',
      legendFontColor: colors.textSecondary,
      legendFontSize: 12
    }
  ];
  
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
        <Text style={[styles.title, { color: colors.text }]}>Macro Distribution</Text>
        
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
      
      {mealCount > 0 ? (
        <>
          <Text style={[styles.periodLabel, { color: colors.textSecondary }]}>
            {getPeriodLabel()} • {mealCount} meals
          </Text>
          
          <View style={styles.chartContainer}>
            <PieChart
              data={chartData}
              width={Dimensions.get('window').width - 60}
              height={180}
              chartConfig={{
                backgroundColor: colors.surface,
                backgroundGradientFrom: colors.surface,
                backgroundGradientTo: colors.surface,
                color: (opacity = 1) => colors.text + opacity.toString(16).padStart(2, '0'),
                labelColor: (opacity = 1) => colors.textSecondary,
                style: {
                  borderRadius: 16
                }
              }}
              accessor="population"
              backgroundColor="transparent"
              paddingLeft="15"
              absolute={false}
              hasLegend={false}
              center={[50, 0]}
            />
          </View>
          
          <View style={styles.statsContainer}>
            <View style={[styles.statItem, { backgroundColor: '#FF6B6B20' }]}>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Protein</Text>
              <Text style={[styles.statValue, { color: '#FF6B6B' }]}>{proteinPercentage}%</Text>
              <Text style={[styles.statGrams, { color: colors.textSecondary }]}>{Math.round(totalProtein)}g</Text>
            </View>
            
            <View style={[styles.statItem, { backgroundColor: '#4ECDC420' }]}>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Carbs</Text>
              <Text style={[styles.statValue, { color: '#4ECDC4' }]}>{carbsPercentage}%</Text>
              <Text style={[styles.statGrams, { color: colors.textSecondary }]}>{Math.round(totalCarbs)}g</Text>
            </View>
            
            <View style={[styles.statItem, { backgroundColor: '#FFD16620' }]}>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Fat</Text>
              <Text style={[styles.statValue, { color: '#FFD166' }]}>{fatPercentage}%</Text>
              <Text style={[styles.statGrams, { color: colors.textSecondary }]}>{Math.round(totalFat)}g</Text>
            </View>
          </View>
          
          <View style={styles.calorieContainer}>
            <Text style={[styles.calorieLabel, { color: colors.textSecondary }]}>Total Calories</Text>
            <Text style={[styles.calorieValue, { color: colors.primary }]}>{Math.round(totalCalories)}</Text>
            {mealCount > 0 && (
              <Text style={[styles.calorieAverage, { color: colors.textSecondary }]}>
                {Math.round(totalCalories / mealCount)} cal/meal avg
              </Text>
            )}
          </View>
        </>
      ) : (
        <View style={styles.noDataContainer}>
          <Text style={[styles.noDataText, { color: colors.textSecondary }]}>
            No nutrition data available for this period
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
  chartContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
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
  statGrams: {
    fontSize: 12,
    marginTop: 2,
  },
  calorieContainer: {
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  calorieLabel: {
    fontSize: 14,
    marginBottom: 4,
  },
  calorieValue: {
    fontSize: 24,
    fontWeight: '700',
  },
  calorieAverage: {
    fontSize: 12,
    marginTop: 4,
  },
  noDataContainer: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noDataText: {
    fontSize: 16,
  }
});

export default MacroDistributionChart;
