export const muscleGroups = [
  {
    id: 'chest',
    name: 'Chest',
    description: 'Pectoralis major and minor muscles',
    image: { uri: 'https://static.strengthlevel.com/images/illustrations/bench-press-1000x1000.jpg' },
    exerciseCount: 12,
    position: { top: '28%', left: '50%' },
    relatedMuscles: ['shoulders', 'triceps']
  },
  {
    id: 'back',
    name: 'Back',
    description: 'Latissimus dorsi, rhomboids, and trapezius',
    image: { uri: 'https://static.strengthlevel.com/images/illustrations/bent-over-row-1000x1000.jpg' },
    exerciseCount: 15,
    position: { top: '30%', left: '50%' },
    relatedMuscles: ['shoulders', 'biceps']
  },
  {
    id: 'shoulders',
    name: 'Shoulders',
    description: 'Deltoids (anterior, lateral, and posterior)',
    image: { uri: 'https://static.strengthlevel.com/images/illustrations/overhead-press-1000x1000.jpg' },
    exerciseCount: 10,
    position: { top: '22%', left: '35%' },
    relatedMuscles: ['chest', 'triceps']
  },
  {
    id: 'arms',
    name: 'Arms',
    description: 'Biceps, triceps, and forearms',
    image: { uri: 'https://static.strengthlevel.com/images/illustrations/tricep-dips-1000x1000.jpg' },
    exerciseCount: 14,
    position: { top: '35%', left: '30%' },
    relatedMuscles: ['shoulders', 'chest']
  },
  {
    id: 'legs',
    name: 'Legs',
    description: 'Quadriceps, hamstrings, calves, and glutes',
    image: { uri: 'https://static.strengthlevel.com/images/illustrations/squat-1000x1000.jpg' },
    exerciseCount: 18,
    position: { top: '60%', left: '45%' },
    relatedMuscles: ['core']
  },
  {
    id: 'core',
    name: 'Core',
    description: 'Abdominals, obliques, and lower back',
    image: { uri: 'https://static.strengthlevel.com/images/illustrations/plank-1000x1000.jpg' },
    exerciseCount: 16,
    position: { top: '40%', left: '50%' },
    relatedMuscles: ['back', 'legs']
  }
];
