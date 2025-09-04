/**
 * Chart Data Service
 * 
 * This service handles fetching and processing data for charts.
 * Uses real API data from workoutService and bodyMetricsService.
 */

import workoutService from './workoutService';
import bodyMetricsService from './bodyMetricsService';

/**
 * Fetch workout progress data for charts
 * @param {string} userId - User ID
 * @returns {Object} - Formatted data for charts
 */
export const fetchWorkoutProgressData = async (userId) => {
  try {
    // Fetch workouts from the API
    const workouts = await workoutService.getWorkouts();
    
    if (!workouts || workouts.length === 0) {
      console.log('No workout data available');
      return {
        week: { labels: [], volume: [], intensity: [], calories: [] },
        month: { labels: [], volume: [], intensity: [], calories: [] },
        year: { labels: [], volume: [], intensity: [], calories: [] }
      };
    }
    
    // Sort workouts by date
    const sortedWorkouts = [...workouts].sort((a, b) => new Date(a.date) - new Date(b.date));
    
    // Process data for different time periods
    const weekData = processWeekData(sortedWorkouts);
    const monthData = processMonthData(sortedWorkouts);
    const yearData = processYearData(sortedWorkouts);
    
    return {
      week: weekData,
      month: monthData,
      year: yearData
    };
  } catch (error) {
    console.error('Error fetching workout progress data:', error);
    return {
      week: { labels: [], volume: [], intensity: [], calories: [] },
      month: { labels: [], volume: [], intensity: [], calories: [] },
      year: { labels: [], volume: [], intensity: [], calories: [] }
    };
  }
};

// Helper functions for workout data processing

/**
 * Process workout data for weekly view
 * @param {Array} workouts - Array of workout objects
 * @returns {Object} - Formatted data for weekly chart
 */
const processWeekData = (workouts) => {
  // Initialize data structure for the week
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const volume = Array(7).fill(0);
  const intensity = Array(7).fill(0);
  const calories = Array(7).fill(0);
  const counts = Array(7).fill(0);
  
  // Get current date and calculate the start of the week (Monday)
  const today = new Date();
  const startOfWeek = new Date(today);
  startOfWeek.setDate(today.getDate() - today.getDay() + (today.getDay() === 0 ? -6 : 1)); // Monday
  
  // Calculate the end of the week (Sunday)
  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate() + 6);
  
  // Filter workouts for the current week
  const weekWorkouts = workouts.filter(workout => {
    const workoutDate = new Date(workout.date);
    return workoutDate >= startOfWeek && workoutDate <= endOfWeek;
  });
  
  // Process each workout
  weekWorkouts.forEach(workout => {
    const workoutDate = new Date(workout.date);
    // Get day index (0 = Monday, 6 = Sunday)
    const dayIndex = (workoutDate.getDay() + 6) % 7; // Convert from Sunday=0 to Monday=0
    
    // Add workout data to the appropriate day
    volume[dayIndex] += workout.duration || 0;
    intensity[dayIndex] += calculateWorkoutIntensity(workout);
    calories[dayIndex] += workout.calories || 0;
    counts[dayIndex]++;
  });
  
  // Average out intensity where we have multiple workouts per day
  for (let i = 0; i < 7; i++) {
    if (counts[i] > 0) {
      intensity[i] = Math.round(intensity[i] / counts[i]);
    }
  }
  
  return {
    labels: days,
    volume,
    intensity,
    calories
  };
};

/**
 * Process workout data for monthly view
 * @param {Array} workouts - Array of workout objects
 * @returns {Object} - Formatted data for monthly chart
 */
const processMonthData = (workouts) => {
  // Initialize data structure for the month (4 weeks)
  const weeks = ['Week 1', 'Week 2', 'Week 3', 'Week 4'];
  const volume = Array(4).fill(0);
  const intensity = Array(4).fill(0);
  const calories = Array(4).fill(0);
  const counts = Array(4).fill(0);
  
  // Get current date and calculate the start of the month
  const today = new Date();
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  
  // Calculate the end of the month
  const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
  
  // Filter workouts for the current month
  const monthWorkouts = workouts.filter(workout => {
    const workoutDate = new Date(workout.date);
    return workoutDate >= startOfMonth && workoutDate <= endOfMonth;
  });
  
  // Process each workout
  monthWorkouts.forEach(workout => {
    const workoutDate = new Date(workout.date);
    // Get week index (0-3)
    const weekIndex = Math.min(3, Math.floor((workoutDate.getDate() - 1) / 7));
    
    // Add workout data to the appropriate week
    volume[weekIndex] += workout.duration || 0;
    intensity[weekIndex] += calculateWorkoutIntensity(workout);
    calories[weekIndex] += workout.calories || 0;
    counts[weekIndex]++;
  });
  
  // Average out intensity where we have multiple workouts per week
  for (let i = 0; i < 4; i++) {
    if (counts[i] > 0) {
      intensity[i] = Math.round(intensity[i] / counts[i]);
    }
  }
  
  return {
    labels: weeks,
    volume,
    intensity,
    calories
  };
};

/**
 * Process workout data for yearly view
 * @param {Array} workouts - Array of workout objects
 * @returns {Object} - Formatted data for yearly chart
 */
const processYearData = (workouts) => {
  // Initialize data structure for the year (12 months)
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const volume = Array(12).fill(0);
  const intensity = Array(12).fill(0);
  const calories = Array(12).fill(0);
  const counts = Array(12).fill(0);
  
  // Get current year
  const currentYear = new Date().getFullYear();
  
  // Filter workouts for the current year
  const yearWorkouts = workouts.filter(workout => {
    const workoutDate = new Date(workout.date);
    return workoutDate.getFullYear() === currentYear;
  });
  
  // Process each workout
  yearWorkouts.forEach(workout => {
    const workoutDate = new Date(workout.date);
    const monthIndex = workoutDate.getMonth();
    
    // Add workout data to the appropriate month
    volume[monthIndex] += workout.duration || 0;
    intensity[monthIndex] += calculateWorkoutIntensity(workout);
    calories[monthIndex] += workout.calories || 0;
    counts[monthIndex]++;
  });
  
  // Average out intensity where we have multiple workouts per month
  for (let i = 0; i < 12; i++) {
    if (counts[i] > 0) {
      intensity[i] = Math.round(intensity[i] / counts[i]);
    }
  }
  
  return {
    labels: months,
    volume,
    intensity,
    calories
  };
};

/**
 * Calculate workout intensity based on workout data
 * @param {Object} workout - Workout object
 * @returns {number} - Intensity value (0-100)
 */
const calculateWorkoutIntensity = (workout) => {
  // If workout has exercises with RPE, use average RPE
  if (workout.exercises && workout.exercises.length > 0) {
    const exercisesWithRpe = workout.exercises.filter(ex => ex.rpe);
    if (exercisesWithRpe.length > 0) {
      const totalRpe = exercisesWithRpe.reduce((sum, ex) => sum + parseInt(ex.rpe, 10), 0);
      return Math.round((totalRpe / exercisesWithRpe.length) * 10); // Scale 0-10 RPE to 0-100
    }
  }
  
  // If workout has intensity directly
  if (workout.intensity) {
    return parseInt(workout.intensity, 10) * 10; // Scale 0-10 intensity to 0-100
  }
  
  // Default intensity based on workout type
  switch (workout.type) {
    case 'hiit':
      return 85;
    case 'strength':
      return 75;
    case 'cardio':
      return 65;
    case 'flexibility':
      return 40;
    default:
      return 50;
  }
};

/**
 * Fetch body metrics data for charts
 * @param {string} userId - User ID
 * @returns {Object} - Formatted data for charts
 */
export const fetchBodyMetricsData = async (userId) => {
  try {
    // Fetch body metrics from the API
    const allMetrics = await bodyMetricsService.getAllBodyMetrics();
    
    if (!allMetrics || Object.keys(allMetrics).length === 0) {
      console.log('No body metrics data available');
      return {
        labels: [],
        weight: [],
        bodyFat: [],
        muscle: []
      };
    }
    
    // Convert to array and sort by weekKey
    const metricsArray = Object.entries(allMetrics).map(([weekKey, data]) => ({
      weekKey,
      date: new Date(data.date),
      metrics: data.metrics
    })).sort((a, b) => {
      // Sort by weekKey (YYYY-WW format)
      const [yearA, weekA] = a.weekKey.split('-').map(Number);
      const [yearB, weekB] = b.weekKey.split('-').map(Number);
      
      if (yearA !== yearB) return yearA - yearB;
      return weekA - weekB;
    });
    
    // Take only the most recent 6 entries for better visibility
    const recentMetrics = metricsArray.slice(-6);
    
    // Format data for chart
    const labels = [];
    const weight = [];
    const bodyFat = [];
    const muscle = [];
    
    recentMetrics.forEach(entry => {
      // Format label as just "Wk" + week number from the weekKey
      const [year, week] = entry.weekKey.split('-');
      const formattedLabel = `Wk${week}`;
      
      labels.push(formattedLabel);
      
      // Add metrics data
      weight.push(entry.metrics.weight);
      bodyFat.push(entry.metrics.bodyFat);
      
      // Calculate estimated muscle mass (if not directly available)
      // Formula: Weight * (1 - (Body Fat / 100))
      const estimatedMuscle = entry.metrics.weight * (1 - (entry.metrics.bodyFat / 100));
      muscle.push(Math.round(estimatedMuscle * 10) / 10); // Round to 1 decimal place
    });
    
    return {
      labels,
      weight,
      bodyFat,
      muscle
    };
  } catch (error) {
    console.error('Error fetching body metrics data:', error);
    return {
      labels: [],
      weight: [],
      bodyFat: [],
      muscle: []
    };
  }
};

/**
 * Fetch workout type distribution data
 * @param {string} userId - User ID
 * @returns {Array} - Workout type distribution data
 */
export const fetchWorkoutTypeData = async (userId) => {
  try {
    // Fetch workouts from the API
    const workouts = await workoutService.getWorkouts();
    
    if (!workouts || workouts.length === 0) {
      console.log('No workout data available for type distribution');
      return [];
    }
    
    // Count workouts by type
    const typeCounts = {};
    workouts.forEach(workout => {
      const type = workout.type || 'other';
      if (!typeCounts[type]) {
        typeCounts[type] = 0;
      }
      typeCounts[type]++;
    });
    
    // Define colors for different workout types
    const typeColors = {
      strength: '#FF8C00',
      cardio: '#00BFFF',
      hiit: '#FF1493',
      yoga: '#32CD32',
      flexibility: '#9370DB',
      other: '#9370DB'
    };
    
    // Format data for chart
    return Object.entries(typeCounts).map(([type, count]) => ({
      name: type.charAt(0).toUpperCase() + type.slice(1), // Capitalize type
      count,
      color: typeColors[type] || '#9370DB', // Default to purple if type not in typeColors
      legendFontColor: '#7F7F7F',
      legendFontSize: 15
    }));
  } catch (error) {
    console.error('Error fetching workout type data:', error);
    return [];
  }
};

/**
 * Generate consistency data for calendar
 * @param {Array} workouts - Array of workout objects
 * @returns {Array} - Formatted consistency data for calendar
 */
export const generateConsistencyData = (workouts) => {
  if (!workouts || workouts.length === 0) {
    console.log('No workout data available for consistency calendar');
    return [];
  }
  
  // Create a map of workout dates with counts
  const workoutDates = {};
  
  // Mark dates with workouts
  workouts.forEach(workout => {
    if (!workout.date) return;
    
    try {
      // Handle ISO date format from API (e.g. "2025-05-19T00:13:50.391Z")
      const workoutDate = new Date(workout.date);
      
      // IMPORTANT: Adjust for timezone differences
      // The date in the ISO string might be different from the local date
      // due to timezone conversion
      const localDate = new Date(workoutDate.getTime());
      
      const year = localDate.getFullYear();
      const month = localDate.getMonth() + 1;
      const day = localDate.getDate();
      
      // Format as YYYY-MM-DD with proper zero-padding
      const formattedMonth = month < 10 ? `0${month}` : `${month}`;
      const formattedDay = day < 10 ? `0${day}` : `${day}`;
      const dateKey = `${year}-${formattedMonth}-${formattedDay}`;
      
      if (!workoutDates[dateKey]) {
        workoutDates[dateKey] = 0;
      }
      
      // Increment count based on workout intensity/type
      workoutDates[dateKey]++;
      
      // Cap at 4 for the heatmap intensity scale
      if (workoutDates[dateKey] > 4) {
        workoutDates[dateKey] = 4;
      }
    } catch (error) {
      console.error('Error processing workout date:', workout.date, error);
    }
  });
  
  // Generate the last 60 days of data
  const today = new Date();
  const data = [];
  
  for (let i = 60; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    
    // Format as YYYY-MM-DD
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const formattedMonth = month < 10 ? `0${month}` : `${month}`;
    const formattedDay = day < 10 ? `0${day}` : `${day}`;
    const formattedDate = `${year}-${formattedMonth}-${formattedDay}`;
    
    data.push({
      date: formattedDate,
      count: workoutDates[formattedDate] || 0
    });
  }
  
  return data;
};

/**
 * Calculate workout distribution by day of week
 * @param {Array} workouts - Array of workout objects
 * @returns {Array} - Array of objects with day and count properties
 */
export const calculateWorkoutDayDistribution = (workouts) => {
  if (!workouts || workouts.length === 0) {
    return [];
  }
  
  // Initialize counts for each day
  const dayCounts = {
    'Mon': 0,
    'Tue': 0,
    'Wed': 0,
    'Thu': 0,
    'Fri': 0,
    'Sat': 0,
    'Sun': 0
  };
  
  // Count workouts for each day
  workouts.forEach(workout => {
    if (!workout.date) return;
    
    try {
      // Create date object from ISO string
      const date = new Date(workout.date);
      
      // Get day of week (0 = Sunday, 1 = Monday, etc.)
      const dayIndex = date.getDay();
      
      // Map day index to day name
      const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const dayName = dayNames[dayIndex];
      
      // Increment count for this day
      dayCounts[dayName]++;
    } catch (error) {
      console.error('Error processing workout date:', workout.date, error);
    }
  });
  
  // Convert to array format and maintain day order (Monday first)
  const dayOrder = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  return dayOrder.map(day => ({
    day,
    count: dayCounts[day]
  }));
};

/**
 * Fetch nutrition data
 * 
 * @param {string} userId - User ID
 * @param {Object} options - Options for data fetching
 * @returns {Promise<Object>} - Nutrition data
 */
export const fetchNutritionData = async (userId, options = {}) => {
  // In a real app, this would be an API call
  // return await api.get(`/users/${userId}/nutrition`, { params: options });
  
  // Return empty data structure
  return Promise.resolve({
    week: { labels: [], calories: [], protein: [], carbs: [], fat: [] },
    macroDistribution: { labels: [], data: [] }
  });
};
