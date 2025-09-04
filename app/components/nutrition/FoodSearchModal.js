import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TextInput,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  Switch
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import foodRecognitionService from '../../services/foodRecognitionService';
import mockFoodService from '../../services/mock/mockFoodService';
import nutritionService from '../../services/nutritionService';

const FoodSearchModal = ({ visible, onClose, onSelectFood, onViewDetails }) => {
  const { colors } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [useMockData, setUseMockData] = useState(false); // Default to real API
  const dataSourceLabel = useMockData ? "Use sample data" : "Use USDA database";
  
  // Debounced search function
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    
    const timer = setTimeout(() => {
      searchFood(searchQuery);
    }, 500);
    
    return () => clearTimeout(timer);
  }, [searchQuery, useMockData]);
  
  const searchFood = async (query) => {
    if (!query.trim()) return;
    
    try {
      setLoading(true);
      setError(null);
      
      let results = [];
      
      // Try the real API first
      if (!useMockData) {
        try {
          console.log(`Searching USDA database for: "${query}"`);
          results = await nutritionService.searchFood(query);
          console.log(`Found ${results.length} results from USDA API`);
        } catch (apiError) {
          console.error('USDA API error, falling back to mock data:', apiError);
          // If API fails, fall back to mock data
          results = await mockFoodService.searchFoodByName(query);
        }
      } else {
        // Use mock data if selected
        results = await mockFoodService.searchFoodByName(query);
      }
      
      setSearchResults(results);
      
      if (results.length === 0) {
        setError('No food items found. Try a different search term.');
      }
    } catch (err) {
      console.error('Error searching for food:', err);
      setError('Failed to search for food items. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  const handleSelectFood = async (food) => {
    console.log("Selected food:", JSON.stringify(food, null, 2));
    
    try {
      // If we have an ID but no detailed micronutrient data, try to fetch it
      if (food.id && (!food.micronutrients || !food.nutrition?.micronutrients)) {
        console.log(`Fetching detailed nutrition data for food ID: ${food.id}`);
        
        try {
          // Use the nutritionService to get detailed nutrition data
          const detailedData = await nutritionService.getDetailedNutritionByFdcId(food.id);
          
          if (detailedData && detailedData.nutrition) {
            console.log("Successfully fetched detailed nutrition data with micronutrients");
            // Merge the detailed data with the existing food data
            food = {
              ...food,
              ...detailedData,
              nutrition: {
                ...food.nutrition,
                ...detailedData.nutrition
              }
            };
          }
        } catch (error) {
          console.error("Error fetching detailed nutrition data:", error);
          // Continue with the food data we have
        }
      }
    } catch (error) {
      console.error("Error in handleSelectFood:", error);
    }
    
    // Make sure we have nutrition data properly structured
    const nutrition = food.nutrition || {};
    
    // Default to 1 portion when selecting a food item
    const foodWithPortion = {
      ...food,
      portion: 1,
      // Calculate the nutrition values for 1 portion (default)
      calculatedCalories: nutrition.calories || 0,
      calculatedProtein: nutrition.protein || 0,
      calculatedCarbs: nutrition.carbs || 0,
      calculatedFat: nutrition.fat || 0,
      calculatedFiber: nutrition.fiber || 0,
      calculatedSugar: nutrition.sugar || 0,
      calculatedSodium: nutrition.sodium || 0
    };
    
    console.log("Processed food with nutrition:", JSON.stringify(foodWithPortion, null, 2));
    
    // Check if we should navigate to detailed view or just select the food
    if (onViewDetails) {
      console.log(`Viewing detailed nutrition for food ID: ${food.id}`);
      onViewDetails(food);
    } else {
      onSelectFood(foodWithPortion);
      onClose();
    }
  };
  
  const renderFoodItem = ({ item }) => (
    <TouchableOpacity
      style={[styles.foodItem, { borderBottomColor: colors.border }]}
      onPress={() => handleSelectFood(item)}
    >
      <View style={styles.foodItemContent}>
        {item.imageUrl ? (
          <Image source={{ uri: item.imageUrl }} style={styles.foodImage} />
        ) : (
          <View style={[styles.placeholderImage, { backgroundColor: colors.surfaceVariant }]}>
            <Ionicons name="restaurant-outline" size={24} color={colors.textSecondary} />
          </View>
        )}
        
        <View style={styles.foodInfo}>
          <Text style={[styles.foodName, { color: colors.text }]} numberOfLines={1}>
            {item.name}
          </Text>
          {item.brandName && (
            <Text style={[styles.foodBrand, { color: colors.textSecondary }]} numberOfLines={1}>
              {item.brandName}
            </Text>
          )}
          {item.servingSize && (
            <Text style={[styles.servingText, { color: colors.textSecondary }]} numberOfLines={1}>
              Serving: {item.servingSize} {item.servingUnit || 'g'}
            </Text>
          )}
          <View style={styles.macros}>
            <Text style={[styles.macroText, { color: colors.textSecondary }]}>
              {Math.round(item.nutrition?.calories || item.calories || 0)} kcal
            </Text>
            <Text style={[styles.macroText, { color: colors.textSecondary }]}>
              P: {(item.nutrition?.protein || item.protein || 0).toFixed(1)}g
            </Text>
            <Text style={[styles.macroText, { color: colors.textSecondary }]}>
              C: {(item.nutrition?.carbs || item.carbs || 0).toFixed(1)}g
            </Text>
            <Text style={[styles.macroText, { color: colors.textSecondary }]}>
              F: {(item.nutrition?.fat || item.fat || 0).toFixed(1)}g
            </Text>
          </View>
        </View>
        
        <View style={styles.actionContainer}>
          <TouchableOpacity 
            style={[styles.detailsButton, { backgroundColor: colors.primary + '20' }]}
            onPress={() => handleSelectFood(item)}
          >
            <Text style={[styles.detailsButtonText, { color: colors.primary }]}>Details</Text>
          </TouchableOpacity>
          <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
        </View>
      </View>
    </TouchableOpacity>
  );
  
  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={onClose}
    >
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.header, { backgroundColor: colors.primary }]}>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Ionicons name="close" size={24} color={colors.textInverse} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.textInverse }]}>
            Search Food
          </Text>
          <View style={styles.placeholder} />
        </View>
        
        <View style={[styles.searchContainer, { backgroundColor: colors.surface }]}>
          <Ionicons name="search" size={20} color={colors.textSecondary} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Search for a food item..."
            placeholderTextColor={colors.textTertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoFocus
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>
        
        <View style={[styles.dataSourceContainer, { backgroundColor: colors.surfaceVariant }]}>
          <Text style={[styles.dataSourceText, { color: colors.textSecondary }]}>
            {dataSourceLabel}
          </Text>
          <Switch
            value={useMockData}
            onValueChange={setUseMockData}
            trackColor={{ false: colors.border, true: colors.primary + '80' }}
            thumbColor={useMockData ? colors.primary : colors.textSecondary}
          />
        </View>
        
        {loading ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
              Searching for food items...
            </Text>
          </View>
        ) : error ? (
          <View style={styles.centerContainer}>
            <Ionicons name="alert-circle-outline" size={48} color={colors.textSecondary} />
            <Text style={[styles.errorText, { color: colors.textSecondary }]}>{error}</Text>
          </View>
        ) : searchResults.length === 0 && searchQuery.trim() ? (
          <View style={styles.centerContainer}>
            <Ionicons name="search-outline" size={48} color={colors.textSecondary} />
            <Text style={[styles.noResultsText, { color: colors.textSecondary }]}>
              No results found. Try a different search term.
            </Text>
          </View>
        ) : (
          <FlatList
            data={searchResults}
            renderItem={renderFoodItem}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.centerContainer}>
                <Ionicons name="restaurant-outline" size={48} color={colors.textSecondary} />
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                  Search for food items to add to your meal
                </Text>
              </View>
            }
          />
        )}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 40,
    paddingBottom: 16,
    paddingHorizontal: 16,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  closeButton: {
    padding: 4,
  },
  placeholder: {
    width: 32,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginVertical: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    marginLeft: 8,
    marginRight: 8,
  },
  dataSourceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginBottom: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  dataSourceText: {
    fontSize: 14,
    fontWeight: '500',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  foodItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  foodItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  foodImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 12,
  },
  placeholderImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  foodInfo: {
    flex: 1,
    marginRight: 8,
  },
  foodName: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 2,
  },
  foodBrand: {
    fontSize: 14,
    marginBottom: 2,
  },
  servingText: {
    fontSize: 13,
    marginBottom: 4,
    fontStyle: 'italic',
  },
  macros: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  macroText: {
    fontSize: 12,
    marginRight: 8,
  },
  actionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailsButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginRight: 8,
  },
  detailsButtonText: {
    fontSize: 12,
    fontWeight: '500',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  loadingText: {
    fontSize: 16,
    marginTop: 16,
    textAlign: 'center',
  },
  errorText: {
    fontSize: 16,
    marginTop: 16,
    textAlign: 'center',
  },
  noResultsText: {
    fontSize: 16,
    marginTop: 16,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 16,
    marginTop: 16,
    textAlign: 'center',
  },
});

export default FoodSearchModal;
