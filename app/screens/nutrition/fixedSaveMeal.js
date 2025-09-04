const handleSaveMeal = () => {
  // Validate form
  if (!name.trim()) {
    Alert.alert('Missing Information', 'Please enter a meal name');
    return;
  }
  
  if (foodItems.length === 0) {
    Alert.alert('Error', 'Please add at least one food item');
    return;
  }
  
  // Calculate total nutrition
  const totalNutrition = foodItems.reduce((acc, item) => {
    const portion = parseFloat(item.portion) || 1;
    return {
      calories: acc.calories + (parseFloat(item.calories) || 0) * portion,
      protein: acc.protein + (parseFloat(item.protein) || 0) * portion,
      carbs: acc.carbs + (parseFloat(item.carbs) || 0) * portion,
      fat: acc.fat + (parseFloat(item.fat) || 0) * portion
    };
  }, { calories: 0, protein: 0, carbs: 0, fat: 0 });
  
  const mealData = {
    name,
    date: date.toISOString(),
    time: timeString,
    items: foodItems,
    notes,
    images: Object.values(foodImages)
  };
  
  // Use Promise-based approach instead of async/await
  nutritionService.addMeal(mealData)
    .then(() => {
      navigation.goBack();
    })
    .catch(error => {
      console.error('Error saving meal:', error);
      Alert.alert('Error', 'Failed to save meal');
    });
};