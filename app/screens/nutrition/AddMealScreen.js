import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import AppHeader from '../../components/common/AppHeader';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import BarcodeScannerModal from '../../components/nutrition/BarcodeScannerModal';
import FoodSearchModal from '../../components/nutrition/FoodSearchModal';
import SimpleFoodImageCapture from '../../components/nutrition/SimpleFoodImageCapture';
import { useTheme } from '../../context/ThemeContext';

const AddMealScreen = ({ route, navigation }) => {
  // Get theme context
  const theme = useTheme();
  const colors = theme?.colors || {};
  const typography = theme?.typography || {};
  const spacing = theme?.spacing || {};
  const borderRadius = theme?.borderRadius || {};
  
  // Initialize with simple default values
  const [name, setName] = useState('');
  const [timeDate, setTimeDate] = useState(new Date());
  const [timeString, setTimeString] = useState('');
  const [showTimePicker, setShowTimePicker] = useState(false);
  
  // Initialize date - check if a date was passed from NutritionScreen
  const [date, setDate] = useState(() => {
    // First check if a selectedDate was passed from the NutritionScreen
    if (route.params?.selectedDate) {
      try {
        const parsedDate = new Date(route.params.selectedDate);
        if (!isNaN(parsedDate.getTime())) {
          return parsedDate;
        }
      } catch (e) {
        console.error('Error parsing selectedDate from params:', e);
      }
    }
    
    // Default to current date if no valid date is provided
    return new Date();
  });
  
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [notes, setNotes] = useState('');
  const [foodItems, setFoodItems] = useState([]);
  const [foodImages, setFoodImages] = useState({});
  
  // Modal state
  const [foodSearchModalVisible, setFoodSearchModalVisible] = useState(false);
  const [barcodeScannerVisible, setBarcodeScannerVisible] = useState(false);
  const [selectedFoodItemId, setSelectedFoodItemId] = useState(null);
  
  // Format time for display
  const formatTime = (date) => {
    return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  };

  // Handle time picker changes
  const onTimeChange = (event, selectedTime) => {
    setShowTimePicker(Platform.OS === 'ios');
    if (selectedTime) {
      setTimeDate(selectedTime);
      setTimeString(formatTime(selectedTime));
    }
  };

  // Show time picker
  const showTimePickerModal = () => {
    setShowTimePicker(true);
  };
  
  // Format date for display
  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  // Handle date picker changes
  const onDateChange = (event, selectedDate) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setDate(selectedDate);
    }
  };

  // Show date picker
  const showDatePickerModal = () => {
    setShowDatePicker(true);
  };
  
  // Load meal data safely
  useEffect(() => {
    try {
      if (route?.params?.meal) {
        const meal = route.params.meal;
        if (typeof meal.name === 'string') setName(meal.name);
        
        // Handle time - try to parse it if it's a string
        if (typeof meal.time === 'string') {
          try {
            // Try to parse the time string into a Date object
            const today = new Date();
            const [hours, minutes] = meal.time.split(':').map(Number);
            if (!isNaN(hours) && !isNaN(minutes)) {
              const timeDate = new Date(today);
              timeDate.setHours(hours, minutes, 0);
              setTimeDate(timeDate);
              setTimeString(formatTime(timeDate));
            } else {
              // If parsing fails, just use the string as is
              setTimeString(meal.time);
              setTimeDate(new Date());
            }
          } catch (e) {
            // If any error occurs, just use the string as is
            setTimeString(meal.time);
            setTimeDate(new Date());
          }
        } else {
          // Default to current time
          const now = new Date();
          setTimeDate(now);
          setTimeString(formatTime(now));
        }
        if (meal.date) {
          const mealDate = meal.date instanceof Date ? meal.date : new Date(meal.date);
          if (!isNaN(mealDate.getTime())) setDate(mealDate);
        }
        if (typeof meal.notes === 'string') setNotes(meal.notes);
        if (Array.isArray(meal.items)) setFoodItems(meal.items);
        if (meal.images && typeof meal.images === 'object') setFoodImages(meal.images);
      }
    } catch (error) {
      console.error('Error setting meal data:', error);
    }
  }, [route?.params?.meal]);
  
  // Determine if we're editing
  const isEditing = !!route?.params?.meal;
  
  // Handle adding a new food item
  const handleAddFoodItem = () => {
    const newFoodItem = {
      id: Date.now().toString(),
      name: '',
      calories: '',
      protein: '',
      carbs: '',
      fat: ''
    };
    
    setFoodItems([...foodItems, newFoodItem]);
  };
  
  // Handle updating a food item
  const handleUpdateFoodItem = (id, field, value) => {
    const updatedFoodItems = foodItems.map(item => {
      if (item.id === id) {
        const updatedItem = { ...item, [field]: value };
        
        // If the field is 'portion', recalculate nutrition values
        if (field === 'portion') {
          const portion = parseFloat(value) || 0;
          
          // Base values (per single serving)
          const baseCalories = item.baseCalories || item.calories || 0;
          const baseProtein = item.baseProtein || item.protein || 0;
          const baseCarbs = item.baseCarbs || item.carbs || 0;
          const baseFat = item.baseFat || item.fat || 0;
          const baseFiber = item.baseFiber || item.fiber || 0;
          const baseSugar = item.baseSugar || item.sugar || 0;
          
          // Store base values if not already stored
          if (!item.baseCalories) {
            updatedItem.baseCalories = item.calories || 0;
            updatedItem.baseProtein = item.protein || 0;
            updatedItem.baseCarbs = item.carbs || 0;
            updatedItem.baseFat = item.fat || 0;
            updatedItem.baseFiber = item.fiber || 0;
            updatedItem.baseSugar = item.sugar || 0;
          }
          
          // Calculate scaled values
          updatedItem.calories = Math.round(baseCalories * portion);
          updatedItem.protein = Math.round(baseProtein * portion);
          updatedItem.carbs = Math.round(baseCarbs * portion);
          updatedItem.fat = Math.round(baseFat * portion);
          updatedItem.fiber = Math.round(baseFiber * portion);
          updatedItem.sugar = Math.round(baseSugar * portion);
          
          // Update nutrition object with scaled values
          if (updatedItem.nutrition) {
            updatedItem.nutrition = {
              ...updatedItem.nutrition,
              calories: updatedItem.calories,
              protein: updatedItem.protein,
              carbs: updatedItem.carbs,
              fat: updatedItem.fat,
              fiber: updatedItem.fiber,
              sugar: updatedItem.sugar
            };
          }
          
          console.log(`Updated portion to ${portion}. New values: Calories: ${updatedItem.calories}, Protein: ${updatedItem.protein}g`);
        }
        
        return updatedItem;
      }
      return item;
    });
    
    setFoodItems(updatedFoodItems);
  };
  
  // Handle removing a food item
  const handleRemoveFoodItem = (id) => {
    const updatedFoodItems = foodItems.filter(item => item.id !== id);
    setFoodItems(updatedFoodItems);
    
    // Also remove any associated image
    if (foodImages[id]) {
      const updatedFoodImages = { ...foodImages };
      delete updatedFoodImages[id];
      setFoodImages(updatedFoodImages);
    }
  };
  
  // Handle opening food search modal for a specific food item
  const handleOpenFoodSearch = (foodId) => {
    setSelectedFoodItemId(foodId);
    setFoodSearchModalVisible(true);
  };
  
  // Handle opening barcode scanner for a specific food item
  const handleOpenBarcodeScanner = (foodId) => {
    setSelectedFoodItemId(foodId);
    setBarcodeScannerVisible(true);
  };
  
  // Handle food selection from search or barcode
  const handleFoodSelected = (foodData) => {
    if (!selectedFoodItemId) return;
    
    console.log("Food selected in AddMealScreen:", JSON.stringify(foodData, null, 2));
    
    const updatedFoodItems = foodItems.map(item => {
      if (item.id === selectedFoodItemId) {
        // Get portion value (default to 1 if not specified)
        const portion = foodData.portion || 1;
        
        // Get nutrition values from either direct properties or nested nutrition object
        const calories = foodData.calculatedCalories || foodData.calories || (foodData.nutrition && foodData.nutrition.calories) || 0;
        const protein = foodData.calculatedProtein || foodData.protein || (foodData.nutrition && foodData.nutrition.protein) || 0;
        const carbs = foodData.calculatedCarbs || foodData.carbs || (foodData.nutrition && foodData.nutrition.carbs) || 0;
        const fat = foodData.calculatedFat || foodData.fat || (foodData.nutrition && foodData.nutrition.fat) || 0;
        const fiber = foodData.calculatedFiber || foodData.fiber || (foodData.nutrition && foodData.nutrition.fiber) || 0;
        const sugar = foodData.calculatedSugar || foodData.sugar || (foodData.nutrition && foodData.nutrition.sugar) || 0;
        
        // Extract micronutrients if available
        const micronutrients = foodData.micronutrients || 
                              (foodData.nutrition && foodData.nutrition.micronutrients) || 
                              null;
        
        console.log(`Adding food item with: Calories: ${calories}, Protein: ${protein}g, Carbs: ${carbs}g, Fat: ${fat}g`);
        if (micronutrients) {
          console.log(`Micronutrients found: ${micronutrients.vitamins?.length || 0} vitamins, ${micronutrients.minerals?.length || 0} minerals`);
        }
        
        return {
          ...item,
          name: foodData.name,
          calories: calories,
          protein: protein,
          carbs: carbs,
          fat: fat,
          fiber: fiber,
          sugar: sugar,
          // Store base values for portion calculations
          baseCalories: calories,
          baseProtein: protein,
          baseCarbs: carbs,
          baseFat: fat,
          // Store portion value
          portion,
          // Add any additional nutrition data
          barcode: foodData.barcode || '',
          brand: foodData.brandName || foodData.brand || '',
          servingDescription: foodData.servingDescription || '',
          // Store micronutrients data
          nutrition: {
            calories: calories,
            protein: protein,
            carbs: carbs,
            fat: fat,
            fiber: fiber,
            sugar: sugar,
            micronutrients: micronutrients
          }
        };
      }
      return item;
    });
    
    setFoodItems(updatedFoodItems);
    
    // If the food has an image URL, save it
    if (foodData.imageUrl) {
      setFoodImages(prev => ({
        ...prev,
        [selectedFoodItemId]: foodData.imageUrl
      }));
    }
  };
  
  // Handle food image capture
  const handleFoodImageCaptured = (foodId, imageUri) => {
    if (imageUri === null) {
      // Remove the image if null is passed
      const updatedFoodImages = { ...foodImages };
      delete updatedFoodImages[foodId];
      setFoodImages(updatedFoodImages);
    } else {
      // Add or update the image
      setFoodImages(prev => ({
        ...prev,
        [foodId]: imageUri
      }));
    }
  };
  
  // Calculate total macros
  const calculateTotals = () => {
    return foodItems.reduce((totals, item) => {
      const calories = parseFloat(item.calories) || 0;
      const protein = parseFloat(item.protein) || 0;
      const carbs = parseFloat(item.carbs) || 0;
      const fat = parseFloat(item.fat) || 0;
      
      return {
        calories: totals.calories + calories,
        protein: totals.protein + protein,
        carbs: totals.carbs + carbs,
        fat: totals.fat + fat
      };
    }, { calories: 0, protein: 0, carbs: 0, fat: 0 });
  };
  
  const totals = calculateTotals();
  
  // Handle saving the meal
  const handleSaveMeal = () => {
    // Validate form
    if (!name.trim()) {
      Alert.alert('Missing Information', 'Please enter a meal name');
      return;
    }
    
    if (!timeString.trim()) {
      Alert.alert('Missing Information', 'Please select a meal time');
      return;
    }
    
    if (foodItems.length === 0) {
      Alert.alert('Missing Information', 'Please add at least one food item');
      return;
    }
    
    // Create meal object
    const mealData = {
      id: route?.params?.meal?.id || Date.now().toString(),
      name,
      time: timeString,
      date: new Date(date).toISOString(),
      notes,
      items: foodItems.map(item => ({
        ...item,
        imageUri: foodImages[item.id] || null
      })),
      ...totals,
      images: foodImages,
      // Add nutrition object with micronutrients
      nutrition: {
        calories: totals.calories,
        protein: totals.protein,
        carbs: totals.carbs,
        fat: totals.fat,
        // Combine micronutrients from all food items
        micronutrients: combineAllMicronutrients(foodItems)
      }
    };
    
    try {
      // Save to storage using the nutrition service
      const nutritionService = require('../../services/nutritionService').default;
      
      if (isEditing) {
        nutritionService.updateMeal(mealData)
          .then(() => {
            Alert.alert('Success', 'Meal updated successfully');
            navigation.goBack();
          })
          .catch(error => {
            console.error('Error updating meal:', error);
            Alert.alert('Error', 'Failed to update meal');
          });
      } else {
        nutritionService.addMeal(mealData)
          .then(() => {
            Alert.alert('Success', 'Meal saved successfully');
            navigation.goBack();
          })
          .catch(error => {
            console.error('Error saving meal:', error);
            Alert.alert('Error', 'Failed to save meal');
          });
      }
    } catch (error) {
      console.error('Error saving meal:', error);
      Alert.alert('Error', 'Failed to save meal. Please try again.');
    }
  };
  
  // Helper function to combine micronutrients from all food items
  const combineAllMicronutrients = (items) => {
    // Initialize empty micronutrients object
    const combined = {
      vitamins: [],
      minerals: [],
      keyMicronutrients: {}
    };
    
    // Track vitamins and minerals by name to avoid duplicates
    const vitaminMap = {};
    const mineralMap = {};
    const keyNutrientMap = {};
    
    // Process each food item
    items.forEach(item => {
      if (!item.nutrition || !item.nutrition.micronutrients) return;
      
      const micronutrients = item.nutrition.micronutrients;
      
      // Process vitamins
      if (micronutrients.vitamins && Array.isArray(micronutrients.vitamins)) {
        micronutrients.vitamins.forEach(vitamin => {
          const name = vitamin.name;
          if (!vitaminMap[name]) {
            vitaminMap[name] = { ...vitamin };
          } else {
            vitaminMap[name].value += vitamin.value;
            if (vitamin.percentDailyValue) {
              vitaminMap[name].percentDailyValue = (vitaminMap[name].percentDailyValue || 0) + vitamin.percentDailyValue;
            }
          }
        });
      }
      
      // Process minerals
      if (micronutrients.minerals && Array.isArray(micronutrients.minerals)) {
        micronutrients.minerals.forEach(mineral => {
          const name = mineral.name;
          if (!mineralMap[name]) {
            mineralMap[name] = { ...mineral };
          } else {
            mineralMap[name].value += mineral.value;
            if (mineral.percentDailyValue) {
              mineralMap[name].percentDailyValue = (mineralMap[name].percentDailyValue || 0) + mineral.percentDailyValue;
            }
          }
        });
      }
      
      // Process key micronutrients
      if (micronutrients.keyMicronutrients) {
        Object.entries(micronutrients.keyMicronutrients).forEach(([key, nutrient]) => {
          if (!keyNutrientMap[key]) {
            keyNutrientMap[key] = { ...nutrient };
          } else {
            keyNutrientMap[key].value += nutrient.value;
            if (nutrient.percentDailyValue) {
              keyNutrientMap[key].percentDailyValue = (keyNutrientMap[key].percentDailyValue || 0) + nutrient.percentDailyValue;
            }
          }
        });
      }
    });
    
    // Convert maps back to arrays
    combined.vitamins = Object.values(vitaminMap);
    combined.minerals = Object.values(mineralMap);
    combined.keyMicronutrients = keyNutrientMap;
    
    console.log(`Combined micronutrients: ${combined.vitamins.length} vitamins, ${combined.minerals.length} minerals`);
    
    return combined;
  };
  
  // If theme is not loaded yet, show a simple loading view
  // if (!themeLoaded) {
  //   return (
  //     <View style={[styles.container, { backgroundColor: defaultColors.background }]}>
  //       <View style={styles.loadingContainer}>
  //         <Text style={{ color: defaultColors.text }}>Loading...</Text>
  //       </View>
  //     </View>
  //   );
  // }
  
  // Meal type options
  const mealTypes = [
    'Breakfast',
    'Lunch',
    'Dinner',
    'Snack',
    'Pre-workout',
    'Post-workout'
  ];
  
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <AppHeader 
        title={isEditing ? 'Edit Meal' : 'Add Meal'} 
        leftIcon={<Ionicons name="arrow-back" size={24} color={colors.textInverse} />}
        onLeftPress={() => navigation.goBack()}
      />
      
      <ScrollView 
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Basic Info Card */}
        <Card style={styles.card}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Basic Information</Text>
          
          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel, { color: colors.text }]}>Meal Name</Text>
            <View style={styles.mealTypeSelector}>
              {mealTypes.map((type, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.mealTypeOption,
                    { borderColor: colors.border },
                    name === type && styles.mealTypeOptionSelected,
                    name === type && { backgroundColor: colors.primary }
                  ]}
                  onPress={() => setName(type)}
                >
                  <Text style={[
                    styles.mealTypeText,
                    { color: colors.text },
                    name === type && { color: colors.textInverse }
                  ]}>
                    {type}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          
          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel, { color: colors.text }]}>Time</Text>
            <TouchableOpacity 
              style={[styles.timeSelector, { 
                backgroundColor: colors.surface, 
                borderColor: colors.border 
              }]}
              onPress={showTimePickerModal}
            >
              <Text style={[styles.timeText, { color: colors.text }]}>
                {timeString || 'Select time'}
              </Text>
              <Ionicons name="time" size={20} color={colors.primary} />
            </TouchableOpacity>
            
            {showTimePicker && (
              <DateTimePicker
                value={timeDate}
                mode="time"
                is24Hour={false}
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={onTimeChange}
                style={styles.timePicker}
              />
            )}
          </View>
          
          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel, { color: colors.text }]}>Date</Text>
            <TouchableOpacity 
              style={[styles.dateSelector, { 
                backgroundColor: colors.surface, 
                borderColor: colors.border 
              }]}
              onPress={showDatePickerModal}
            >
              <Text style={[styles.dateText, { color: colors.text }]}>
                {formatDate(date)}
              </Text>
              <Ionicons name="calendar" size={20} color={colors.primary} />
            </TouchableOpacity>
            
            {showDatePicker && (
              <DateTimePicker
                value={date}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={onDateChange}
                style={styles.datePicker}
              />
            )}
          </View>
        </Card>
        
        {/* Food Items Card */}
        <Card style={styles.card}>
          <View style={styles.foodItemsHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Food Items</Text>
            <TouchableOpacity 
              style={[styles.addFoodButton, { backgroundColor: colors.primary }]}
              onPress={handleAddFoodItem}
            >
              <Ionicons name="add" size={20} color={colors.textInverse} />
              <Text style={[styles.addFoodText, { color: colors.textInverse }]}>Add Food</Text>
            </TouchableOpacity>
          </View>
          
          {foodItems.length === 0 ? (
            <View style={[styles.emptyFoodItems, { 
              backgroundColor: colors.surfaceVariant, 
              borderColor: colors.border 
            }]}>
              <Text style={[styles.emptyText, { color: colors.text }]}>No food items added yet</Text>
              <Text style={[styles.emptySubtext, { color: colors.textSecondary }]}>Tap the button above to add food items</Text>
            </View>
          ) : (
            foodItems.map((item, index) => (
              <View key={item.id} style={[styles.foodItem, { borderBottomColor: colors.border }]}>
                <View style={styles.foodItemHeader}>
                  <Text style={[styles.foodItemNumber, { color: colors.primary }]}>Item {index + 1}</Text>
                  <TouchableOpacity 
                    style={styles.removeFoodButton}
                    onPress={() => handleRemoveFoodItem(item.id)}
                  >
                    <Ionicons name="trash-outline" size={20} color={colors.error} />
                  </TouchableOpacity>
                </View>
                
                <View style={styles.inputContainer}>
                  <Text style={[styles.inputLabel, { color: colors.text }]}>Food Name</Text>
                  <View style={styles.foodNameInputContainer}>
                    <TextInput
                      style={[styles.foodNameInput, { 
                        backgroundColor: colors.surface, 
                        borderColor: colors.border,
                        color: colors.text
                      }]}
                      placeholder="Enter food name"
                      placeholderTextColor={colors.textTertiary}
                      value={item.name}
                      onChangeText={(value) => handleUpdateFoodItem(item.id, 'name', value)}
                    />
                    <View style={styles.foodSearchButtons}>
                      <TouchableOpacity
                        style={[styles.foodSearchButton, { backgroundColor: colors.primary + '20' }]}
                        onPress={() => handleOpenFoodSearch(item.id)}
                      >
                        <Ionicons name="search" size={20} color={colors.primary} />
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.foodSearchButton, { backgroundColor: colors.primary + '20' }]}
                        onPress={() => handleOpenBarcodeScanner(item.id)}
                      >
                        <Ionicons name="barcode-outline" size={20} color={colors.primary} />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
                
                {/* Food Image Capture */}
                <View style={styles.inputContainer}>
                  <Text style={[styles.inputLabel, { color: colors.text }]}>Food Image</Text>
                  <SimpleFoodImageCapture 
                    onImageCaptured={(imageUri) => handleFoodImageCaptured(item.id, imageUri)}
                    existingImage={foodImages && foodImages[item.id]}
                    colors={colors}
                  />
                </View>
                
                {/* Micronutrients indicator */}
                {item.nutrition && item.nutrition.micronutrients && (
                  <View style={[styles.micronutrientsIndicator, { backgroundColor: colors.surfaceVariant }]}>
                    <Ionicons name="information-circle-outline" size={18} color={colors.primary} />
                    <Text style={[styles.micronutrientsText, { color: colors.textSecondary }]}>
                      {`Includes ${
                        (item.nutrition.micronutrients.vitamins?.length || 0) + 
                        (item.nutrition.micronutrients.minerals?.length || 0)
                      } micronutrients`}
                    </Text>
                    <TouchableOpacity 
                      style={[styles.viewDetailsButton, { backgroundColor: colors.primary + '20' }]}
                      onPress={() => {
                        // Show micronutrients in a modal or navigate to details
                        Alert.alert(
                          'Micronutrients',
                          `This food contains detailed micronutrient data including vitamins and minerals. These will be saved with your meal and visible in the meal details screen.`,
                          [{ text: 'OK' }]
                        );
                      }}
                    >
                      <Text style={[styles.viewDetailsText, { color: colors.primary }]}>View</Text>
                    </TouchableOpacity>
                  </View>
                )}
                
                <View style={styles.inputContainer}>
                  <Text style={[styles.inputLabel, { color: colors.text }]}>Portion</Text>
                  <View style={styles.portionContainer}>
                    <TouchableOpacity
                      style={[styles.portionButton, { backgroundColor: colors.primary + '20' }]}
                      onPress={() => {
                        const currentPortion = parseFloat(item.portion) || 1;
                        const newPortion = Math.max(0.25, currentPortion - 0.25);
                        handleUpdateFoodItem(item.id, 'portion', newPortion.toString());
                      }}
                    >
                      <Ionicons name="remove" size={20} color={colors.primary} />
                    </TouchableOpacity>
                    
                    <TextInput
                      style={[styles.portionInput, { 
                        backgroundColor: colors.surface, 
                        borderColor: colors.border,
                        color: colors.text
                      }]}
                      placeholder="1"
                      placeholderTextColor={colors.textTertiary}
                      value={item.portion?.toString() || "1"}
                      onChangeText={(value) => handleUpdateFoodItem(item.id, 'portion', value)}
                      keyboardType="numeric"
                    />
                    
                    <TouchableOpacity
                      style={[styles.portionButton, { backgroundColor: colors.primary + '20' }]}
                      onPress={() => {
                        const currentPortion = parseFloat(item.portion) || 1;
                        const newPortion = currentPortion + 0.25;
                        handleUpdateFoodItem(item.id, 'portion', newPortion.toString());
                      }}
                    >
                      <Ionicons name="add" size={20} color={colors.primary} />
                    </TouchableOpacity>
                    
                    {item.servingDescription && (
                      <Text style={[styles.portionText, { color: colors.textSecondary }]}>
                        × {item.servingDescription}
                      </Text>
                    )}
                  </View>
                </View>
                
                <View style={styles.macroInputsContainer}>
                  <View style={[styles.macroInput, { marginRight: 8 }]}>
                    <Text style={[styles.inputLabel, { color: colors.text }]}>Calories</Text>
                    <TextInput
                      style={[styles.input, { 
                        backgroundColor: colors.surface, 
                        borderColor: colors.border,
                        color: colors.text
                      }]}
                      placeholder="kcal"
                      placeholderTextColor={colors.textTertiary}
                      value={item.calories ? item.calories.toString() : ''}
                      onChangeText={(value) => handleUpdateFoodItem(item.id, 'calories', value)}
                      keyboardType="numeric"
                    />
                  </View>
                  
                  <View style={styles.macroInput}>
                    <Text style={[styles.inputLabel, { color: colors.text }]}>Protein (g)</Text>
                    <TextInput
                      style={[styles.input, { 
                        backgroundColor: colors.surface, 
                        borderColor: colors.border,
                        color: colors.text
                      }]}
                      placeholder="g"
                      placeholderTextColor={colors.textTertiary}
                      value={item.protein ? item.protein.toString() : ''}
                      onChangeText={(value) => handleUpdateFoodItem(item.id, 'protein', value)}
                      keyboardType="numeric"
                    />
                  </View>
                </View>
                
                <View style={styles.macroInputsContainer}>
                  <View style={[styles.macroInput, { marginRight: 8 }]}>
                    <Text style={[styles.inputLabel, { color: colors.text }]}>Carbs (g)</Text>
                    <TextInput
                      style={[styles.input, { 
                        backgroundColor: colors.surface, 
                        borderColor: colors.border,
                        color: colors.text
                      }]}
                      placeholder="g"
                      placeholderTextColor={colors.textTertiary}
                      value={item.carbs ? item.carbs.toString() : ''}
                      onChangeText={(value) => handleUpdateFoodItem(item.id, 'carbs', value)}
                      keyboardType="numeric"
                    />
                  </View>
                  
                  <View style={styles.macroInput}>
                    <Text style={[styles.inputLabel, { color: colors.text }]}>Fat (g)</Text>
                    <TextInput
                      style={[styles.input, { 
                        backgroundColor: colors.surface, 
                        borderColor: colors.border,
                        color: colors.text
                      }]}
                      placeholder="g"
                      placeholderTextColor={colors.textTertiary}
                      value={item.fat ? item.fat.toString() : ''}
                      onChangeText={(value) => handleUpdateFoodItem(item.id, 'fat', value)}
                      keyboardType="numeric"
                    />
                  </View>
                </View>
              </View>
            ))
          )}
          
          {/* Meal Totals */}
          {foodItems.length > 0 && (
            <View style={[styles.totalsContainer, { 
              backgroundColor: colors.surfaceVariant,
              borderColor: colors.border
            }]}>
              <Text style={[styles.totalsTitle, { color: colors.text }]}>Meal Totals</Text>
              <View style={styles.totalsRow}>
                <Text style={[styles.totalsLabel, { color: colors.textSecondary }]}>Calories:</Text>
                <Text style={[styles.totalsValue, { color: colors.text }]}>{totals.calories} kcal</Text>
              </View>
              <View style={styles.totalsRow}>
                <Text style={[styles.totalsLabel, { color: colors.textSecondary }]}>Protein:</Text>
                <Text style={[styles.totalsValue, { color: colors.text }]}>{totals.protein}g</Text>
              </View>
              <View style={styles.totalsRow}>
                <Text style={[styles.totalsLabel, { color: colors.textSecondary }]}>Carbs:</Text>
                <Text style={[styles.totalsValue, { color: colors.text }]}>{totals.carbs}g</Text>
              </View>
              <View style={styles.totalsRow}>
                <Text style={[styles.totalsLabel, { color: colors.textSecondary }]}>Fat:</Text>
                <Text style={[styles.totalsValue, { color: colors.text }]}>{totals.fat}g</Text>
              </View>
            </View>
          )}
        </Card>
        
        {/* Notes Card */}
        <Card style={styles.card}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Notes</Text>
          
          <TextInput
            style={[styles.notesInput, { 
              backgroundColor: colors.surface, 
              borderColor: colors.border,
              color: colors.text
            }]}
            placeholder="Add notes about your meal (optional)"
            placeholderTextColor={colors.textTertiary}
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </Card>
        
        {/* Save Button */}
        <Button
          title={isEditing ? 'Update Meal' : 'Save Meal'}
          onPress={handleSaveMeal}
          gradient={true}
          style={styles.saveButton}
        />
      </ScrollView>
      
      {/* Food Search Modal */}
      {foodSearchModalVisible && (
        <FoodSearchModal
          visible={true}
          onClose={() => setFoodSearchModalVisible(false)}
          onSelectFood={handleFoodSelected}
        />
      )}
      
      {/* Barcode Scanner Modal */}
      {barcodeScannerVisible && (
        <BarcodeScannerModal
          visible={true}
          onClose={() => setBarcodeScannerVisible(false)}
          onFoodDetected={handleFoodSelected}
        />
      )}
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
  content: {
    flex: 1,
    padding: 16,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  card: {
    marginBottom: 16,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    marginBottom: 8,
  },
  mealTypeSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
  },
  mealTypeOption: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    margin: 4,
  },
  mealTypeOptionSelected: {
    borderColor: 'transparent',
  },
  mealTypeText: {
    fontSize: 14,
  },
  timeSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  timeText: {
    fontSize: 16,
  },
  dateSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  dateText: {
    fontSize: 16,
  },
  timePicker: {
    width: '100%',
  },
  datePicker: {
    width: '100%',
  },
  foodItemsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  addFoodButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  addFoodText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '500',
  },
  emptyFoodItems: {
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 16,
    marginBottom: 4,
  },
  emptySubtext: {
    fontSize: 14,
  },
  foodItem: {
    paddingBottom: 16,
    marginBottom: 16,
    borderBottomWidth: 1,
  },
  foodItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  foodItemNumber: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  removeFoodButton: {
    padding: 4,
  },
  foodNameInputContainer: {
    flexDirection: 'row',
  },
  foodNameInput: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    fontSize: 16,
  },
  foodSearchButtons: {
    flexDirection: 'row',
    marginLeft: 8,
  },
  foodSearchButton: {
    width: 48,
    height: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  portionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  portionButton: {
    width: 40,
    height: 40,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  portionInput: {
    width: 60,
    padding: 8,
    marginHorizontal: 8,
    borderRadius: 8,
    borderWidth: 1,
    textAlign: 'center',
    fontSize: 16,
  },
  portionText: {
    marginLeft: 8,
    fontSize: 14,
  },
  macroInputsContainer: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  macroInput: {
    flex: 1,
  },
  input: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    fontSize: 16,
  },
  totalsContainer: {
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 16,
  },
  totalsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  totalsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  totalsLabel: {
    fontSize: 14,
  },
  totalsValue: {
    fontSize: 14,
    fontWeight: '500',
  },
  notesInput: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    fontSize: 16,
    minHeight: 100,
  },
  saveButton: {
    marginTop: 16,
  },
  micronutrientsIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  micronutrientsText: {
    flex: 1,
    marginLeft: 8,
    fontSize: 14,
  },
  viewDetailsButton: {
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 4,
  },
  viewDetailsText: {
    fontSize: 12,
    fontWeight: '500',
  }
});

export default AddMealScreen;