/**
 * Workout Plan data model
 * Defines the structure for workout plans in the fitness app
 */

// Sample workout plan structure
const sampleWorkoutPlan = {
  id: "strength-beginner-12wk",
  name: "Beginner Strength Training",
  description: "Perfect for those new to strength training",
  category: "strength",
  difficulty: "beginner",
  duration: {
    weeks: 12,
    daysPerWeek: 3,
    totalMinutes: 1620 // Total minutes across all workouts
  },
  coverImage: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1170&q=80",
  tags: ["Strength", "Beginner", "Full Body"],
  equipment: ["Dumbbells", "Bench"],
  createdAt: "2025-05-01T10:00:00.000Z",
  updatedAt: "2025-05-01T10:00:00.000Z",
  
  // Template workouts that will be used to create actual workouts
  workoutTemplates: [
    // Week 1, Day 1
    {
      name: "Full Body Foundations",
      type: "strength",
      duration: 45,
      notes: "Focus on proper form and technique",
      exercises: [
        {
          id: "ex-dumbbell-squat",
          name: "Dumbbell Squat",
          sets: "3",
          reps: "10",
          weight: "", // Empty as user will fill this
          rpe: "6",
          restTime: "60",
          calories: 80
        },
        {
          id: "ex-pushups",
          name: "Push-ups",
          sets: "3",
          reps: "8",
          weight: "0",
          rpe: "7",
          restTime: "60",
          calories: 60
        },
        {
          id: "ex-dumbbell-rows",
          name: "Dumbbell Rows",
          sets: "3",
          reps: "10",
          weight: "", // Empty as user will fill this
          rpe: "6",
          restTime: "60",
          calories: 70
        }
      ],
      calories: 210, // Estimated calories
      weekNumber: 1,
      dayNumber: 1
    }
    // Additional workout templates would be defined here
  ]
};

// User Enrolled Plan structure
const sampleUserEnrolledPlan = {
  id: "enrollment-user123-plan-strength",
  firebaseUid: "test-user-123", // Match your existing user ID field
  planId: "strength-beginner-12wk",
  name: "Beginner Strength Training",
  startDate: "2025-05-20T00:00:00.000Z",
  currentWeek: 1,
  currentDay: 1,
  status: "active", // active, paused, completed
  progress: {
    completedWorkouts: 0,
    totalWorkouts: 36, // 12 weeks × 3 days
    lastCompletedDate: null
  },
  createdAt: "2025-05-19T15:30:00.000Z",
  updatedAt: "2025-05-19T15:30:00.000Z"
};

// Generated workout from plan (follows your existing workout structure)
const sampleGeneratedWorkout = {
  id: "1716436800000", // Timestamp for May 23, 2025
  firebaseUid: "test-user-123",
  name: "Full Body Foundations",
  type: "strength",
  duration: 45,
  date: "2025-05-23T18:00:00.000Z", // Scheduled date
  notes: "Focus on proper form and technique",
  exercises: [
    {
      id: "ex-dumbbell-squat-instance",
      name: "Dumbbell Squat",
      sets: "3",
      reps: "10",
      weight: "",
      rpe: "6",
      restTime: "60",
      calories: 80
    },
    {
      id: "ex-pushups-instance",
      name: "Push-ups",
      sets: "3",
      reps: "8",
      weight: "0",
      rpe: "7",
      restTime: "60",
      calories: 60
    },
    {
      id: "ex-dumbbell-rows-instance",
      name: "Dumbbell Rows",
      sets: "3",
      reps: "10",
      weight: "",
      rpe: "6",
      restTime: "60",
      calories: 70
    }
  ],
  status: "upcoming",
  calories: 210,
  createdAt: "2025-05-19T15:30:00.000Z",
  updatedAt: "2025-05-19T15:30:00.000Z",
  // Additional fields to track plan relationship
  planId: "strength-beginner-12wk",
  planEnrollmentId: "enrollment-user123-plan-strength",
  planWeek: 1,
  planDay: 1
};

export { sampleWorkoutPlan, sampleUserEnrolledPlan, sampleGeneratedWorkout };
