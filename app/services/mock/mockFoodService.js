/**
 * Mock Food Recognition Service
 * 
 * A mock implementation of the food recognition service that uses local data
 * instead of making API calls. This is useful for testing and development.
 */

import mockFoodData from './mockFoodData';

class MockFoodRecognitionService {
  // Add serving descriptions to mock data
  constructor() {
    // Add serving descriptions to all mock food items
    mockFoodData.forEach(food => {
      if (!food.servingDescription) {
        food.servingDescription = `1 serving (${food.servingSize}${food.servingSizeUnit})`;
      }
    });
  }
  /**
   * Get nutrition information for a product by barcode
   * 
   * @param {string} barcode - The barcode of the product
   * @returns {Promise<Object|null>} - Nutrition information or null if not found
   */
  async getNutritionByBarcode(barcode) {
    try {
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Find product by barcode
      const product = mockFoodData.find(item => item.barcode === barcode);
      
      if (product) {
        return { ...product };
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
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      if (!query || query.trim() === '') {
        return [];
      }
      
      // Convert query to lowercase for case-insensitive comparison
      const lowerQuery = query.toLowerCase();
      
      // Filter products that match the query
      const filteredProducts = mockFoodData.filter(product => {
        const productName = product.name.toLowerCase();
        const brand = product.brand.toLowerCase();
        const ingredients = product.ingredients.toLowerCase();
        
        return (
          productName.includes(lowerQuery) || 
          brand.includes(lowerQuery) || 
          ingredients.includes(lowerQuery)
        );
      });
      
      // Sort results by relevance (how closely they match the query)
      filteredProducts.sort((a, b) => {
        const aName = a.name.toLowerCase();
        const bName = b.name.toLowerCase();
        
        // Exact matches first
        if (aName === lowerQuery && bName !== lowerQuery) return -1;
        if (bName === lowerQuery && aName !== lowerQuery) return 1;
        
        // Then starts with query
        if (aName.startsWith(lowerQuery) && !bName.startsWith(lowerQuery)) return -1;
        if (bName.startsWith(lowerQuery) && !aName.startsWith(lowerQuery)) return 1;
        
        // Then contains query
        return 0;
      });
      
      // Apply pagination
      const startIndex = (page - 1) * pageSize;
      const endIndex = startIndex + pageSize;
      const paginatedResults = filteredProducts.slice(startIndex, endIndex);
      
      return paginatedResults.map(product => ({ ...product }));
    } catch (error) {
      console.error('Error searching food by name:', error);
      return [];
    }
  }
  
  /**
   * Get nutrition suggestions based on an image
   * Note: This is a placeholder implementation that returns mock data
   * 
   * @param {string} imageUri - URI of the food image
   * @returns {Promise<Object|null>} - Nutrition data or null
   */
  async getNutritionFromImage(imageUri) {
    try {
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // For demo purposes, return a random food item
      const randomIndex = Math.floor(Math.random() * mockFoodData.length);
      return { ...mockFoodData[randomIndex] };
    } catch (error) {
      console.error('Error in image recognition:', error);
      return null;
    }
  }
}

export default new MockFoodRecognitionService();
