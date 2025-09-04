import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  ActivityIndicator,
  TouchableOpacity,
  Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import Card from '../../components/common/Card';
import MicronutrientBreakdown from '../../components/nutrition/MicronutrientBreakdown';
import nutritionService from '../../services/nutritionService';

const FoodDetailsScreen = ({ route, navigation }) => {
  const { colors } = useTheme();
  const { foodId } = route.params;
  
  const [loading, setLoading] = useState(true);
  const [foodDetails, setFoodDetails] = useState(null);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    fetchFoodDetails();
  }, [foodId]);
  
  const fetchFoodDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log(`Fetching detailed nutrition data for food ID: ${foodId}`);
      
      // Use the new direct USDA API call function
      const details = await nutritionService.getDetailedNutritionByFdcId(foodId);
      
      console.log('Successfully fetched food details');
      setFoodDetails(details);
    } catch (err) {
      console.error('Error fetching food details:', err);
      setError('Failed to load food details. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  const handleAddToMeal = () => {
    // Implementation for adding to meal would go here
    Alert.alert('Success', 'Food added to your meal');
  };
  
  const handleSaveToFavorites = async () => {
    try {
      if (!foodDetails) return;
      
      await nutritionService.saveFoodToFavorites({
        id: foodDetails.id,
        name: foodDetails.description,
        brandName: foodDetails.brandName,
        nutrition: foodDetails.nutrition
      });
      
      Alert.alert('Success', 'Food saved to favorites');
    } catch (err) {
      console.error('Error saving food to favorites:', err);
      Alert.alert('Error', 'Failed to save food to favorites');
    }
  };
  
  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
          Loading detailed nutrition data...
        </Text>
      </View>
    );
  }
  
  if (error) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Ionicons name="alert-circle-outline" size={48} color={colors.error} />
        <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
        <TouchableOpacity 
          style={[styles.retryButton, { backgroundColor: colors.primary }]}
          onPress={fetchFoodDetails}
        >
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }
  
  if (!foodDetails) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={[styles.errorText, { color: colors.textSecondary }]}>
          No food details available
        </Text>
      </View>
    );
  }
  
  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.contentContainer}
    >
      {/* Food Header */}
      <Card style={styles.headerCard}>
        <Text style={[styles.foodTitle, { color: colors.text }]}>
          {foodDetails.description}
        </Text>
        {foodDetails.brandName && (
          <Text style={[styles.brandName, { color: colors.textSecondary }]}>
            {foodDetails.brandName}
          </Text>
        )}
        {foodDetails.foodCategory && (
          <Text style={[styles.categoryText, { color: colors.textSecondary }]}>
            Category: {foodDetails.foodCategory}
          </Text>
        )}
      </Card>
      
      {/* Macronutrients */}
      <Card style={styles.nutritionCard}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Nutrition Facts
        </Text>
        
        <View style={styles.servingInfo}>
          <Text style={[styles.servingText, { color: colors.textSecondary }]}>
            Serving Size: {foodDetails.servingSize} {foodDetails.servingSizeUnit}
          </Text>
        </View>
        
        <View style={styles.macroContainer}>
          <MacroNutrient 
            label="Calories" 
            value={foodDetails.nutrition.calories} 
            unit="kcal"
            colors={colors}
          />
          <MacroNutrient 
            label="Protein" 
            value={foodDetails.nutrition.protein} 
            unit="g"
            colors={colors}
          />
          <MacroNutrient 
            label="Carbs" 
            value={foodDetails.nutrition.carbs} 
            unit="g"
            colors={colors}
          />
          <MacroNutrient 
            label="Fat" 
            value={foodDetails.nutrition.fat} 
            unit="g"
            colors={colors}
          />
          {foodDetails.nutrition.fiber > 0 && (
            <MacroNutrient 
              label="Fiber" 
              value={foodDetails.nutrition.fiber} 
              unit="g"
              colors={colors}
            />
          )}
          {foodDetails.nutrition.sugar > 0 && (
            <MacroNutrient 
              label="Sugar" 
              value={foodDetails.nutrition.sugar} 
              unit="g"
              colors={colors}
            />
          )}
        </View>
      </Card>
      
      {/* Micronutrients */}
      <MicronutrientBreakdown nutritionData={foodDetails.nutrition} />
      
      {/* Ingredients if available */}
      {foodDetails.ingredients && (
        <Card style={styles.ingredientsCard}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Ingredients
          </Text>
          <Text style={[styles.ingredientsText, { color: colors.textSecondary }]}>
            {foodDetails.ingredients}
          </Text>
        </Card>
      )}
      
      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity 
          style={[styles.actionButton, { backgroundColor: colors.primary }]}
          onPress={handleAddToMeal}
        >
          <Ionicons name="add-circle-outline" size={20} color="#FFFFFF" />
          <Text style={styles.actionButtonText}>Add to Meal</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.actionButton, { backgroundColor: colors.chart.orange }]}
          onPress={handleSaveToFavorites}
        >
          <Ionicons name="heart-outline" size={20} color="#FFFFFF" />
          <Text style={styles.actionButtonText}>Save to Favorites</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

// Helper component for macronutrients
const MacroNutrient = ({ label, value, unit, colors }) => {
  return (
    <View style={styles.macroItem}>
      <Text style={[styles.macroLabel, { color: colors.text }]}>{label}</Text>
      <Text style={[styles.macroValue, { color: colors.text }]}>
        {value.toFixed(1)} {unit}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
  },
  headerCard: {
    padding: 16,
    marginBottom: 16,
  },
  foodTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  brandName: {
    fontSize: 16,
    marginBottom: 8,
  },
  categoryText: {
    fontSize: 14,
  },
  nutritionCard: {
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  servingInfo: {
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  servingText: {
    fontSize: 14,
  },
  macroContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  macroItem: {
    width: '48%',
    marginBottom: 16,
    padding: 12,
    borderRadius: 8,
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  macroLabel: {
    fontSize: 14,
    marginBottom: 4,
  },
  macroValue: {
    fontSize: 18,
    fontWeight: '600',
  },
  ingredientsCard: {
    padding: 16,
    marginBottom: 16,
  },
  ingredientsText: {
    fontSize: 14,
    lineHeight: 20,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    flex: 0.48,
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    marginLeft: 8,
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  errorText: {
    marginTop: 16,
    fontSize: 16,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 16,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});

export default FoodDetailsScreen;
