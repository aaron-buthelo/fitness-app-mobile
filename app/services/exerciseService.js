import { exercises } from '../data/exercises';
import { getExerciseAssets } from '../data/exerciseAssets';

// Get all exercises
export const getAllExercises = async () => {
  // In a real app, this would be an API call
  return exercises;
};

// Get exercises by muscle group
export const getExercisesByMuscleGroup = async (muscleGroupId, filters = {}) => {
  // In a real app, this would be an API call with filters
  try {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    let filteredExercises = exercises.filter(exercise => 
      exercise.muscleGroup === muscleGroupId || 
      exercise.secondaryMuscles.includes(muscleGroupId)
    );
    
    // Apply difficulty filter
    if (filters.difficulty && filters.difficulty !== 'all') {
      filteredExercises = filteredExercises.filter(
        exercise => exercise.difficulty === filters.difficulty
      );
    }
    
    // Apply equipment filter
    if (filters.equipment && filters.equipment !== 'all') {
      if (filters.equipment === 'none') {
        filteredExercises = filteredExercises.filter(
          exercise => exercise.equipment.length === 0 || 
          exercise.equipment.includes('bodyweight')
        );
      } else if (filters.equipment === 'minimal') {
        filteredExercises = filteredExercises.filter(
          exercise => exercise.equipment.some(eq => 
            ['dumbbell', 'resistance band', 'bodyweight'].includes(eq)
          )
        );
      } else if (filters.equipment === 'full') {
        // No filter, show all equipment types
      }
    }
    
    // Apply sorting
    if (filters.sort) {
      switch (filters.sort) {
        case 'alphabetical':
          filteredExercises.sort((a, b) => a.name.localeCompare(b.name));
          break;
        case 'difficulty':
          const difficultyOrder = { 'beginner': 1, 'intermediate': 2, 'advanced': 3 };
          filteredExercises.sort((a, b) => difficultyOrder[a.difficulty] - difficultyOrder[b.difficulty]);
          break;
        case 'popular':
        default:
          // Already sorted by popularity in the mock data
          break;
      }
    }
    
    return filteredExercises;
  } catch (error) {
    console.error('Error fetching exercises by muscle group:', error);
    throw error;
  }
};

// Get exercise by ID
export const getExerciseById = async (exerciseId) => {
  // In a real app, this would be an API call
  try {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const exercise = exercises.find(ex => ex.id === exerciseId);
    
    if (!exercise) {
      throw new Error(`Exercise with ID ${exerciseId} not found`);
    }
    
    // Get local assets for this exercise
    const assets = getExerciseAssets(exerciseId);
    
    // Merge the exercise data with local assets
    return {
      ...exercise,
      localAssets: assets
    };
  } catch (error) {
    console.error('Error fetching exercise by ID:', error);
    throw error;
  }
};

// Toggle favorite status for an exercise
export const toggleFavoriteExercise = async (exerciseId, userId) => {
  // In a real app, this would be an API call to update user preferences
  try {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 200));
    
    // Return mock response
    return { success: true, isFavorite: true };
  } catch (error) {
    console.error('Error toggling favorite status:', error);
    throw error;
  }
};

// Add exercise to dashboard
export const addExerciseToDashboard = async (exerciseId, userId) => {
  // In a real app, this would be an API call to update user preferences
  try {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 200));
    
    // Return mock response
    return { success: true, onDashboard: true };
  } catch (error) {
    console.error('Error adding exercise to dashboard:', error);
    throw error;
  }
};

// Get user's favorite exercises
export const getFavoriteExercises = async (userId) => {
  // In a real app, this would be an API call
  try {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // Return mock data - first 4 exercises as favorites
    return exercises.slice(0, 4);
  } catch (error) {
    console.error('Error fetching favorite exercises:', error);
    throw error;
  }
};

// Get recently viewed exercises
export const getRecentExercises = async (userId) => {
  // In a real app, this would be an API call
  try {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // Return mock data - random 3 exercises as recently viewed
    return exercises.slice(5, 8);
  } catch (error) {
    console.error('Error fetching recent exercises:', error);
    throw error;
  }
};
