
// API base URL
const API_BASE_URL = 'https://fitness-app-backend-lively-fire-1159.fly.dev/api';

// USDA API configuration
const USDA_API_KEY = 'n3CTd9LtmlLEBpLvdAc90bOvylfmEOeuyhd5wTPg'; // Replace with your actual API key
const USDA_API_ENDPOINT = 'https://api.nal.usda.gov/fdc/v1';

// Simple ID generator function using timestamp + random string
const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
};

// Default nutrition goals
const DEFAULT_NUTRITION_GOALS = {
  calories: 2200,
  protein: 120,
  carbs: 250,
  fat: 70,
  water: 2.5
};

// Get nutrition goals
export const getNutritionGoals = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/nutrition/goals`);
    
    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Error getting nutrition goals:', error);
    return DEFAULT_NUTRITION_GOALS;
  }
};

// Set nutrition goals
export const setNutritionGoals = async (goals) => {
  try {
    const response = await fetch(`${API_BASE_URL}/nutrition/goals`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(goals),
    });
    
    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Error setting nutrition goals:', error);
    throw error;
  }
};

// Get all meals
export const getMeals = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/meals`);
    
    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Error getting meals:', error);
    return [];
  }
};

// Get meal by ID
export const getMealById = async (mealId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/meals/${mealId}`);
    
    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Error getting meal by ID:', error);
    return null;
  }
};

// Get meals for a specific date
export const getMealsByDate = async (date) => {
  try {
    const dateString = new Date(date).toISOString().split('T')[0];
    
    const response = await fetch(`${API_BASE_URL}/meals/date/${dateString}`);
    
    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Error getting meals by date:', error);
    return [];
  }
};

// Add a new meal
export const addMeal = async (meal) => {
  try {
    const mealData = {
      id: meal.id || generateId(),
      name: meal.name,
      time: meal.time,
      date: meal.date || new Date().toISOString(),
      notes: meal.notes || "",
      items: meal.items.map(item => ({
        id: item.id || generateId(),
        name: item.name,
        calories: parseFloat(item.calories) || 0,
        protein: parseFloat(item.protein) || 0,
        carbs: parseFloat(item.carbs) || 0,
        fat: parseFloat(item.fat) || 0,
        portion: parseFloat(item.portion) || 1
      })),
      calories: parseFloat(meal.calories) || 0,
      protein: parseFloat(meal.protein) || 0,
      carbs: parseFloat(meal.carbs) || 0,
      fat: parseFloat(meal.fat) || 0
    };
    
    console.log('Sending meal data to API:', JSON.stringify(mealData, null, 2));
    
    const response = await fetch(`${API_BASE_URL}/meals`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(mealData),
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('API error response:', errorText);
      throw new Error(`API error: ${response.status}`);
    }
    
    const savedMeal = await response.json();
    console.log('Meal saved successfully:', savedMeal);
    
    return savedMeal;
  } catch (error) {
    console.error('Error adding meal:', error);
    throw error;
  }
};

// Update an existing meal
export const updateMeal = async (id, updatedMeal) => {
  try {
    const mealId = id || updatedMeal.id;
    if (!mealId) {
      throw new Error('Meal ID is required for updates');
    }
    
    const mealData = {
      id: mealId,
      name: updatedMeal.name,
      time: updatedMeal.time,
      date: updatedMeal.date,
      notes: updatedMeal.notes || "",
      items: updatedMeal.items.map(item => ({
        id: item.id || generateId(),
        name: item.name,
        calories: parseFloat(item.calories) || 0,
        protein: parseFloat(item.protein) || 0,
        carbs: parseFloat(item.carbs) || 0,
        fat: parseFloat(item.fat) || 0,
        portion: parseFloat(item.portion) || 1
      })),
      calories: parseFloat(updatedMeal.calories) || 0,
      protein: parseFloat(updatedMeal.protein) || 0,
      carbs: parseFloat(updatedMeal.carbs) || 0,
      fat: parseFloat(updatedMeal.fat) || 0
    };
    
    const response = await fetch(`${API_BASE_URL}/meals/${mealId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(mealData),
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('API error response:', errorText);
      throw new Error(`API error: ${response.status}`);
    }
    
    const updatedMealResponse = await response.json();
    return updatedMealResponse;
  } catch (error) {
    console.error('Error updating meal:', error);
    throw error;
  }
};

// Delete a meal
export const deleteMeal = async (id) => {
  try {
    const response = await fetch(`${API_BASE_URL}/meals/${id}`, {
      method: 'DELETE',
    });
    
    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }
    
    return true;
  } catch (error) {
    console.error('Error deleting meal:', error);
    throw error;
  }
};

// Calculate daily nutrition totals
export const calculateDailyNutrition = async (date) => {
  try {
    const meals = await getMealsByDate(date);
    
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
    
    meals.forEach(meal => {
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
    
    return { totals, meals };
  } catch (error) {
    console.error('Error calculating daily nutrition:', error);
    return { 
      totals: {
        calories: 0,
        protein: 0,
        carbs: 0,
        fat: 0,
        fiber: 0,
        sugar: 0
      }, 
      meals: [] 
    };
  }
};

// Get food entries for a specific date
export const getFoodEntriesByDate = async (date) => {
  try {
    const dateString = new Date(date).toISOString().split('T')[0];
    
    const response = await fetch(`${API_BASE_URL}/food/entries/${dateString}`);
    
    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Error getting food entries by date:', error);
    return [];
  }
};

// Add a new food entry
export const addFoodEntry = async (foodEntry) => {
  try {
    const formattedEntry = {
      id: foodEntry.id || generateId(),
      name: foodEntry.name,
      calories: parseFloat(foodEntry.calories) || 0,
      protein: parseFloat(foodEntry.protein) || 0,
      carbs: parseFloat(foodEntry.carbs) || 0,
      fat: parseFloat(foodEntry.fat) || 0,
      date: foodEntry.date || new Date().toISOString()
    };
    
    const response = await fetch(`${API_BASE_URL}/food/entries`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(formattedEntry),
    });
    
    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Error adding food entry:', error);
    throw error;
  }
};

// Get nutrition summary for a specific date
export const getNutritionSummary = async (date) => {
  try {
    const entries = await getFoodEntriesByDate(date);
    
    const summary = {
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      fiber: 0,
      sugar: 0,
      micronutrients: {
        vitamins: {},
        minerals: {}
      }
    };
    
    entries.forEach(entry => {
      summary.calories += entry.nutrition?.calories || 0;
      summary.protein += entry.nutrition?.protein || 0;
      summary.carbs += entry.nutrition?.carbs || 0;
      summary.fat += entry.nutrition?.fat || 0;
      summary.fiber += entry.nutrition?.fiber || 0;
      summary.sugar += entry.nutrition?.sugar || 0;
    });
    
    // Convert vitamin and mineral objects back to arrays
    summary.micronutrients.vitamins = Object.values(summary.micronutrients.vitamins);
    summary.micronutrients.minerals = Object.values(summary.micronutrients.minerals);
    
    return summary;
  } catch (error) {
    console.error('Error getting nutrition summary:', error);
    return {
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
  }
};

// Search for food in USDA database
export const searchFood = async (query) => {
  try {
    console.log(`Searching with URL: ${USDA_API_ENDPOINT}/foods/search?query=${encodeURIComponent(query)}&api_key=API_KEY_HIDDEN`);
    
    const response = await fetch(
      `${USDA_API_ENDPOINT}/foods/search?query=${encodeURIComponent(query)}&api_key=${USDA_API_KEY}`
    );
    
    if (!response.ok) {
      throw new Error(`USDA API error: ${response.status}`);
    }
    
    let data;
    try {
      const responseText = await response.text();
      data = JSON.parse(responseText);
      
      // Log the full API response
      console.log('USDA API Search Response:', JSON.stringify(data, null, 2));
      
      // Log the number of foods found
      console.log(`Found ${data.foods?.length || 0} foods matching "${query}"`);
      
      // Log the first food item's nutrients if available
      if (data.foods && data.foods.length > 0) {
        console.log('First food item:', data.foods[0].description);
        console.log('Nutrients available:', data.foods[0].foodNutrients?.length || 0);
      }
    } catch (parseError) {
      console.error('Error parsing JSON response:', parseError);
      throw new Error('Failed to parse API response');
    }
    
    return data.foods ? data.foods.map(formatFoodSearchResult) : [];
  } catch (error) {
    console.error('Error searching food:', error);
    throw error;
  }
};

// Format food search results
const formatFoodSearchResult = (food) => {
  // Extract nutrition values
  const calories = findNutrientValue(food, 'Energy');
  const protein = findNutrientValue(food, 'Protein');
  const carbs = findNutrientValue(food, 'Carbohydrate');
  const fat = findNutrientValue(food, 'Total lipid (fat)');
  const fiber = findNutrientValue(food, 'Fiber');
  const sugar = findNutrientValue(food, 'Sugars');
  
  // Log the extracted nutrition values
  console.log(`Formatting food: ${food.description}`);
  console.log(`  - Calories: ${calories}`);
  console.log(`  - Protein: ${protein}g`);
  console.log(`  - Carbs: ${carbs}g`);
  console.log(`  - Fat: ${fat}g`);
  console.log(`  - Fiber: ${fiber}g`);
  console.log(`  - Sugar: ${sugar}g`);
  
  return {
    id: food.fdcId,
    name: food.description,
    brandName: food.brandName || '',
    servingSize: food.servingSize || 100,
    servingUnit: food.servingSizeUnit || 'g',
    // Include both direct properties and nested nutrition object for compatibility
    calories: calories,
    protein: protein,
    carbs: carbs,
    fat: fat,
    fiber: fiber,
    sugar: sugar,
    nutrition: {
      calories: calories,
      protein: protein,
      carbs: carbs,
      fat: fat,
      fiber: fiber,
      sugar: sugar
    }
  };
};

// Helper to find nutrient value in USDA food data
const findNutrientValue = (food, nutrientName) => {
  if (!food.foodNutrients) return 0;
  
  // Log available nutrients for debugging
  if (nutrientName === 'Energy') {
    console.log(`Looking for ${nutrientName} in ${food.foodNutrients.length} nutrients`);
    food.foodNutrients.forEach(n => {
      if (n.nutrientName) {
        console.log(`  - ${n.nutrientName}: ${n.value} ${n.unitName || ''}`);
      }
    });
  }
  
  const nutrient = food.foodNutrients.find(
    item => item.nutrientName && item.nutrientName.includes(nutrientName)
  );
  
  if (nutrient) {
    console.log(`Found ${nutrientName}: ${nutrient.value} ${nutrient.unitName || ''}`);
    return nutrient.value;
  } else {
    console.log(`${nutrientName} not found`);
    return 0;
  }
};

// Get detailed nutrition data including micronutrients
export const fetchDetailedNutritionData = async (foodId) => {
  try {
    console.log(`Fetching details with URL: ${USDA_API_ENDPOINT}/food/${foodId}?api_key=API_KEY_HIDDEN`);
    
    const response = await fetch(
      `${USDA_API_ENDPOINT}/food/${foodId}?api_key=${USDA_API_KEY}`
    );
    
    if (!response.ok) {
      throw new Error(`USDA API error: ${response.status}`);
    }
    
    let data;
    try {
      const responseText = await response.text();
      data = JSON.parse(responseText);
      
      // Log the full API response
      console.log('USDA Detailed Nutrition Response:', JSON.stringify(data, null, 2));
      
      // Log food description
      console.log(`Detailed nutrition data for: ${data.description || 'Unknown food'} (ID: ${foodId})`);
    } catch (parseError) {
      console.error('Error parsing JSON response:', parseError);
      throw new Error('Failed to parse API response');
    }
    
    // Extract basic nutrition data
    const basicNutrition = {
      calories: findNutrientValue(data, 'Energy'),
      protein: findNutrientValue(data, 'Protein'),
      carbs: findNutrientValue(data, 'Carbohydrate'),
      fat: findNutrientValue(data, 'Total lipid (fat)'),
      fiber: findNutrientValue(data, 'Fiber'),
      sugar: findNutrientValue(data, 'Sugars')
    };
    
    return {
      ...basicNutrition
    };
  } catch (error) {
    console.error('Error fetching detailed nutrition data:', error);
    throw error;
  }
};

// Get detailed nutrition data by FDC ID directly from USDA API
export const getDetailedNutritionByFdcId = async (fdcId) => {
  try {
    console.log(`Making direct call to USDA API for food ID: ${fdcId}`);
    
    const url = `${USDA_API_ENDPOINT}/food/${fdcId}?api_key=${USDA_API_KEY}`;
    console.log(`Request URL: ${url.replace(USDA_API_KEY, 'API_KEY_HIDDEN')}`);
    
    const response = await fetch(url);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`USDA API error (${response.status}):`, errorText);
      throw new Error(`USDA API error: ${response.status}`);
    }
    
    const data = await response.json();
    
    // Format the response into a more usable structure
    const formattedData = {
      id: data.fdcId,
      description: data.description,
      brandName: data.brandName || '',
      ingredients: data.ingredients || '',
      servingSize: data.servingSize || 100,
      servingSizeUnit: data.servingSizeUnit || 'g',
      foodCategory: data.foodCategory || '',
      dataType: data.dataType || '',
      publicationDate: data.publicationDate || '',
      
      // Extract basic nutrition
      nutrition: {
        calories: findNutrientValue(data, 'Energy'),
        protein: findNutrientValue(data, 'Protein'),
        carbs: findNutrientValue(data, 'Carbohydrate'),
        fat: findNutrientValue(data, 'Total lipid (fat)'),
        fiber: findNutrientValue(data, 'Fiber'),
        sugar: findNutrientValue(data, 'Sugars')
      }
    };
    
    // Log the formatted data
    console.log('Formatted nutrition data:');
    console.log(`Food: ${formattedData.description}`);
    console.log(`Calories: ${formattedData.nutrition.calories}`);
    console.log(`Protein: ${formattedData.nutrition.protein}g`);
    console.log(`Carbs: ${formattedData.nutrition.carbs}g`);
    console.log(`Fat: ${formattedData.nutrition.fat}g`);
    
    return formattedData;
  } catch (error) {
    console.error('Error fetching detailed nutrition by FDC ID:', error);
    throw error;
  }
};

// Save a food to user's favorites
export const saveFoodToFavorites = async (food) => {
  try {
    const response = await fetch(`${API_BASE_URL}/food/favorites`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(food),
    });
    
    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Error saving food to favorites:', error);
    throw error;
  }
};

// Get all saved foods
export const getSavedFoods = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/food/favorites`);
    
    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Error getting saved foods:', error);
    return [];
  }
};

// Remove a food from favorites
export const removeFoodFromFavorites = async (foodId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/food/favorites/${foodId}`, {
      method: 'DELETE',
    });
    
    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }
    
    return true;
  } catch (error) {
    console.error('Error removing food from favorites:', error);
    throw error;
  }
};


export default {
  getNutritionGoals,
  setNutritionGoals,
  getMeals,
  getMealById,
  getMealsByDate,
  addMeal,
  updateMeal,
  deleteMeal,
  calculateDailyNutrition,
  getFoodEntriesByDate,
  addFoodEntry,
  getNutritionSummary,
  searchFood,
  fetchDetailedNutritionData,
  getDetailedNutritionByFdcId,
  saveFoodToFavorites,
  getSavedFoods,
  removeFoodFromFavorites
};
