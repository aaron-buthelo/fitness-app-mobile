/**
 * Food Recognition Service
 * 
 * Provides methods for identifying food items and retrieving nutrition information
 * using the USDA FoodData Central API.
 */

// USDA FoodData Central API configuration
const USDA_API_BASE_URL = 'https://api.nal.usda.gov/fdc/v1';
const USDA_API_KEY = 'n3CTd9LtmlLEBpLvdAc90bOvylfmEOeuyhd5wTPg';

class FoodRecognitionService {
  /**
   * Get nutrition information for a product by barcode
   * Note: USDA API doesn't support barcode lookup directly, so we'll use a search instead
   * 
   * @param {string} barcode - The barcode of the product
   * @returns {Promise<Object|null>} - Nutrition information or null if not found
   */
  async getNutritionByBarcode(barcode) {
    try {
      // Since USDA doesn't support barcode lookup directly, we'll use the barcode as a search term
      // This might not be accurate, but it's the best we can do with the USDA API
      const response = await fetch(`${USDA_API_BASE_URL}/foods/search?query=${barcode}&api_key=${USDA_API_KEY}`);
      const data = await response.json();
      
      if (data.foods && data.foods.length > 0) {
        return this._mapFoodToNutrition(data.foods[0]);
      }
      
      console.log('Product not found for barcode:', barcode);
      return null;
    } catch (error) {
      console.error('Error fetching nutrition by barcode:', error);
      return null;
    }
  }
  
  /**
   * Search for food items by name
   * 
   * @param {string} query - The food name to search for
   * @param {number} page - Page number for pagination (default: 1)
   * @param {number} pageSize - Number of results per page (default: 10)
   * @returns {Promise<Array>} - Array of matching food items with nutrition data
   */
  async searchFoodByName(query, page = 1, pageSize = 10) {
    try {
      // Encode the query for the URL
      const encodedQuery = encodeURIComponent(query);
      
      // Calculate pageNumber and pageSize for USDA API
      // USDA API uses 0-based indexing for pages
      const pageNumber = page - 1;
      
      // Make the API request
      const url = `${USDA_API_BASE_URL}/foods/search?query=${encodedQuery}&pageSize=${pageSize}&pageNumber=${pageNumber}&api_key=${USDA_API_KEY}`;
      console.log('Searching with URL:', url.replace(USDA_API_KEY, 'API_KEY_HIDDEN'));
      
      const response = await fetch(url);
      const data = await response.json();
      
      if (data.foods && data.foods.length > 0) {
        console.log(`Found ${data.foods.length} foods for query: ${query}`);
        return data.foods.map(food => this._mapFoodToNutrition(food));
      }
      
      console.log('No foods found for query:', query);
      return [];
    } catch (error) {
      console.error('Error searching food by name:', error);
      throw error; // Rethrow to allow fallback to mock data
    }
  }
  
  /**
   * Get nutrition suggestions based on an image
   * Note: This is a placeholder for future implementation with image recognition
   * 
   * @param {string} imageUri - URI of the food image
   * @returns {Promise<null>} - Currently returns null as this feature is not implemented
   */
  async getNutritionFromImage(imageUri) {
    // This would be implemented with a machine learning model in the future
    console.log('Image recognition not yet implemented');
    return null;
  }
  
  /**
   * Map a USDA FoodData Central food item to our app's nutrition format
   * 
   * @param {Object} food - Food data from USDA FoodData Central API
   * @returns {Object} - Nutrition data in our app's format
   * @private
   */
  _mapFoodToNutrition(food) {
    // Find nutrient values by nutrient ID
    const findNutrient = (nutrientId) => {
      if (!food.foodNutrients) return 0;
      
      const nutrient = food.foodNutrients.find(n => n.nutrientId === nutrientId);
      return nutrient ? nutrient.value : 0;
    };
    
    // USDA nutrient IDs
    // Reference: https://fdc.nal.usda.gov/docs/Foundation_Foods_Documentation_Apr2021.pdf
    const ENERGY_KCAL = 1008;    // Energy (kcal)
    const PROTEIN = 1003;        // Protein
    const CARBS = 1005;          // Carbohydrates, total
    const FAT = 1004;            // Total lipid (fat)
    const FIBER = 1079;          // Fiber, total dietary
    const SUGAR = 2000;          // Sugars, total
    const SODIUM = 1093;         // Sodium
    
    // Extract serving size information
    const servingSize = food.servingSize || 100;
    const servingSizeUnit = food.servingSizeUnit || 'g';
    
    // Get household serving information if available
    const householdServing = food.foodPortions && food.foodPortions.length > 0 
      ? food.foodPortions[0].portionDescription 
      : null;
      
    // Use householdServingFullText if available, otherwise construct from available data
    const servingDescription = food.householdServingFullText || householdServing || `${servingSize} ${servingSizeUnit}`;
    
    return {
      id: food.fdcId?.toString() || Date.now().toString(),
      name: food.description || 'Unknown Food',
      brand: food.brandName || food.brandOwner || '',
      calories: Math.round(findNutrient(ENERGY_KCAL)),
      protein: Math.round(findNutrient(PROTEIN)),
      carbs: Math.round(findNutrient(CARBS)),
      fat: Math.round(findNutrient(FAT)),
      servingSize,
      servingSizeUnit,
      servingDescription, // Added household serving description
      imageUrl: null, // USDA API doesn't provide images
      barcode: food.gtinUpc || '',
      ingredients: food.ingredients || '',
      // Additional nutrition information
      fiber: Math.round(findNutrient(FIBER)),
      sugar: Math.round(findNutrient(SUGAR)),
      sodium: Math.round(findNutrient(SODIUM)),
    };
  }
}

export default new FoodRecognitionService();
