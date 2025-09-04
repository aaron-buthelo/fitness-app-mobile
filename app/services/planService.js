/**
 * Plan Service
 * Handles all operations related to workout plans
 */

import { sampleWorkoutPlan } from '../models/WorkoutPlan';

/**
 * Fetches all available workout plans
 * @param {string} category - Optional category filter
 * @returns {Promise<Array>} - Array of workout plans
 */
export const getWorkoutPlans = async (category = null) => {
  try {
    // In a real app, this would be an API call to fetch plans from a backend
    // For now, we'll use mock data
    
    // Mock plans data
    const plans = [
      sampleWorkoutPlan,
      {
        id: "hiit-intermediate-8wk",
        name: "Intermediate HIIT Challenge",
        description: "High-intensity interval training to boost cardio and burn fat",
        category: "hiit",
        difficulty: "intermediate",
        duration: {
          weeks: 8,
          daysPerWeek: 4,
          totalMinutes: 960
        },
        coverImage: "https://images.unsplash.com/photo-1517130038641-a774d04afb3c?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1170&q=80",
        tags: ["HIIT", "Cardio", "Fat Loss"],
        equipment: ["None", "Optional: Dumbbells"],
        createdAt: "2025-05-01T10:00:00.000Z",
        updatedAt: "2025-05-01T10:00:00.000Z",
        workoutTemplates: [] // Simplified for this example
      },
      {
        id: "flexibility-beginner-4wk",
        name: "Beginner Flexibility Program",
        description: "Improve your flexibility and mobility with this beginner-friendly program",
        category: "flexibility",
        difficulty: "beginner",
        duration: {
          weeks: 4,
          daysPerWeek: 3,
          totalMinutes: 480
        },
        coverImage: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1220&q=80",
        tags: ["Flexibility", "Mobility", "Recovery"],
        equipment: ["Yoga Mat", "Foam Roller"],
        createdAt: "2025-05-01T10:00:00.000Z",
        updatedAt: "2025-05-01T10:00:00.000Z",
        workoutTemplates: [] // Simplified for this example
      },
      {
        id: "cardio-beginner-6wk",
        name: "Beginner Cardio Builder",
        description: "Build your cardiovascular endurance with this progressive program",
        category: "cardio",
        difficulty: "beginner",
        duration: {
          weeks: 6,
          daysPerWeek: 3,
          totalMinutes: 540
        },
        coverImage: "https://images.unsplash.com/photo-1538805060514-97d9cc17730c?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1074&q=80",
        tags: ["Cardio", "Endurance", "Heart Health"],
        equipment: ["None"],
        createdAt: "2025-05-01T10:00:00.000Z",
        updatedAt: "2025-05-01T10:00:00.000Z",
        workoutTemplates: [] // Simplified for this example
      }
    ];
    
    // Filter by category if provided
    if (category && category !== 'all') {
      return plans.filter(plan => plan.category === category);
    }
    
    return plans;
  } catch (error) {
    console.error('Error fetching workout plans:', error);
    throw error;
  }
};

/**
 * Fetches a specific workout plan by ID
 * @param {string} planId - The ID of the plan to fetch
 * @returns {Promise<Object>} - The workout plan
 */
export const getWorkoutPlanById = async (planId) => {
  try {
    // In a real app, this would be an API call to fetch a specific plan
    // For now, we'll use mock data
    
    const plans = await getWorkoutPlans();
    const plan = plans.find(p => p.id === planId);
    
    if (!plan) {
      throw new Error(`Plan with ID ${planId} not found`);
    }
    
    return plan;
  } catch (error) {
    console.error(`Error fetching workout plan ${planId}:`, error);
    throw error;
  }
};

/**
 * Enrolls a user in a workout plan
 * @param {string} userId - The user's ID
 * @param {string} planId - The plan ID
 * @param {Date} startDate - When to start the plan
 * @returns {Promise<Object>} - The enrollment object
 */
export const enrollInPlan = async (userId, planId, startDate) => {
  try {
    // In a real app, this would create an enrollment record in your backend
    // and generate workouts for the user
    
    // 1. Get the plan details
    const plan = await getWorkoutPlanById(planId);
    
    // 2. Create an enrollment record
    const enrollment = {
      id: `enrollment-${userId}-${planId}`,
      firebaseUid: userId,
      planId: planId,
      name: plan.name,
      startDate: startDate.toISOString(),
      currentWeek: 1,
      currentDay: 1,
      status: "active",
      progress: {
        completedWorkouts: 0,
        totalWorkouts: plan.duration.weeks * plan.duration.daysPerWeek,
        lastCompletedDate: null
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    // 3. Generate workouts from the plan
    const workouts = generateWorkoutsFromPlan(plan, userId, startDate, enrollment.id);
    
    // 4. In a real app, you would save these to your backend
    console.log(`Generated ${workouts.length} workouts for plan ${planId}`);
    
    // Return the enrollment and generated workouts
    return {
      enrollment,
      workouts
    };
  } catch (error) {
    console.error(`Error enrolling in plan ${planId}:`, error);
    throw error;
  }
};

/**
 * Generates workout instances from a plan template
 * @param {Object} plan - The workout plan
 * @param {string} userId - The user's ID
 * @param {Date} startDate - When to start the plan
 * @param {string} enrollmentId - The enrollment ID
 * @returns {Array} - Array of workout objects
 */
export const generateWorkoutsFromPlan = (plan, userId, startDate, enrollmentId) => {
  const workouts = [];
  let currentDate = new Date(startDate);
  
  // For each week in the plan
  for (let week = 1; week <= plan.duration.weeks; week++) {
    // For each workout day in the week
    for (let day = 1; day <= plan.duration.daysPerWeek; day++) {
      // Find the template for this week/day
      // In a real implementation, you'd have templates for each day
      // For this example, we'll use the first template for all days
      const template = plan.workoutTemplates[0];
      
      if (template) {
        // Create a timestamp ID based on the scheduled date
        const scheduledDate = new Date(currentDate);
        const timestampId = scheduledDate.getTime().toString();
        
        // Create a new workout based on the template
        const workout = {
          id: timestampId,
          firebaseUid: userId,
          name: `${template.name} - Week ${week}, Day ${day}`,
          type: template.type,
          duration: template.duration,
          date: scheduledDate.toISOString(),
          notes: template.notes,
          exercises: template.exercises.map(ex => ({
            ...ex,
            id: `${ex.id}-instance-${Math.random().toString(36).substr(2, 5)}`
          })),
          status: "upcoming",
          calories: template.calories,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          planId: plan.id,
          planEnrollmentId: enrollmentId,
          planWeek: week,
          planDay: day
        };
        
        workouts.push(workout);
      }
      
      // Move to the next day
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    // Add rest days between weeks if needed
    if (plan.duration.daysPerWeek < 7) {
      const restDays = 7 - plan.duration.daysPerWeek;
      currentDate.setDate(currentDate.getDate() + restDays);
    }
  }
  
  return workouts;
};

/**
 * Gets the user's active plan enrollment
 * @param {string} userId - The user's ID
 * @returns {Promise<Object|null>} - The active enrollment or null
 */
export const getUserActivePlan = async (userId) => {
  try {
    // In a real app, this would fetch from your backend
    // For now, we'll return null (no active plan)
    return null;
  } catch (error) {
    console.error(`Error fetching active plan for user ${userId}:`, error);
    throw error;
  }
};

/**
 * Updates the progress of a plan enrollment
 * @param {string} enrollmentId - The enrollment ID
 * @param {Object} progressUpdate - The progress update
 * @returns {Promise<Object>} - The updated enrollment
 */
export const updatePlanProgress = async (enrollmentId, progressUpdate) => {
  try {
    // In a real app, this would update the enrollment in your backend
    console.log(`Updating progress for enrollment ${enrollmentId}:`, progressUpdate);
    
    // Mock response
    return {
      id: enrollmentId,
      // Other enrollment fields would be here
      progress: {
        ...progressUpdate
      },
      updatedAt: new Date().toISOString()
    };
  } catch (error) {
    console.error(`Error updating plan progress for ${enrollmentId}:`, error);
    throw error;
  }
};
