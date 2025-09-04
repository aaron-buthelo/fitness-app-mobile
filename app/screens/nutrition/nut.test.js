import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Modal,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import Card from '../../components/common/Card';
import NotificationIcon from '../../components/notifications/NotificationIcon';
import FoodSearchModal from '../../components/nutrition/FoodSearchModal';
import MicronutrientBreakdown from '../../components/nutrition/MicronutrientBreakdown';
import { useTheme } from '../../context/ThemeContext';
import nutritionService from '../../services/nutritionService';

// Default nutrition goals in case service fails
const DEFAULT_GOALS = {
  calories: 2200,
  protein: 120,
  carbs: 250,
  fat: 70,
  water: 2.5
};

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
  if (lowerName.includes('snack')) return colors.chart.purple || '#9C27B0';
  return colors.primary;
};  

const NutritionScreen = ({ navigation, route }) => {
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
  const [refreshing, setRefreshing] = useState(false);
  const [nutritionSummary, setNutritionSummary] = useState(null);
  const [nutritionGoals, setNutritionGoals] = useState(DEFAULT_GOALS);
  const [allMeals, setAllMeals] = useState([]);
  const [meals, setMeals] = useState([]);
  const [searchModalVisible, setSearchModalVisible] = useState(false);
  
  // Date selection states
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [datePickerMode, setDatePickerMode] = useState('calendar');
  
  // Initial data loading
  useEffect(() => {
    loadAllMeals();
    // Using default nutrition goals instead of API call
  }, []);  // Set up navigation focus listener to reload data when screen comes into focus
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      // Reload all meals when the screen comes into focus
      loadAllMeals();
    });

    // Clean up the listener when component unmounts
    return unsubscribe;
  }, [navigation]);
  
  useEffect(() => {
    // Filter meals based on selected date
    filterMealsByDate();
  }, [selectedDate, allMeals]);
  
  const loadAllMeals = async () => {
    try {
      setRefreshing(true);
      const allMealsData = await nutritionService.getMeals();
      setAllMeals(allMealsData);
    } catch (error) {
      console.error('Error loading all meals:', error);
      Alert.alert('Error', 'Failed to load meal data');
    } finally {
      setRefreshing(false);
    }
  };
  
  const filterMealsByDate = () => {
    // Format selected date to YYYY-MM-DD for comparison
    const selectedDateStr = selectedDate.toISOString().split('T')[0];
    
    // Filter meals that match the selected date
    const filteredMeals = allMeals.filter(meal => {
      const mealDate = new Date(meal.date).toISOString().split('T')[0];
      return mealDate === selectedDateStr;
    });
    
    setMeals(filteredMeals);
    
    // Calculate nutrition totals from filtered meals
    calculateNutritionTotals(filteredMeals);
  };
  
  const calculateNutritionTotals = (mealsForDay) => {
    const totals = {
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      fiber: 0,
      sugar: 0,
      micronutrients: {
        vitamins: [],
        minerals: [],
        keyMicronutrients: {}
      }
    };
    
    mealsForDay.forEach(meal => {
      if (meal.items && meal.items.length > 0) {
        meal.items.forEach(item => {
          totals.calories += parseFloat(item.calories) || 0;
          totals.protein += parseFloat(item.protein) || 0;
          totals.carbs += parseFloat(item.carbs) || 0;
          totals.fat += parseFloat(item.fat) || 0;
          totals.fiber += parseFloat(item.fiber) || 0;
          totals.sugar += parseFloat(item.sugar) || 0;
        });
      }
    });
    
    setNutritionSummary(totals);
  };
  
  const handleRefresh = () => {
    loadAllMeals();
  };
  
  const handleAddMeal = () => {
    // Pass the selected date to the AddMeal screen
    navigation.navigate('AddMeal', { 
      selectedDate: selectedDate.toISOString(),
      onMealAdded: () => loadAllMeals() // Callback to refresh meals after adding
    });
  };
  
  const handleViewMeal = (mealId) => {
    navigation.navigate('MealDetails', { 
      mealId,
      onMealUpdated: () => loadAllMeals() // Callback to refresh meals after updating
    });
  };
  
  const handleViewFoodDetails = (food) => {
    console.log('Navigating to food details for:', food.id);
    navigation.navigate('FoodDetails', { foodId: food.id });
    setSearchModalVisible(false);
  };
  
  const calculatePercentage = (value, goal) => {
    if (!goal) return 0;
    return Math.min(Math.round((value / goal) * 100), 100);
  };
  
  // Date handling functions
  const handleDateChange = (event, date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (date) {
      setSelectedDate(date);
    }
  };
  
  const showDatePickerModal = () => {
    setShowDatePicker(true);
  };
  
  const formatDate = (date) => {
    const options = { month: 'short', day: 'numeric' };
    return date.toLocaleDateString(undefined, options);
  };
  
  const goToPreviousDay = () => {
    const prevDay = new Date(selectedDate);
    prevDay.setDate(prevDay.getDate() - 1);
    setSelectedDate(prevDay);
  };
  
  const goToNextDay = () => {
    const nextDay = new Date(selectedDate);
    nextDay.setDate(nextDay.getDate() + 1);
    const today = new Date();
    // Don't allow selecting future dates
    if (nextDay <= today) {
      setSelectedDate(nextDay);
    }
  };
  
  const goToToday = () => {
    setSelectedDate(new Date());
  };
  
  const isToday = (date) => {
    const today = new Date();
    return date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear();
  };
  
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={[colors.primary, colors.primaryDark]}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <Text style={[styles.headerTitle, { color: colors.textInverse }]}>
            Nutrition
          </Text>
          <NotificationIcon />
        </View>
      </LinearGradient>
      
      {/* Date Selector */}
      <View style={[styles.dateSelector, { backgroundColor: colors.surface, shadowColor: colors.shadow }]}>
        <TouchableOpacity 
          style={styles.dateArrow}
          onPress={goToPreviousDay}
        >
          <View style={[styles.arrowContainer, { backgroundColor: colors.surfaceVariant }]}>
            <Ionicons name="chevron-back" size={20} color={colors.primary} />
          </View>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.dateDisplay, { backgroundColor: colors.primaryContainer }]}
          onPress={showDatePickerModal}
        >
          <View style={styles.iconTextContainer}>
            <View style={styles.iconContainer}>
              <Ionicons name="calendar-outline" size={18} color={colors.primary} />
            </View>
            <Text style={[styles.dateText, { color: colors.onPrimaryContainer }]}>
              {isToday(selectedDate) ? 'Today' : formatDate(selectedDate)}
            </Text>
          </View>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.dateArrow}
          onPress={goToNextDay}
          disabled={isToday(selectedDate)}
        >
          <View style={[styles.arrowContainer, { 
            backgroundColor: isToday(selectedDate) ? colors.surfaceVariant + '80' : colors.surfaceVariant 
          }]}>
            <Ionicons 
              name="chevron-forward" 
              size={20} 
              color={isToday(selectedDate) ? colors.textDisabled : colors.primary} 
            />
          </View>
        </TouchableOpacity>
      </View>
      
      {!isToday(selectedDate) && (
        <TouchableOpacity 
          style={[styles.todayButton, { backgroundColor: colors.primaryContainer }]}
          onPress={goToToday}
        >
          <Ionicons name="today-outline" size={16} color={colors.onPrimaryContainer} style={{marginRight: 4}} />
          <Text style={[styles.todayButtonText, { color: colors.onPrimaryContainer }]}>
            Go to Today
          </Text>
        </TouchableOpacity>
      )}
      
      {/* Date Picker Modal */}
      {showDatePicker && (
        Platform.OS === 'ios' ? (
          <Modal
            transparent={true}
            animationType="slide"
            visible={showDatePicker}
          >
            <View style={styles.datePickerModalContainer}>
              <View style={[styles.datePickerContainer, { backgroundColor: colors.surface }]}>
                <View style={styles.datePickerHeader}>
                  <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                    <Text style={[styles.datePickerCancel, { color: colors.primary }]}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                    <Text style={[styles.datePickerDone, { color: colors.primary }]}>Done</Text>
                  </TouchableOpacity>
                </View>
                <DateTimePicker
                  value={selectedDate}
                  mode="date"
                  display="spinner"
                  onChange={handleDateChange}
                  maximumDate={new Date()}
                  style={styles.datePicker}
                />
              </View>
            </View>
          </Modal>
        ) : (
          <DateTimePicker
            value={selectedDate}
            mode="date"
            display="default"
            onChange={handleDateChange}
            maximumDate={new Date()}
          />
        )
      )}
      
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        {meals.length > 0 ? (
          <>
            {/* Daily Summary Card - Only show when meals exist */}
            <Card style={styles.summaryCard}>
              <Text style={[styles.cardTitle, { color: colors.text }]}>Daily Summary</Text>
              <Text style={[styles.dateText, { color: colors.textSecondary }]}>
                {formatDate(selectedDate)}
              </Text>
              
              {/* Calories */}
              <View style={styles.nutrientRow}>
                <View style={styles.nutrientLabelContainer}>
                  <Text style={[styles.nutrientLabel, { color: colors.text }]}>Calories</Text>
                  <Text style={[styles.nutrientValue, { color: colors.textSecondary }]}>
                    {nutritionSummary?.calories || 0} / {nutritionGoals.calories} kcal
                  </Text>
                </View>
                <View style={styles.progressContainer}>
                  <View 
                    style={[
                      styles.progressBar, 
                      { backgroundColor: colors.surfaceVariant }
                    ]}
                  >
                    <View 
                      style={[
                        styles.progressFill, 
                        { 
                          backgroundColor: colors.primary,
                          width: `${calculatePercentage(nutritionSummary?.calories || 0, nutritionGoals.calories)}%` 
                        }
                      ]}
                    />
                  </View>
                  <Text style={[styles.percentageText, { color: colors.textSecondary }]}>
                    {calculatePercentage(nutritionSummary?.calories || 0, nutritionGoals.calories)}%
                  </Text>
                </View>
              </View>
              
              {/* Macronutrients */}
              <View style={styles.macroContainer}>
                <MacroNutrient 
                  label="Protein" 
                  value={nutritionSummary?.protein || 0}
                  goal={nutritionGoals.protein}
                  unit="g"
                  color={colors.chart.green}
                  colors={colors}
                />
                <MacroNutrient 
                  label="Carbs" 
                  value={nutritionSummary?.carbs || 0}
                  goal={nutritionGoals.carbs}
                  unit="g"
                  color={colors.chart.blue}
                  colors={colors}
                />
                <MacroNutrient 
                  label="Fat" 
                  value={nutritionSummary?.fat || 0}
                  goal={nutritionGoals.fat}
                  unit="g"
                  color={colors.chart.orange}
                  colors={colors}
                />
              </View>
            </Card>
            
            {/* Micronutrients Breakdown - Only show when meals exist */}
            {nutritionSummary && (
              <MicronutrientBreakdown nutritionData={nutritionSummary} />
            )}
            
            {/* Today's Meals - Only show when meals exist */}
            <View style={styles.mealsSection}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionTitleContainer}>
                  <Ionicons name="restaurant" size={22} color={colors.primary} style={styles.sectionIcon} />
                  <Text style={[styles.sectionTitle, { color: colors.text }]}>
                    {isToday(selectedDate) ? "Today's Meals" : `Meals on ${formatDate(selectedDate)}`}
                  </Text>
                </View>
              </View>
              
              {meals.map((meal) => (
                <TouchableOpacity 
                  key={meal.id} 
                  style={[styles.mealCard, { backgroundColor: colors.surface }]}
                  onPress={() => handleViewMeal(meal.id)}
                >
                  <View style={styles.mealHeader}>
                    <View style={styles.mealNameContainer}>
                      <View style={[styles.mealTypeIndicator, { backgroundColor: getMealColor(meal.name, colors) }]} />
                      <Text style={[styles.mealName, { color: colors.text }]}>{meal.name}</Text>
                    </View>
                    <Text style={[styles.mealTime, { color: colors.textSecondary }]}>{meal.time}</Text>
                  </View>
                  
                  <View style={styles.mealDetails}>
                    <View style={styles.caloriesContainer}>
                      <Ionicons name="flame-outline" size={16} color={colors.primary} style={styles.caloriesIcon} />
                      <Text style={[styles.mealCalories, { color: colors.text }]}>
                        {meal.calories} kcal
                      </Text>
                    </View>
                    <View style={styles.mealMacros}>
                      <View style={[styles.macroChip, { backgroundColor: colors?.chart?.green ? colors.chart.green + '20' : '#4CAF5020' }]}>
                        <Text style={[styles.mealMacro, { color: colors?.chart?.green || '#4CAF50' }]}>
                          P: {meal.items.reduce((sum, item) => sum + (item.protein || 0), 0)}g
                        </Text>
                      </View>
                      <View style={[styles.macroChip, { backgroundColor: colors?.chart?.blue ? colors.chart.blue + '20' : '#2196F320' }]}>
                        <Text style={[styles.mealMacro, { color: colors?.chart?.blue || '#2196F3' }]}>
                          C: {meal.items.reduce((sum, item) => sum + (item.carbs || 0), 0)}g
                        </Text>
                      </View>
                      <View style={[styles.macroChip, { backgroundColor: colors?.chart?.orange ? colors.chart.orange + '20' : '#FF980020' }]}>
                        <Text style={[styles.mealMacro, { color: colors?.chart?.orange || '#FF9800' }]}>
                          F: {meal.items.reduce((sum, item) => sum + (item.fat || 0), 0)}g
                        </Text>
                      </View>
                    </View>
                  </View>
                
                  <View style={styles.mealItemsContainer}>
                    <View style={styles.mealItemsHeader}>
                      <Text style={[styles.mealItemsTitle, { color: colors.textSecondary }]}>
                        Food Items ({meal.items.length})
                      </Text>
                    </View>
                    <View style={styles.mealItems}>
                      {meal.items.slice(0, 2).map((item, index) => (
                        <Text 
                          key={index} 
                          style={[styles.mealItemText, { color: colors.textSecondary }]}
                          numberOfLines={1}
                        >
                          • {item.name}
                        </Text>
                      ))}
                      {meal.items.length > 2 && (
                        <Text style={[styles.mealItemMore, { color: colors.primary }]}>
                          +{meal.items.length - 2} more items
                        </Text>
                      )}
                    </View>
                  </View>
                  
                  <View style={[styles.viewDetailsButton, { backgroundColor: colors.surfaceVariant }]}>
                    <Text style={[styles.viewDetailsText, { color: colors.primary }]}>View Details</Text>
                    <Ionicons 
                      name="chevron-forward" 
                      size={16} 
                      color={colors.primary}
                    />
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </>
        ) : (
          <View style={styles.emptyContainer}>
            <Ionicons name="restaurant-outline" size={60} color={colors.textTertiary} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              {isToday(selectedDate) 
                ? 'No meals recorded today' 
                : `No meals recorded on ${formatDate(selectedDate)}`}
            </Text>
            <TouchableOpacity
              style={[styles.emptyButton, { backgroundColor: colors.primary }]}
              onPress={handleAddMeal}
            >
              <Text style={[styles.emptyButtonText, { color: colors.textInverse }]}>
                Add Meal
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
      
      {/* Floating Action Button for adding meals */}
      <TouchableOpacity 
        style={[styles.fab, { backgroundColor: colors.primary }]}
        onPress={handleAddMeal}
      >
        <Ionicons name="add" size={24} color="white" />
      </TouchableOpacity>
      
      {/* Food Search Modal */}
      <FoodSearchModal 
        visible={searchModalVisible}
        onClose={() => setSearchModalVisible(false)}
        onSelectFood={() => {}}
        onViewDetails={handleViewFoodDetails}
      />
    </View>
  );
};

// Helper component for macronutrients
const MacroNutrient = ({ label, value, goal, unit, color, colors }) => {
  const percentage = goal ? Math.min(Math.round((value / goal) * 100), 100) : 0;
  
  return (
    <View style={styles.macroItem}>
      <View style={styles.macroLabelContainer}>
        <Text style={[styles.macroLabel, { color: colors.text }]}>{label}</Text>
        <Text style={[styles.macroValue, { color: colors.textSecondary }]}>
          {value} / {goal} {unit}
        </Text>
      </View>
      <View style={styles.macroProgressContainer}>
        <View 
          style={[
            styles.macroProgressBar, 
            { backgroundColor: color + '30' }
          ]}
        >
          <View 
            style={[
              styles.macroProgressFill, 
              { 
                backgroundColor: color,
                width: `${percentage}%` 
              }
            ]}
          />
        </View>
        <Text style={[styles.macroPercentage, { color: colors.textSecondary }]}>
          {percentage}%
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 40,
    paddingBottom: 16,
    paddingHorizontal: 20,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
  },
  dateSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 12,
    borderRadius: 12,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  dateArrow: {
    padding: 4,
  },
  arrowContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dateDisplay: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    justifyContent: 'center',
  },
  iconTextContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dateText: {
    fontSize: 16,
    marginLeft: 8,
    fontWeight: '600',
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  todayButton: {
    flexDirection: 'row',
    alignSelf: 'center',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 16,
    marginBottom: 12,
  },
  todayButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  datePickerModalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  datePickerContainer: {
    padding: 16,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  datePickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  datePickerCancel: {
    fontSize: 16,
    fontWeight: '500',
  },
  datePickerDone: {
    fontSize: 16,
    fontWeight: '600',
  },
  datePicker: {
    height: 200,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  summaryCard: {
    padding: 16,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  dateText: {
    fontSize: 14,
    marginBottom: 16,
  },
  nutrientRow: {
    marginBottom: 16,
  },
  nutrientLabelContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  nutrientLabel: {
    fontSize: 16,
    fontWeight: '500',
  },
  nutrientValue: {
    fontSize: 14,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    flex: 1,
    marginRight: 8,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  percentageText: {
    fontSize: 12,
    width: 30,
    textAlign: 'right',
  },
  macroContainer: {
    marginTop: 8,
  },
  macroItem: {
    marginBottom: 12,
  },
  macroLabelContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  macroLabel: {
    fontSize: 14,
  },
  macroValue: {
    fontSize: 12,
  },
  macroProgressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  macroProgressBar: {
    height: 6,
    borderRadius: 3,
    flex: 1,
    marginRight: 8,
    overflow: 'hidden',
  },
  macroProgressFill: {
    height: '100%',
    borderRadius: 3,
  },
  macroPercentage: {
    fontSize: 12,
    width: 30,
    textAlign: 'right',
  },
  micronutrientCard: {
    padding: 16,
    marginBottom: 16,
  },
  mealsSection: {
    marginTop: 16,
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionIcon: {
    marginRight: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 16,
  },
  addButtonText: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 4,
  },
  mealCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  mealHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  mealNameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  mealTypeIndicator: {
    width: 4,
    height: 20,
    borderRadius: 2,
    marginRight: 8,
  },
  mealName: {
    fontSize: 18,
    fontWeight: '600',
  },
  mealTime: {
    fontSize: 14,
    fontWeight: '500',
    backgroundColor: 'rgba(0,0,0,0.05)',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 12,
  },
  mealDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  caloriesContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  caloriesIcon: {
    marginRight: 4,
  },
  mealCalories: {
    fontSize: 16,
    fontWeight: '600',
  },
  mealMacros: {
    flexDirection: 'row',
  },
  macroChip: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 12,
    marginLeft: 6,
  },
  mealMacro: {
    fontSize: 12,
    fontWeight: '600',
  },
  mealItemsContainer: {
    marginBottom: 12,
  },
  mealItemsHeader: {
    marginBottom: 6,
  },
  mealItemsTitle: {
    fontSize: 14,
    fontWeight: '500',
  },
  mealItems: {
    paddingLeft: 4,
  },
  mealItemText: {
    fontSize: 14,
    marginBottom: 4,
  },
  mealItemMore: {
    fontSize: 14,
    fontWeight: '500',
    marginTop: 2,
  },
  viewDetailsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 8,
  },
  viewDetailsText: {
    fontSize: 14,
    fontWeight: '600',
    marginRight: 4,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 16,
    marginTop: 16,
    marginBottom: 24,
  },
  emptyButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  emptyButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  searchFoodButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    marginTop: 8,
  },
  searchFoodButtonText: {
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 8,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  mealTypeIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  statValue: {
    fontSize: 17,
    fontWeight: '700',
    marginTop: 3,
    marginBottom: 1,
  },
});

export default NutritionScreen;
