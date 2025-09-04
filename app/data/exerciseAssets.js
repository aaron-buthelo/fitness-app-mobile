// Exercise assets mapping for local storage
export const exerciseAssets = {
  'ex001': { // Barbell Bench Press
    thumbnail: require('../../assets/exercises/bench-press/1.png'),
    demonstration: [
      require('../../assets/exercises/bench-press/1.png'),
      require('../../assets/exercises/bench-press/2.png'),
      require('../../assets/exercises/bench-press/3.png'),
      require('../../assets/exercises/bench-press/4.png'),
      require('../../assets/exercises/bench-press/5.png'),
    ],
    video: null, // Local videos would be referenced here
  },
  'ex002': { // Pull-Up
    thumbnail: require('../../assets/exercises/bench-press/1.png'), // Reusing for demo
    demonstration: [
      require('../../assets/exercises/bench-press/1.png'),
      require('../../assets/exercises/bench-press/2.png'),
      require('../../assets/exercises/bench-press/3.png'),
    ],
    video: null,
  },
  'ex003': { // Dumbbell Shoulder Press
    thumbnail: require('../../assets/exercises/bench-press/1.png'), // Reusing for demo
    demonstration: [
      require('../../assets/exercises/bench-press/1.png'),
      require('../../assets/exercises/bench-press/2.png'),
      require('../../assets/exercises/bench-press/3.png'),
    ],
    video: null,
  },
  'ex004': { // Barbell Squat
    thumbnail: require('../../assets/exercises/squat/1.png'),
    demonstration: [
      require('../../assets/exercises/squat/1.png'),
      require('../../assets/exercises/squat/2.png'),
      require('../../assets/exercises/squat/3.png'),
    ],
    video: null,
  },
  'ex005': { // Plank
    thumbnail: require('../../assets/exercises/squat/1.png'), // Reusing for demo
    demonstration: [
      require('../../assets/exercises/squat/1.png'),
      require('../../assets/exercises/squat/2.png'),
      require('../../assets/exercises/squat/3.png'),
    ],
    video: null,
  },
  'ex006': { // Bicep Curl
    thumbnail: require('../../assets/exercises/squat/1.png'), // Reusing for demo
    demonstration: [
      require('../../assets/exercises/squat/1.png'),
      require('../../assets/exercises/squat/2.png'),
      require('../../assets/exercises/squat/3.png'),
    ],
    video: null,
  },
  'ex007': { // Push-Up
    thumbnail: require('../../assets/exercises/squat/1.png'), // Reusing for demo
    demonstration: [
      require('../../assets/exercises/squat/1.png'),
      require('../../assets/exercises/squat/2.png'),
      require('../../assets/exercises/squat/3.png'),
    ],
    video: null,
  },
  // Add more exercises as needed
};

// Helper function to get assets for an exercise
export const getExerciseAssets = (exerciseId) => {
  return exerciseAssets[exerciseId] || {
    thumbnail: require('../../assets/exercises/bench-press/1.png'), // Default thumbnail
    demonstration: [
      require('../../assets/exercises/bench-press/1.png'), // Default images
      require('../../assets/exercises/bench-press/2.png'),
      require('../../assets/exercises/bench-press/3.png'),
      require('../../assets/exercises/bench-press/4.png'),
      require('../../assets/exercises/bench-press/5.png'),
    ],
    video: null,
  };
};
