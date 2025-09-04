import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import AppHeader from '../../components/common/AppHeader';
import { useTheme } from '../../context/ThemeContext';
import nutritionService from '../../services/nutritionService';

// Helper function to get color based on meal name
const getMealColor = (mealName, colors = {}) => {
  if (!colors || !colors.chart) {
    // Fallback colors if colors object is not available
    return '#4CAF50'; // Default green
  }
  
  const lowerName = mealName?.toLowerCase() || '';
  if (lowerName.includes('breakfast')) return colors.chart.green;
  if (lowerName.includes('lunch')) return colors.chart.blue;
  if (lowerName.includes('dinner')) return colors.chart.orange;
  if (lowerName.includes('pre-workout') || lowerName.includes('pre workout')) return colors.primary;
  if (lowerName.includes('post-workout') || lowerName.includes('post workout')) return colors.accent;
  if (lowerName.includes('snack')) return colors.chart.purple || '#9C27B0';
  return colors.primary;
};

// Helper function to get icon based on meal name
const getMealIcon = (mealName = '') => {
  const lowerName = mealName?.toLowerCase() || '';
  if (lowerName.includes('breakfast')) return 'sunny';
  if (lowerName.includes('lunch')) return 'restaurant';
  if (lowerName.includes('dinner')) return 'moon';
  if (lowerName.includes('pre-workout') || lowerName.includes('pre workout')) return 'barbell';
  if (lowerName.includes('post-workout') || lowerName.includes('post workout')) return 'fitness';
  if (lowerName.includes('snack')) return 'cafe';
  return 'nutrition';
};

const MealDetailsScreen = ({ route, navigation }) => {
  const theme = useTheme();
  const colors = theme?.colors || {
    text: '#000000',
    textSecondary: '#757575',
    background: '#FFFFFF',
    surface: '#FFFFFF',
    surfaceVariant: '#E0E0E0',
    primary: '#2196F3',
    accent: '#FF4500',
    danger: '#F44336',
    shadow: '#000000',
    chart: {
      green: '#4CAF50',
      blue: '#2196F3',
      orange: '#FF9800',
      purple: '#9C27B0'
    }
  };
  const [meal, setMeal] = useState(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const fetchMeal = async () => {
      setLoading(true);
      try {
        if (!mealId) {
          console.warn('No meal ID provided');
          setLoading(false);
          navigation.goBack();
          return;
        }
        
        const foundMeal = await nutritionService.getMealById(mealId);
        
        if (foundMeal) {
          setMeal(foundMeal);
        } else {
          // Handle meal not found
          Alert.alert(
            'Meal Not Found',
            'The requested meal could not be found.',
            [
              { text: 'OK', onPress: () => navigation.goBack() }
            ]
          );
        }
      } catch (error) {
        console.error('Error fetching meal:', error);
        Alert.alert('Error', 'Failed to load meal details');
      } finally {
        setLoading(false);
      }
    };
    
    fetchMeal();
  }, [mealId, navigation]);
  
  // Format date to readable string
  const formatDate = (date) => {
    // Check if date is a string and convert to Date object if needed
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    
    // Check if date is valid
    if (!(dateObj instanceof Date) || isNaN(dateObj)) {
      return 'Invalid date';
    }
    
    try {
      return dateObj.toLocaleDateString('en-US', { 
        weekday: 'short',
        month: 'short', 
        day: 'numeric' 
      });
    } catch (error) {
      console.error('Error formatting date:', error);
      return 'Date error';
    }
  };
  
  // Calculate macro percentages
  const calculateMacroPercentages = (mealData) => {
    if (!mealData) return { protein: 0, carbs: 0, fat: 0 };
    
    const protein = mealData.protein || 0;
    const carbs = mealData.carbs || 0;
    const fat = mealData.fat || 0;
    
    const total = protein + carbs + fat;
    if (total === 0) return { protein: 0, carbs: 0, fat: 0 };
    
    return {
      protein: Math.round((protein / total) * 100),
      carbs: Math.round((carbs / total) * 100),
      fat: Math.round((fat / total) * 100)
    };
  };
  
  // Handle delete meal
  const handleDeleteMeal = () => {
    if (!mealId) {
      console.error('No meal ID to delete');
      return;
    }
    
    Alert.alert(
      'Delete Meal',
      'Are you sure you want to delete this meal? This action cannot be undone.',
      [
        {
          text: 'Cancel',
          style: 'cancel'
        },
        {
          text: 'Delete',
          onPress: async () => {
            try {
              await nutritionService.deleteMeal(mealId);
              navigation.goBack();
            } catch (error) {
              console.error('Error deleting meal:', error);
              Alert.alert('Error', 'Failed to delete meal');
            }
          },
          style: 'destructive'
        }
      ]
    );
  };
  
  // Handle edit meal
  const handleEditMeal = () => {
    if (meal) {
      // Create a serializable copy of the meal object
      const serializedMeal = JSON.parse(JSON.stringify(meal));
      navigation.navigate('AddMeal', { meal: serializedMeal });
    }
  };
  
  // Handle view food details
  const handleViewFoodDetails = (foodId) => {
    if (foodId) {
      navigation.navigate('FoodDetails', { foodId });
    }
  };
  
  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Loading meal details...</Text>
      </View>
    );
  }
  
  if (!meal) {
    return (
      <View style={[styles.errorContainer, { backgroundColor: colors.background }]}>
        <Text style={[styles.errorText, { color: colors.text }]}>Meal not found</Text>
        <TouchableOpacity 
          style={[styles.errorButton, { backgroundColor: colors.primary }]}
          onPress={() => navigation.goBack()}
        >
          <Text style={[styles.errorButtonText, { color: colors.textInverse }]}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }
  
  const macroPercentages = calculateMacroPercentages(meal);
  
  return (
    <View style={[styles.container, { backgroundColor: colors?.background || '#FFFFFF' }]}>
      <AppHeader 
        title="Meal Details" 
        showBackButton={true}
        onBackPress={() => navigation.goBack()}
        rightIcon={
          <TouchableOpacity 
            style={styles.editButton}
            onPress={handleEditMeal}
          >
            <Ionicons name="create-outline" size={24} color={colors?.primary || '#2196F3'} />
          </TouchableOpacity>
        }
      />
      
      <ScrollView 
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Meal Header */}
        <View style={styles.mealHeader}>
          <View style={[styles.mealIconContainer, { backgroundColor: getMealColor(meal.name, colors) }]}>
            <Ionicons name={getMealIcon(meal.name)} size={24} color="white" />
          </View>
          
          <View style={styles.mealHeaderContent}>
            <Text style={[styles.mealName, { color: colors?.text || '#000000', fontWeight: '700' }]}>{meal.name}</Text>
            <View style={styles.mealMetaInfo}>
              <View style={styles.mealMetaItem}>
                <View style={[styles.smallIconContainer, { backgroundColor: colors?.surfaceVariant || '#E0E0E0' }]}>
                  <Ionicons name="calendar" size={12} color={colors?.textSecondary || '#757575'} />
                </View>
                <Text style={[styles.mealMetaText, { color: colors?.textSecondary || '#757575' }]}>
                  {formatDate(meal.date)}
                </Text>
              </View>
              
              <View style={styles.metaDivider} />
              
              <View style={styles.mealMetaItem}>
                <View style={[styles.smallIconContainer, { backgroundColor: colors?.surfaceVariant || '#E0E0E0' }]}>
                  <Ionicons name="time" size={12} color={colors?.textSecondary || '#757575'} />
                </View>
                <Text style={[styles.mealMetaText, { color: colors?.textSecondary || '#757575' }]}>
                  {meal.time}
                </Text>
              </View>
            </View>
          </View>
        </View>
        
        {/* Nutrition Summary */}
        <View style={[styles.nutritionSummary, { backgroundColor: colors?.surface || '#FFFFFF', shadowColor: colors?.shadow || '#000000' }]}>
          {/* Calories */}
          <View style={styles.caloriesContainer}>
            <View style={styles.caloriesHeader}>
              <View style={[styles.iconContainer, { backgroundColor: colors?.accent ? colors.accent + '15' : '#FF450015' }]}>
                <Ionicons name="flame" size={18} color={colors?.accent || '#FF4500'} />
              </View>
              <Text style={[styles.caloriesLabel, { color: colors?.textSecondary || '#757575' }]}>Total Calories</Text>
            </View>
            <Text style={[styles.caloriesValue, { color: colors?.text || '#000000', fontWeight: '800' }]}>
              {meal.calories || 0}
              <Text style={[styles.caloriesUnit, { color: colors?.textSecondary || '#757575' }]}> kcal</Text>
            </Text>
          </View>
          
          {/* Macros Stats Row */}
          <View style={styles.macroStatsRow}>
            {/* Protein */}
            <View style={styles.macroStat}>
              <View style={[styles.macroIconContainer, { backgroundColor: colors?.chart?.green ? colors.chart.green + '15' : '#4CAF5015' }]}>
                <Text style={[styles.macroIcon, { color: colors?.chart?.green || '#4CAF50' }]}>P</Text>
              </View>
              <Text style={[styles.macroStatValue, { color: colors.text, fontWeight: '700' }]}>
                {meal.protein || 0}g
              </Text>
              <Text style={[styles.macroStatLabel, { color: colors.textSecondary }]}>
                Protein
              </Text>
            </View>
            
            <View style={styles.macroDivider} />
            
            {/* Carbs */}
            <View style={styles.macroStat}>
              <View style={[styles.macroIconContainer, { backgroundColor: colors?.chart?.blue ? colors.chart.blue + '15' : '#2196F315' }]}>
                <Text style={[styles.macroIcon, { color: colors?.chart?.blue || '#2196F3' }]}>C</Text>
              </View>
              <Text style={[styles.macroStatValue, { color: colors.text, fontWeight: '700' }]}>
                {meal.carbs || 0}g
              </Text>
              <Text style={[styles.macroStatLabel, { color: colors.textSecondary }]}>
                Carbs
              </Text>
            </View>
            
            <View style={styles.macroDivider} />
            
            {/* Fat */}
            <View style={styles.macroStat}>
              <View style={[styles.macroIconContainer, { backgroundColor: colors?.chart?.orange ? colors.chart.orange + '15' : '#FF980015' }]}>
                <Text style={[styles.macroIcon, { color: colors?.chart?.orange || '#FF9800' }]}>F</Text>
              </View>
              <Text style={[styles.macroStatValue, { color: colors.text, fontWeight: '700' }]}>
                {meal.fat || 0}g
              </Text>
              <Text style={[styles.macroStatLabel, { color: colors.textSecondary }]}>
                Fat
              </Text>
            </View>
          </View>
          
          {/* Macro Distribution Bar */}
          <View style={styles.macroDistributionContainer}>
            <View style={[styles.macroDistributionBar, { backgroundColor: colors?.surfaceVariant || '#E0E0E0' }]}>
              {macroPercentages.protein > 0 && (
                <View 
                  style={[
                    styles.macroDistributionSegment, 
                    { 
                      backgroundColor: colors?.chart?.green || '#4CAF50',
                      width: `${macroPercentages.protein}%` 
                    }
                  ]} 
                />
              )}
              {macroPercentages.carbs > 0 && (
                <View 
                  style={[
                    styles.macroDistributionSegment, 
                    { 
                      backgroundColor: colors?.chart?.blue || '#2196F3',
                      width: `${macroPercentages.carbs}%`,
                      marginLeft: macroPercentages.protein > 0 ? 1 : 0
                    }
                  ]} 
                />
              )}
              {macroPercentages.fat > 0 && (
                <View 
                  style={[
                    styles.macroDistributionSegment, 
                    { 
                      backgroundColor: colors?.chart?.orange || '#FF9800',
                      width: `${macroPercentages.fat}%`,
                      marginLeft: (macroPercentages.protein > 0 || macroPercentages.carbs > 0) ? 1 : 0
                    }
                  ]} 
                />
              )}
            </View>
            
            <View style={styles.macroPercentagesRow}>
              <View style={styles.macroPercentageItem}>
                <View style={[styles.macroPercentageDot, { backgroundColor: colors?.chart?.green || '#4CAF50' }]} />
                <Text style={[styles.macroPercentageText, { color: colors.textSecondary }]}>
                  Protein {macroPercentages.protein}%
                </Text>
              </View>
              <View style={styles.macroPercentageItem}>
                <View style={[styles.macroPercentageDot, { backgroundColor: colors?.chart?.blue || '#2196F3' }]} />
                <Text style={[styles.macroPercentageText, { color: colors.textSecondary }]}>
                  Carbs {macroPercentages.carbs}%
                </Text>
              </View>
              <View style={styles.macroPercentageItem}>
                <View style={[styles.macroPercentageDot, { backgroundColor: colors?.chart?.orange || '#FF9800' }]} />
                <Text style={[styles.macroPercentageText, { color: colors.textSecondary }]}>
                  Fat {macroPercentages.fat}%
                </Text>
              </View>
            </View>
          </View>
        </View>
        
        {/* Section Divider */}
        <View style={styles.sectionDivider}>
          <Text style={[styles.sectionTitle, { color: colors?.text || '#000000', fontWeight: '700' }]}>Food Items</Text>
          <View style={[styles.itemCountBadge, { backgroundColor: colors?.primary ? colors.primary + '20' : '#00000020' }]}>
            <Text style={[styles.itemCountText, { color: colors?.primary || '#000000' }]}>
              {meal.items?.length || 0}
            </Text>
          </View>
        </View>
        
        {/* Food Items */}
        <View style={styles.foodItemsContainer}>
          {meal.items && meal.items.map((item, index) => (
            <View 
              key={item.id || index} 
              style={[
                styles.foodItem,
                index === meal.items.length - 1 && { borderBottomWidth: 0 }
              ]}
            >
              {/* Food Item Header */}
              <View style={styles.foodItemHeader}>
                <Text style={[styles.foodItemName, { color: colors?.text || '#000000', fontWeight: '600' }]}>{item.name}</Text>
                <View style={[styles.foodItemCalorieBadge, { backgroundColor: colors?.accent ? colors.accent + '15' : '#FF450015' }]}>
                  <Ionicons name="flame" size={12} color={colors?.accent || '#FF4500'} style={styles.foodItemCalorieIcon} />
                  <Text style={[styles.foodItemCalorieText, { color: colors?.accent || '#FF4500', fontWeight: '700' }]}>
                    {item.calories || 0}
                  </Text>
                </View>
              </View>
              
              {/* Food Item Nutrition */}
              <View style={styles.foodItemNutrition}>
                <View style={styles.foodItemNutrientRow}>
                  <View style={styles.foodItemNutrient}>
                    <Text style={[styles.foodItemNutrientLabel, { color: colors?.textSecondary || '#757575' }]}>
                      Protein
                    </Text>
                    <Text style={[styles.foodItemNutrientValue, { color: colors?.chart?.green || '#4CAF50', fontWeight: '700' }]}>
                      {item.protein || 0}g
                    </Text>
                  </View>
                  
                  <View style={styles.foodItemNutrient}>
                    <Text style={[styles.foodItemNutrientLabel, { color: colors?.textSecondary || '#757575' }]}>
                      Carbs
                    </Text>
                    <Text style={[styles.foodItemNutrientValue, { color: colors?.chart?.blue || '#2196F3', fontWeight: '700' }]}>
                      {item.carbs || 0}g
                    </Text>
                  </View>
                  
                  <View style={styles.foodItemNutrient}>
                    <Text style={[styles.foodItemNutrientLabel, { color: colors?.textSecondary || '#757575' }]}>
                      Fat
                    </Text>
                    <Text style={[styles.foodItemNutrientValue, { color: colors?.chart?.orange || '#FF9800', fontWeight: '700' }]}>
                      {item.fat || 0}g
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          ))}
        </View>
        
        {/* Delete Button */}
        <TouchableOpacity 
          style={[styles.deleteButton, { backgroundColor: colors?.background || '#FFFFFF', borderColor: colors?.danger || '#F44336', borderWidth: 1 }]}
          onPress={handleDeleteMeal}
        >
          <Ionicons name="trash-outline" size={20} color={colors?.danger || '#F44336'} />
          <Text style={[styles.deleteButtonText, { color: colors?.danger || '#F44336' }]}>Delete Meal</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  
  // Loading and Error States
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    marginBottom: 20,
    textAlign: 'center',
  },
  errorButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  errorButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  
  // Meal Header
  mealHeader: {
    flexDirection: 'row',
    padding: 16,
    paddingBottom: 0,
  },
  mealIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  mealHeaderContent: {
    flex: 1,
  },
  mealName: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 6,
  },
  mealMetaInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  mealMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  mealMetaText: {
    fontSize: 14,
    marginLeft: 4,
  },
  metaDivider: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D0D0D0',
    marginHorizontal: 8,
  },
  
  // Nutrition Summary
  nutritionSummary: {
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  caloriesContainer: {
    marginBottom: 20,
  },
  caloriesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  smallIconContainer: {
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 6,
  },
  caloriesLabel: {
    fontSize: 14,
  },
  caloriesValue: {
    fontSize: 28,
    fontWeight: '800',
  },
  caloriesUnit: {
    fontSize: 16,
    fontWeight: '400',
  },
  
  // Macro Stats Row
  macroStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  macroStat: {
    flex: 1,
    alignItems: 'center',
  },
  macroIconContainer: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  macroIcon: {
    fontSize: 14,
    fontWeight: '700',
  },
  macroStatValue: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  macroStatLabel: {
    fontSize: 12,
  },
  macroDivider: {
    width: 1,
    height: 30,
    backgroundColor: 'rgba(0,0,0,0.1)',
    marginHorizontal: 4,
  },
  
  // Macro Distribution
  macroDistributionContainer: {
    marginTop: 4,
  },
  macroDistributionBar: {
    height: 8,
    borderRadius: 4,
    flexDirection: 'row',
    overflow: 'hidden',
    marginBottom: 8,
  },
  macroDistributionSegment: {
    height: '100%',
  },
  macroPercentagesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  macroPercentageItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  macroPercentageDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 4,
  },
  macroPercentageText: {
    fontSize: 12,
    fontWeight: '600',
  },
  
  // Section Divider
  sectionDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 16,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    flex: 1,
  },
  itemCountBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    minWidth: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemCountText: {
    fontSize: 12,
    fontWeight: '600',
  },
  
  // Food Items
  foodItemsContainer: {
    marginHorizontal: 16,
    marginBottom: 24,
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 8,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  foodItem: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  foodItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  foodItemName: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
    marginRight: 12,
  },
  foodItemCalorieBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  foodItemCalorieIcon: {
    marginRight: 4,
  },
  foodItemCalorieText: {
    fontSize: 14,
    fontWeight: '700',
  },
  foodItemNutrition: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  foodItemNutrientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  foodItemNutrient: {
    marginRight: 16,
  },
  foodItemNutrientLabel: {
    fontSize: 12,
    marginBottom: 2,
  },
  foodItemNutrientValue: {
    fontSize: 14,
    fontWeight: '700',
  },
  viewFoodButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    marginLeft: 'auto',
  },
  viewFoodButtonText: {
    fontSize: 12,
    fontWeight: '500',
  },
  nutritionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  nutritionPillText: {
    fontSize: 13,
    marginLeft: 4,
  },
  
  // Delete Button
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 8,
    marginTop: 20,
    marginBottom: 12,
    marginHorizontal: 16,
    borderWidth: 1,
  },
  deleteButtonText: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  editButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default MealDetailsScreen;
  const mealId = route?.params?.mealId;
