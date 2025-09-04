import AsyncStorage from '@react-native-async-storage/async-storage';

// API base URL - using the same one that's used for user profile
const API_BASE_URL = 'https://fitness-app-backend-lively-fire-1159.fly.dev/api';

class WorkoutService {
  // Get all workouts
  async getWorkouts() {
    try {
      console.log('[WorkoutService] Fetching workouts from API');
      
      // Get auth token from AsyncStorage
      const token = await AsyncStorage.getItem('userToken');
      
      const response = await fetch(`${API_BASE_URL}/workouts`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token ? `Bearer ${token}` : '',
        }
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error(`[WorkoutService] API error: ${response.status}`, errorData);
        throw new Error(`API error: ${response.status} - ${errorData.message || 'Unknown error'}`);
      }
      
      const workouts = await response.json();
      
      // Process workouts to ensure all required fields are present
      const processedWorkouts = workouts.map(workout => ({
        ...workout,
        // Ensure date is in proper format
        date: workout.date || new Date().toISOString(),
        // Default status if not provided
        status: workout.status || 'completed',
        // Default values for missing fields
        calories: workout.calories || 0,
        duration: workout.duration || 0,
        exercises: workout.exercises || [],
        // Add metadata for tracking
        lastSynced: new Date().toISOString()
      }));
      
      console.log(`[WorkoutService] Successfully fetched ${processedWorkouts.length} workouts`);
      
      // Cache workouts locally for offline access
      await AsyncStorage.setItem('cachedWorkouts', JSON.stringify(processedWorkouts));
      
      return processedWorkouts;
    } catch (error) {
      console.error('Error fetching workouts:', error);
      
      // Try to load cached workouts if API call fails
      try {
        const cachedData = await AsyncStorage.getItem('cachedWorkouts');
        if (cachedData) {
          const cachedWorkouts = JSON.parse(cachedData);
          console.log(`[WorkoutService] Loaded ${cachedWorkouts.length} workouts from cache`);
          return cachedWorkouts;
        }
      } catch (cacheError) {
        console.error('Error loading cached workouts:', cacheError);
      }
      
      return [];
    }
  }

  // Get a single workout by ID
  async getWorkoutById(id) {
    try {
      console.log(`[WorkoutService] Fetching workout ${id} from API`);
      
      // Get auth token from AsyncStorage
      const token = await AsyncStorage.getItem('userToken');
      
      const response = await fetch(`${API_BASE_URL}/workouts/${id}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token ? `Bearer ${token}` : '',
        }
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error(`[WorkoutService] API error: ${response.status}`, errorData);
        throw new Error(`API error: ${response.status} - ${errorData.message || 'Unknown error'}`);
      }
      
      const workout = await response.json();
      
      // Process workout to ensure all required fields are present
      const processedWorkout = {
        ...workout,
        // Ensure date is in proper format
        date: workout.date || new Date().toISOString(),
        // Default status if not provided
        status: workout.status || 'completed',
        // Default values for missing fields
        calories: workout.calories || 0,
        duration: workout.duration || 0,
        exercises: workout.exercises || [],
        // Add metadata for tracking
        lastViewed: new Date().toISOString()
      };
      
      console.log(`[WorkoutService] Successfully fetched workout: ${processedWorkout.name}`);
      
      // Cache this workout for offline access
      try {
        const cachedWorkoutsStr = await AsyncStorage.getItem('cachedWorkouts');
        let cachedWorkouts = cachedWorkoutsStr ? JSON.parse(cachedWorkoutsStr) : [];
        
        // Update or add this workout to the cache
        const existingIndex = cachedWorkouts.findIndex(w => w.id === id);
        if (existingIndex >= 0) {
          cachedWorkouts[existingIndex] = processedWorkout;
        } else {
          cachedWorkouts.push(processedWorkout);
        }
        
        await AsyncStorage.setItem('cachedWorkouts', JSON.stringify(cachedWorkouts));
      } catch (cacheError) {
        console.error('Error updating workout cache:', cacheError);
      }
      
      return processedWorkout;
    } catch (error) {
      console.error('Error fetching workout:', error);
      
      // Try to load from cache if API call fails
      try {
        const cachedWorkoutsStr = await AsyncStorage.getItem('cachedWorkouts');
        if (cachedWorkoutsStr) {
          const cachedWorkouts = JSON.parse(cachedWorkoutsStr);
          const cachedWorkout = cachedWorkouts.find(w => w.id === id);
          if (cachedWorkout) {
            console.log(`[WorkoutService] Loaded workout ${id} from cache`);
            return cachedWorkout;
          }
        }
      } catch (cacheError) {
        console.error('Error loading cached workout:', cacheError);
      }
      
      return null;
    }
  }

  // Add a new workout
  async addWorkout(workout) {
    try {
      console.log('[WorkoutService] Adding new workout to API');
      
      // Generate a unique ID if not provided
      const newWorkout = {
        ...workout,
        id: workout.id || Date.now().toString(),
        createdAt: new Date().toISOString()
      };
      
      const response = await fetch(`${API_BASE_URL}/workouts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newWorkout)
      });
      
      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }
      
      const savedWorkout = await response.json();
      console.log(`[WorkoutService] Successfully added workout: ${savedWorkout.name}`);
      return savedWorkout;
    } catch (error) {
      console.error('Error adding workout:', error);
      throw error;
    }
  }

  // Get previous workout data for comparison
  async getPreviousWorkoutData(exerciseName) {
    try {
      console.log(`[WorkoutService] Finding previous data for exercise: ${exerciseName}`);
      const workouts = await this.getWorkouts();
      
      // Sort workouts by date, most recent first
      const sortedWorkouts = workouts.sort((a, b) => {
        return new Date(b.date) - new Date(a.date);
      });
      
      // Find workouts containing the exercise
      const matchingWorkouts = [];
      
      for (const workout of sortedWorkouts) {
        if (workout.exercises && workout.exercises.length > 0) {
          const matchingExercise = workout.exercises.find(
            exercise => exercise.name.toLowerCase() === exerciseName.toLowerCase()
          );
          
          if (matchingExercise) {
            matchingWorkouts.push({
              workoutDate: workout.date,
              workoutName: workout.name,
              exerciseData: matchingExercise
            });
            
            // If we have found 5 matching workouts, that's enough for comparison
            if (matchingWorkouts.length >= 5) {
              break;
            }
          }
        }
      }
      
      if (matchingWorkouts.length > 0) {
        console.log(`[WorkoutService] Found ${matchingWorkouts.length} previous data points for ${exerciseName}`);
        
        // Return the most recent one as the primary result, but include the history
        return {
          ...matchingWorkouts[0].exerciseData,
          history: matchingWorkouts.map(item => ({
            date: item.workoutDate,
            workoutName: item.workoutName,
            ...item.exerciseData
          }))
        };
      }
      
      console.log(`[WorkoutService] No previous data found for ${exerciseName}`);
      return null;
    } catch (error) {
      console.error('Error fetching previous workout data:', error);
      return null;
    }
  }
  
  // Update an existing workout
  async updateWorkout(updatedWorkout) {
    try {
      console.log(`[WorkoutService] Updating workout ${updatedWorkout.id} in API`);
      
      const workout = {
        ...updatedWorkout,
        updatedAt: new Date().toISOString()
      };
      
      const response = await fetch(`${API_BASE_URL}/workouts/${workout.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(workout)
      });
      
      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }
      
      const savedWorkout = await response.json();
      console.log(`[WorkoutService] Successfully updated workout: ${savedWorkout.name}`);
      return savedWorkout;
    } catch (error) {
      console.error('Error updating workout:', error);
      throw error;
    }
  }

  // Delete a workout
  async deleteWorkout(id) {
    try {
      console.log(`[WorkoutService] Deleting workout ${id} from API`);
      
      const response = await fetch(`${API_BASE_URL}/workouts/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        }
      });
      
      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }
      
      console.log(`[WorkoutService] Successfully deleted workout ${id}`);
      return true;
    } catch (error) {
      console.error('Error deleting workout:', error);
      throw error;
    }
  }

  // Add sample workout data for testing
  async addSampleWorkouts() {
    const sampleWorkouts = [
      {
        id: "1716004800000",
        name: "Upper Body Strength",
        type: "strength",
        duration: 45,
        date: new Date(Date.now() - 86400000 * 2).toISOString(), // 2 days ago
        notes: "Focused on increasing bench press weight today",
        exercises: [
          {
            id: "1716004801000",
            name: "Bench Press",
            sets: "4",
            reps: "8",
            weight: "70",
            rpe: "8",
            restTime: "90"
          },
          {
            id: "1716004802000",
            name: "Pull-ups",
            sets: "3",
            reps: "10",
            weight: "0",
            rpe: "7",
            restTime: "60"
          },
          {
            id: "1716004803000",
            name: "Shoulder Press",
            sets: "3",
            reps: "12",
            weight: "20",
            rpe: "6",
            restTime: "60"
          }
        ],
        status: "completed",
        calories: 320,
        createdAt: new Date(Date.now() - 86400000 * 3).toISOString()
      },
      {
        id: "1716004900000",
        name: "Morning Cardio",
        type: "cardio",
        duration: 30,
        date: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
        notes: "Easy morning run",
        exercises: [
          {
            id: "1716004901000",
            name: "Running",
            duration: "30",
            distance: "5.2",
            intensity: "6",
            heartRate: "142"
          }
        ],
        status: "completed",
        calories: 280,
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
      },
      {
        id: "1716005000000",
        name: "HIIT Circuit",
        type: "hiit",
        duration: 25,
        date: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
        notes: "Intense session, felt great!",
        exercises: [
          {
            id: "1716005001000",
            name: "Burpees",
            workTime: "30",
            restTime: "15",
            rounds: "5",
            intensity: "9"
          },
          {
            id: "1716005002000",
            name: "Mountain Climbers",
            workTime: "30",
            restTime: "15",
            rounds: "5",
            intensity: "8"
          },
          {
            id: "1716005003000",
            name: "Jump Squats",
            workTime: "30",
            restTime: "15",
            rounds: "5",
            intensity: "7"
          }
        ],
        status: "upcoming",
        calories: 350,
        createdAt: new Date().toISOString()
      }
    ];

    try {
      console.log('[WorkoutService] Adding sample workouts to API');
      
      // Add each sample workout to the API
      for (const workout of sampleWorkouts) {
        await this.addWorkout(workout);
      }
      
      console.log('[WorkoutService] Successfully added sample workouts');
      // Return all workouts
      return await this.getWorkouts();
    } catch (error) {
      console.error('Error adding sample workouts:', error);
      throw error;
    }
  }
}

export default new WorkoutService();
