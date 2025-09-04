export const exercises = [
  {
    id: 'ex011',
    name: 'Cable Fly',
    muscleGroup: 'chest',
    secondaryMuscles: ['shoulders'],
    difficulty: 'intermediate',
    equipment: ['cable machine'],
    description: 'The cable fly is an isolation exercise that targets the pectoral muscles. Using cables provides constant tension throughout the movement, which can be beneficial for muscle development and definition.',
    instructions: [
      'Stand in the center of a cable machine with cables set at chest height.',
      'Grab a handle in each hand and step forward, extending your arms out to the sides.',
      'With a slight bend in your elbows, bring your hands together in front of your chest in a hugging motion.',
      'Squeeze your chest muscles at the point of contraction.',
      'Slowly return to the starting position, maintaining tension on the chest.',
      'Repeat for the desired number of repetitions.'
    ],
    tips: [
      'Keep a slight bend in your elbows throughout the movement to reduce stress on the joints.',
      'Focus on using your chest muscles to move the weight, not your shoulders or arms.',
      'Maintain an upright posture with your chest out and shoulders back.',
      'Control the weight throughout the entire range of motion.'
    ],
    commonMistakes: [
      'Using momentum to swing the weights.',
      'Allowing the elbows to straighten completely.',
      'Hunching the shoulders forward.',
      'Moving too quickly through the exercise.'
    ],
    images: {
      thumbnail: 'https://static.strengthlevel.com/images/illustrations/bench-press-1000x1000.jpg',
      demonstration: [
        'https://static.strengthlevel.com/images/illustrations/bench-press-1000x1000.jpg',
        'https://static.strengthlevel.com/images/illustrations/bench-press-1000x1000.jpg',
        'https://static.strengthlevel.com/images/illustrations/bench-press-1000x1000.jpg',
        'https://static.strengthlevel.com/images/illustrations/bench-press-1000x1000.jpg',
        'https://static.strengthlevel.com/images/illustrations/bench-press-1000x1000.jpg'
      ]
    },
    //video: 'https://v.ftcdn.net/04/22/63/54/700_F_422635437_cSJYnFgwE9ZJGJXHNgfp2Xvm_ST',
    metrics: {
      recommendedSets: { min: 3, max: 4 },
      recommendedReps: { min: 10, max: 15 },
      restTime: { min: 60, max: 90 }
    },
    tags: ['isolation', 'definition', 'cables']
  },
  {
    id: 'ex012',
    name: 'Incline Dumbbell Press',
    muscleGroup: 'chest',
    secondaryMuscles: ['shoulders', 'triceps'],
    difficulty: 'intermediate',
    equipment: ['dumbbells', 'incline bench'],
    description: 'The incline dumbbell press targets the upper portion of the chest muscles, with secondary emphasis on the shoulders and triceps. Using dumbbells allows for a greater range of motion and helps correct strength imbalances between sides.',
    instructions: [
      'Set an adjustable bench to an incline of about 30-45 degrees.',
      'Sit on the bench with a dumbbell in each hand resting on your thighs.',
      'Lift the dumbbells to shoulder level, then press them up until your arms are fully extended above your chest.',
      'Lower the dumbbells slowly until they are level with your chest.',
      'Pause briefly at the bottom, then press the weights back up to the starting position.',
      'Repeat for the desired number of repetitions.'
    ],
    tips: [
      'Keep your feet flat on the floor and your back against the bench.',
      'Lower the weights in a controlled manner to maximize muscle engagement.',
      'Avoid arching your back during the exercise.',
      'Focus on squeezing your chest muscles at the top of the movement.'
    ],
    commonMistakes: [
      'Setting the bench at too steep an angle, which shifts emphasis to the shoulders.',
      'Bouncing the weights off the chest.',
      'Failing to maintain proper form as fatigue sets in.',
      'Using momentum rather than muscle control to move the weights.'
    ],
    images: {
      thumbnail: 'https://via.placeholder.com/100x100?text=Incline+DB+Press',
      demonstration: [
        'https://via.placeholder.com/300x300?text=Incline+DB+Press+1',
        'https://via.placeholder.com/300x300?text=Incline+DB+Press+2',
        'https://via.placeholder.com/300x300?text=Incline+DB+Press+3'
      ]
    },
    video: 'https://v.ftcdn.net/04/22/63/54/700_F_422635437_cSJYnFgwE9ZJGJXHNgfp2Xvm_ST.mp4',
    metrics: {
      recommendedSets: { min: 3, max: 4 },
      recommendedReps: { min: 8, max: 12 },
      restTime: { min: 60, max: 120 }
    },
    tags: ['compound', 'upper chest', 'strength']
  },
  {
    id: 'ex013',
    name: 'Bent Over Row',
    muscleGroup: 'back',
    secondaryMuscles: ['biceps', 'shoulders', 'core'],
    difficulty: 'intermediate',
    equipment: ['barbell'],
    description: 'The bent over row is a compound exercise that targets the muscles of the middle and upper back, particularly the latissimus dorsi and rhomboids. It also engages the biceps, rear deltoids, and core muscles for stabilization.',
    instructions: [
      'Stand with feet shoulder-width apart, holding a barbell with an overhand grip.',
      'Bend at the hips and knees, lowering your torso until it\'s almost parallel to the floor.',
      'Keep your back straight and core engaged throughout the movement.',
      'Pull the barbell toward your lower ribcage, keeping your elbows close to your body.',
      'Squeeze your shoulder blades together at the top of the movement.',
      'Lower the barbell back to the starting position in a controlled manner.',
      'Repeat for the desired number of repetitions.'
    ],
    tips: [
      'Maintain a neutral spine throughout the exercise to protect your lower back.',
      'Keep your chest up and shoulders back to maximize back engagement.',
      'Focus on pulling with your back muscles, not your arms.',
      'Avoid using momentum to swing the weight up.'
    ],
    commonMistakes: [
      'Rounding the back during the exercise.',
      'Lifting the torso to help raise the weight.',
      'Not pulling the bar high enough to fully engage the back muscles.',
      'Using too much weight and compromising form.'
    ],
    images: {
      thumbnail: 'https://via.placeholder.com/100x100?text=Bent+Over+Row',
      demonstration: [
        'https://via.placeholder.com/300x300?text=Bent+Over+Row+1',
        'https://via.placeholder.com/300x300?text=Bent+Over+Row+2',
        'https://via.placeholder.com/300x300?text=Bent+Over+Row+3'
      ]
    },
    video: 'https://v.ftcdn.net/04/22/63/54/700_F_422635437_cSJYnFgwE9ZJGJXHNgfp2Xvm_ST.mp4',
    metrics: {
      recommendedSets: { min: 3, max: 5 },
      recommendedReps: { min: 8, max: 12 },
      restTime: { min: 60, max: 120 }
    },
    tags: ['compound', 'strength', 'back thickness']
  },
  {
    id: 'ex014',
    name: 'Seated Cable Row',
    muscleGroup: 'back',
    secondaryMuscles: ['biceps', 'shoulders'],
    difficulty: 'beginner',
    equipment: ['cable machine', 'row handle'],
    description: 'The seated cable row is a pulling exercise that targets the middle back muscles, including the latissimus dorsi and rhomboids. It\'s an excellent exercise for developing back thickness and improving posture.',
    instructions: [
      'Sit at a cable row station with feet secured on the platform and knees slightly bent.',
      'Grasp the handle with both hands and sit upright with your arms extended.',
      'Pull the handle toward your lower abdomen while keeping your back straight.',
      'Squeeze your shoulder blades together at the end of the movement.',
      'Slowly extend your arms back to the starting position.',
      'Repeat for the desired number of repetitions.'
    ],
    tips: [
      'Keep your back straight and chest up throughout the movement.',
      'Pull with your back muscles, not your arms.',
      'Avoid rocking back and forth to move the weight.',
      'Maintain a slight arch in your lower back to protect your spine.'
    ],
    commonMistakes: [
      'Using momentum by leaning too far back and then forward.',
      'Rounding the shoulders and upper back.',
      'Pulling the handle too high or too low.',
      'Moving too quickly through the exercise.'
    ],
    images: {
      thumbnail: 'https://via.placeholder.com/100x100?text=Seated+Cable+Row',
      demonstration: [
        'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNnRtZXJtZnJtZXJtZnJtZXJtZnJtZXJtZnJtZXJtZnJtZXJtZnJtZXJtZg/3oKIPqsXxDRqYbcVz2/giphy.gif',
        'https://via.placeholder.com/300x300?text=Seated+Cable+Row+2',
        'https://via.placeholder.com/300x300?text=Seated+Cable+Row+3'
      ]
    },
    video: 'https://example.com/videos/seated-cable-row.mp4',
    metrics: {
      recommendedSets: { min: 3, max: 4 },
      recommendedReps: { min: 10, max: 15 },
      restTime: { min: 60, max: 90 }
    },
    tags: ['compound', 'back thickness', 'beginner-friendly']
  },
  {
    id: 'ex016',
    name: 'Bulgarian Split Squat',
    muscleGroup: 'legs',
    secondaryMuscles: ['glutes', 'core'],
    difficulty: 'intermediate',
    equipment: ['dumbbells', 'bench'],
    description: 'The Bulgarian split squat is a unilateral leg exercise that targets the quadriceps, hamstrings, and glutes. It also improves balance, coordination, and helps correct strength imbalances between legs.',
    instructions: [
      'Stand about 2-3 feet in front of a bench or platform.',
      'Place the top of one foot on the bench behind you.',
      'Hold a dumbbell in each hand at your sides (optional for added resistance).',
      'Keeping your torso upright, lower your body by bending your front knee.',
      'Continue until your front thigh is parallel to the ground.',
      'Push through the heel of your front foot to return to the starting position.',
      'Complete all reps on one leg before switching to the other.'
    ],
    tips: [
      'Keep your front foot flat on the ground throughout the movement.',
      'Maintain an upright posture with your chest up and shoulders back.',
      'Focus on lowering straight down rather than leaning forward.',
      'Start without weights to master the balance and form before adding resistance.'
    ],
    commonMistakes: [
      'Leaning too far forward during the descent.',
      'Not descending low enough for full muscle engagement.',
      'Allowing the front knee to extend beyond the toes.',
      'Putting too much weight on the back leg.'
    ],
    images: {
      thumbnail: 'https://via.placeholder.com/100x100?text=Bulgarian+Split+Squat',
      demonstration: [
        'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExZnJtZXJtZnJtZXJtZnJtZXJtZnJtZXJtZnJtZXJtZnJtZXJtZnJtZXJt/3oKIPr3XNMZSUlhQfm/giphy.gif',
        'https://via.placeholder.com/300x300?text=Bulgarian+Split+Squat+2',
        'https://via.placeholder.com/300x300?text=Bulgarian+Split+Squat+3'
      ]
    },
    video: 'https://example.com/videos/bulgarian-split-squat.mp4',
    metrics: {
      recommendedSets: { min: 3, max: 4 },
      recommendedReps: { min: 8, max: 12 },
      restTime: { min: 60, max: 90 }
    },
    tags: ['unilateral', 'balance', 'functional']
  },
  {
    id: 'ex017',
    name: 'Military Press',
    muscleGroup: 'shoulders',
    secondaryMuscles: ['triceps', 'upper chest', 'core'],
    difficulty: 'intermediate',
    equipment: ['barbell'],
    description: 'The military press, also known as the overhead press, is a compound exercise that primarily targets the deltoid muscles of the shoulders. It also engages the triceps, upper chest, and core muscles for stabilization.',
    instructions: [
      'Stand with feet shoulder-width apart, holding a barbell at shoulder height with palms facing forward.',
      'Keep your core tight and back straight throughout the movement.',
      'Press the barbell overhead until your arms are fully extended.',
      'Pause briefly at the top, then lower the bar back to shoulder level in a controlled manner.',
      'Repeat for the desired number of repetitions.'
    ],
    tips: [
      'Keep your core engaged to protect your lower back.',
      'Avoid leaning back excessively during the press.',
      'Press the bar in a slight arc around your face, not straight up.',
      'Squeeze your glutes to help maintain proper posture.'
    ],
    commonMistakes: [
      'Arching the lower back excessively.',
      'Using momentum to push the weight overhead.',
      'Flaring the elbows out too wide.',
      'Not fully extending the arms at the top of the movement.'
    ],
    images: {
      thumbnail: 'https://via.placeholder.com/100x100?text=Military+Press',
      demonstration: [
        'https://via.placeholder.com/300x300?text=Military+Press+1',
        'https://via.placeholder.com/300x300?text=Military+Press+2',
        'https://via.placeholder.com/300x300?text=Military+Press+3'
      ]
    },
    video: 'https://example.com/videos/military-press.mp4',
    metrics: {
      recommendedSets: { min: 3, max: 5 },
      recommendedReps: { min: 6, max: 12 },
      restTime: { min: 90, max: 120 }
    },
    tags: ['compound', 'strength', 'overhead pressing']
  },
  {
    id: 'ex018',
    name: 'Face Pull',
    muscleGroup: 'shoulders',
    secondaryMuscles: ['upper back', 'rotator cuff'],
    difficulty: 'beginner',
    equipment: ['cable machine', 'rope attachment'],
    description: 'The face pull is an excellent exercise for targeting the rear deltoids and external rotators of the shoulder. It helps improve posture and shoulder health by strengthening muscles that are often neglected in typical training programs.',
    instructions: [
      'Set a cable pulley to slightly above head height and attach a rope handle.',
      'Grasp the rope with both hands, palms facing each other.',
      'Step back to create tension in the cable, with arms extended in front of you.',
      'Pull the rope toward your face, separating your hands as you pull.',
      'Focus on pulling with your rear shoulders, bringing your hands alongside your ears.',
      'Squeeze your shoulder blades together at the end of the movement.',
      'Slowly return to the starting position and repeat.'
    ],
    tips: [
      'Keep your elbows high during the pull to target the rear deltoids effectively.',
      'Focus on external rotation of the shoulders at the end of the movement.',
      'Use a lighter weight to maintain proper form and muscle engagement.',
      'Maintain an upright posture throughout the exercise.'
    ],
    commonMistakes: [
      'Using too much weight, leading to poor form.',
      'Pulling with the arms instead of the shoulders.',
      'Not fully retracting the shoulder blades.',
      'Allowing the elbows to drop during the pull.'
    ],
    images: {
      thumbnail: 'https://via.placeholder.com/100x100?text=Face+Pull',
      demonstration: [
        'https://via.placeholder.com/300x300?text=Face+Pull+1',
        'https://via.placeholder.com/300x300?text=Face+Pull+2',
        'https://via.placeholder.com/300x300?text=Face+Pull+3'
      ]
    },
    video: 'https://example.com/videos/face-pull.mp4',
    metrics: {
      recommendedSets: { min: 3, max: 4 },
      recommendedReps: { min: 12, max: 20 },
      restTime: { min: 45, max: 90 }
    },
    tags: ['prehab', 'posture', 'shoulder health']
  },
  {
    id: 'ex019',
    name: 'Tricep Dips',
    muscleGroup: 'arms',
    secondaryMuscles: ['chest', 'shoulders'],
    difficulty: 'intermediate',
    equipment: ['dip bars', 'bench'],
    description: 'Tricep dips are an effective compound exercise that primarily targets the triceps, with secondary emphasis on the chest and shoulders. They can be performed on parallel bars, a dip station, or even a sturdy bench for a modified version.',
    instructions: [
      'Position yourself on parallel dip bars with arms fully extended and shoulders down.',
      'Lean slightly forward to emphasize triceps engagement (more upright will target chest more).',
      'Bend your elbows to lower your body until your upper arms are about parallel to the ground.',
      'Keep your elbows relatively close to your body throughout the movement.',
      'Push yourself back up to the starting position by extending your elbows.',
      'Repeat for the desired number of repetitions.'
    ],
    tips: [
      'Control the descent to prevent shoulder strain.',
      'Keep your shoulders down and away from your ears throughout the movement.',
      'For beginners, use an assisted dip machine or bent knee bench dips.',
      'Add weight using a dip belt or weighted vest for increased difficulty.'
    ],
    commonMistakes: [
      'Descending too low, which can strain the shoulders.',
      'Using momentum by swinging the legs.',
      'Shrugging the shoulders up toward the ears.',
      'Not maintaining proper posture throughout the movement.'
    ],
    images: {
      thumbnail: 'https://via.placeholder.com/100x100?text=Tricep+Dips',
      demonstration: [
        'https://via.placeholder.com/300x300?text=Tricep+Dips+1',
        'https://via.placeholder.com/300x300?text=Tricep+Dips+2',
        'https://via.placeholder.com/300x300?text=Tricep+Dips+3'
      ]
    },
    video: 'https://example.com/videos/tricep-dips.mp4',
    metrics: {
      recommendedSets: { min: 3, max: 4 },
      recommendedReps: { min: 8, max: 15 },
      restTime: { min: 60, max: 120 }
    },
    tags: ['compound', 'bodyweight', 'triceps']
  },
  {
    id: 'ex021',
    name: 'Russian Twist',
    muscleGroup: 'core',
    secondaryMuscles: ['obliques', 'hip flexors'],
    difficulty: 'beginner',
    equipment: ['medicine ball', 'weight plate'],
    description: 'The Russian twist is an effective exercise for targeting the obliques and deep core muscles. It involves a twisting motion that helps develop rotational strength and stability in the midsection.',
    instructions: [
      'Sit on the floor with knees bent and feet either flat on the floor or elevated slightly.',
      'Lean back slightly to create a 45-degree angle with your torso and the floor.',
      'Hold a medicine ball, weight plate, or clasp your hands together in front of your chest.',
      'Keeping your back straight, rotate your torso to the right, bringing the weight or hands beside your right hip.',
      'Rotate back through center and continue to the left side.',
      'Each rotation to the left and right counts as one repetition.',
      'Continue alternating sides for the desired number of repetitions.'
    ],
    tips: [
      'Keep your chest up and back straight throughout the movement.',
      'Breathe normally during the exercise, exhaling as you twist.',
      'For increased difficulty, lift your feet off the ground.',
      'Focus on rotating from your core, not just moving your arms.'
    ],
    commonMistakes: [
      'Rounding the lower back during the exercise.',
      'Moving only the arms instead of rotating the entire torso.',
      'Performing the movement too quickly with poor control.',
      'Leaning too far back, which can strain the lower back.'
    ],
    images: {
      thumbnail: 'https://via.placeholder.com/100x100?text=Russian+Twist',
      demonstration: [
        'https://via.placeholder.com/300x300?text=Russian+Twist+1',
        'https://via.placeholder.com/300x300?text=Russian+Twist+2',
        'https://via.placeholder.com/300x300?text=Russian+Twist+3'
      ]
    },
    video: 'https://example.com/videos/russian-twist.mp4',
    metrics: {
      recommendedSets: { min: 2, max: 4 },
      recommendedReps: { min: 10, max: 20 },
      restTime: { min: 30, max: 60 }
    },
    tags: ['core stability', 'rotational', 'obliques']
  },
  {
    id: 'ex022',
    name: 'Hanging Leg Raise',
    muscleGroup: 'core',
    secondaryMuscles: ['hip flexors', 'lower back'],
    difficulty: 'intermediate',
    equipment: ['pull-up bar'],
    description: 'The hanging leg raise is a challenging core exercise that primarily targets the lower abdominals and hip flexors. It requires significant core strength and control while hanging from a bar.',
    instructions: [
      'Hang from a pull-up bar with arms fully extended and hands shoulder-width apart.',
      'Keep your shoulders engaged (not fully relaxed) to protect the joint.',
      'Starting with legs straight down, engage your core and lift your legs upward.',
      'Raise your legs until they are parallel to the ground (or higher if possible).',
      'Lower your legs back down slowly and with control.',
      'Repeat for the desired number of repetitions.'
    ],
    tips: [
      'Avoid swinging or using momentum to lift your legs.',
      'Focus on using your abdominal muscles to initiate and control the movement.',
      'For beginners, try bent knee raises first to build strength.',
      'Exhale as you lift your legs and inhale as you lower them.'
    ],
    commonMistakes: [
      'Using momentum or swinging to lift the legs.',
      'Not controlling the descent, which reduces muscle engagement.',
      'Holding your breath during the exercise.',
      'Allowing the shoulders to fully relax in the hanging position.'
    ],
    images: {
      thumbnail: 'https://via.placeholder.com/100x100?text=Hanging+Leg+Raise',
      demonstration: [
        'https://via.placeholder.com/300x300?text=Hanging+Leg+Raise+1',
        'https://via.placeholder.com/300x300?text=Hanging+Leg+Raise+2',
        'https://via.placeholder.com/300x300?text=Hanging+Leg+Raise+3'
      ]
    },
    video: 'https://example.com/videos/hanging-leg-raise.mp4',
    metrics: {
      recommendedSets: { min: 3, max: 4 },
      recommendedReps: { min: 8, max: 15 },
      restTime: { min: 60, max: 90 }
    },
    tags: ['advanced core', 'lower abs', 'hanging']
  },
  {
    id: 'ex023',
    name: 'Deadlift',
    muscleGroup: 'back',
    secondaryMuscles: ['legs', 'glutes', 'core'],
    difficulty: 'advanced',
    equipment: ['barbell'],
    description: 'The deadlift is one of the most effective compound exercises for developing overall strength and muscle mass. It primarily targets the back, hamstrings, and glutes while engaging nearly every major muscle group in the body.',
    instructions: [
      'Stand with feet hip-width apart, with the barbell positioned over the middle of your feet.',
      'Bend at the hips and knees to lower your body, gripping the bar with hands just outside your legs.',
      'Keep your chest up, back flat, and shoulders down and back.',
      'Drive through your heels to stand up, keeping the bar close to your body.',
      'Extend your hips and knees fully at the top, shoulders back.',
      'Return the weight to the floor by hinging at the hips and bending the knees.',
      'Repeat for the desired number of repetitions.'
    ],
    tips: [
      'Keep the bar close to your body throughout the entire movement.',
      'Maintain a neutral spine position from start to finish.',
      'Think about pushing the floor away rather than lifting the weight.',
      'Engage your lats by imagining "putting your shoulder blades in your back pockets."'
    ],
    commonMistakes: [
      'Rounding the lower back during the lift.',
      'Starting with the hips too high or too low.',
      'Letting the bar drift away from the body.',
      'Hyperextending the back at the top of the movement.'
    ],
    images: {
      thumbnail: 'https://via.placeholder.com/100x100?text=Deadlift',
      demonstration: [
        'https://via.placeholder.com/300x300?text=Deadlift+1',
        'https://via.placeholder.com/300x300?text=Deadlift+2',
        'https://via.placeholder.com/300x300?text=Deadlift+3'
      ]
    },
    video: 'https://example.com/videos/deadlift.mp4',
    metrics: {
      recommendedSets: { min: 3, max: 5 },
      recommendedReps: { min: 3, max: 8 },
      restTime: { min: 180, max: 300 }
    },
    tags: ['compound', 'strength', 'powerlifting', 'full-body']
  },
  {
    id: 'ex024',
    name: 'Skull Crusher',
    muscleGroup: 'arms',
    secondaryMuscles: ['shoulders'],
    difficulty: 'intermediate',
    equipment: ['barbell', 'bench'],
    description: 'The skull crusher, also known as the lying triceps extension, is an isolation exercise that effectively targets all three heads of the triceps muscle. The name comes from the movement of lowering the weight toward your forehead or "skull."',
    instructions: [
      'Lie on a flat bench holding a barbell or EZ bar with a shoulder-width grip.',
      'Extend your arms straight up over your chest, perpendicular to the floor.',
      'Keeping your upper arms stationary and elbows pointed toward the ceiling, slowly bend your elbows to lower the weight toward your forehead.',
      'Stop just before the weight touches your forehead.',
      'Extend your arms back to the starting position by contracting your triceps.',
      'Repeat for the desired number of repetitions.'
    ],
    tips: [
      'Keep your elbows pointed up and as stable as possible throughout the movement.',
      'Lower the weight slowly and with control to maximize triceps engagement.',
      'Use a spotter when working with heavier weights.',
      'For variety, try using dumbbells or an EZ curl bar to reduce wrist strain.'
    ],
    commonMistakes: [
      'Allowing the elbows to flare out or move forward/backward during the exercise.',
      'Using momentum to lift the weight back up.',
      'Lowering the weight too far, which can strain the elbow joints.',
      'Letting the upper arms drift back over the head instead of staying vertical.'
    ],
    images: {
      thumbnail: 'https://via.placeholder.com/100x100?text=Skull+Crusher',
      demonstration: [
        'https://via.placeholder.com/300x300?text=Skull+Crusher+1',
        'https://via.placeholder.com/300x300?text=Skull+Crusher+2',
        'https://via.placeholder.com/300x300?text=Skull+Crusher+3'
      ]
    },
    video: 'https://example.com/videos/skull-crusher.mp4',
    metrics: {
      recommendedSets: { min: 3, max: 4 },
      recommendedReps: { min: 8, max: 15 },
      restTime: { min: 60, max: 90 }
    },
    tags: ['isolation', 'triceps', 'arm definition']
  },
  {
    id: 'ex025',
    name: 'Calf Raise',
    muscleGroup: 'legs',
    secondaryMuscles: [],
    difficulty: 'beginner',
    equipment: ['machine', 'step', 'dumbbells'],
    description: 'The calf raise is an isolation exercise that targets the gastrocnemius and soleus muscles of the lower leg. It can be performed on a machine, with free weights, or using just body weight.',
    instructions: [
      'Stand on a calf raise machine or on the edge of a step with the balls of your feet on the edge.',
      'Allow your heels to drop below the level of the step, feeling a stretch in your calves.',
      'Push through the balls of your feet to raise your heels as high as possible.',
      'Squeeze your calf muscles at the top of the movement.',
      'Lower your heels back down in a controlled manner.',
      'Repeat for the desired number of repetitions.'
    ],
    tips: [
      'Focus on a full range of motion, from a deep stretch to a complete contraction.',
      'Perform the exercise slowly to maximize muscle engagement.',
      'Try different foot positions to target different parts of the calf muscles.',
      'For added resistance, hold dumbbells or use a calf raise machine.'
    ],
    commonMistakes: [
      'Using momentum instead of controlled movements.',
      'Not lowering the heels enough to get a full stretch.',
      'Not raising up high enough for complete contraction.',
      'Rushing through repetitions with poor form.'
    ],
    images: {
      thumbnail: 'https://via.placeholder.com/100x100?text=Calf+Raise',
      demonstration: [
        'https://via.placeholder.com/300x300?text=Calf+Raise+1',
        'https://via.placeholder.com/300x300?text=Calf+Raise+2',
        'https://via.placeholder.com/300x300?text=Calf+Raise+3'
      ]
    },
    video: 'https://example.com/videos/calf-raise.mp4',
    metrics: {
      recommendedSets: { min: 3, max: 5 },
      recommendedReps: { min: 15, max: 25 },
      restTime: { min: 30, max: 60 }
    },
    tags: ['isolation', 'lower leg', 'calf development']
  },
  {
    id: 'ex001',
    name: 'Barbell Bench Press',
    muscleGroup: 'chest',
    secondaryMuscles: ['shoulders', 'triceps'],
    difficulty: 'intermediate',
    equipment: ['barbell', 'bench'],
    description: 'The barbell bench press is a classic exercise that targets the chest muscles, with secondary emphasis on the shoulders and triceps. It\'s one of the most effective exercises for building upper body strength and muscle mass.',
    instructions: [
      'Lie flat on a bench with your feet firmly on the ground.',
      'Grip the barbell slightly wider than shoulder-width apart.',
      'Unrack the barbell and hold it directly above your chest with arms fully extended.',
      'Lower the barbell slowly to your mid-chest, keeping elbows at approximately a 45-degree angle from your body.',
      'Pause briefly at the bottom, then push the barbell back up to the starting position by extending your arms.',
      'Repeat for the desired number of repetitions.'
    ],
    tips: [
      'Keep your wrists straight and directly above your elbows.',
      'Maintain a slight arch in your lower back, but keep your glutes on the bench.',
      'Control the weight throughout the entire movement.',
      'Breathe out as you push the weight up, and breathe in as you lower it.'
    ],
    commonMistakes: [
      'Bouncing the bar off your chest.',
      'Lifting your feet off the ground or arching your back excessively.',
      'Flaring elbows out too wide, which can strain your shoulders.',
      'Not lowering the bar to chest level (partial reps).'
    ],
    images: {
      thumbnail: 'https://example.com/images/bench-press-thumb.jpg',
      demonstration: [
        'https://example.com/images/bench-press-1.jpg',
        'https://example.com/images/bench-press-2.jpg',
        'https://example.com/images/bench-press-3.jpg'
      ]
    },
    video: 'https://example.com/videos/bench-press.mp4',
    metrics: {
      recommendedSets: { min: 3, max: 5 },
      recommendedReps: { min: 5, max: 12 },
      restTime: { min: 60, max: 180 }
    },
    tags: ['compound', 'strength', 'powerlifting']
  },
  {
    id: 'ex002',
    name: 'Pull-Up',
    muscleGroup: 'back',
    secondaryMuscles: ['biceps', 'shoulders'],
    difficulty: 'intermediate',
    equipment: ['pull-up bar'],
    description: 'The pull-up is a fundamental upper body exercise that primarily targets the latissimus dorsi (lats) and other back muscles, while also engaging the biceps and shoulders. It\'s an excellent compound movement for building back strength and width.',
    instructions: [
      'Hang from a pull-up bar with hands slightly wider than shoulder-width apart, palms facing away from you.',
      'Start from a dead hang with arms fully extended.',
      'Pull your body up by driving your elbows down toward your hips.',
      'Continue pulling until your chin is above the bar.',
      'Lower yourself back to the starting position in a controlled manner.',
      'Repeat for the desired number of repetitions.'
    ],
    tips: [
      'Engage your core throughout the movement to prevent swinging.',
      'Focus on pulling with your back muscles, not just your arms.',
      'Keep your shoulder blades retracted and depressed.',
      'For beginners, use assisted pull-up machines or resistance bands for help.'
    ],
    commonMistakes: [
      'Using momentum by kicking or swinging to get up.',
      'Not completing the full range of motion.',
      'Shrugging the shoulders up toward the ears.',
      'Holding your breath during the exercise.'
    ],
    images: {
      thumbnail: 'https://example.com/images/pull-up-thumb.jpg',
      demonstration: [
        'https://example.com/images/pull-up-1.jpg',
        'https://example.com/images/pull-up-2.jpg',
        'https://example.com/images/pull-up-3.jpg'
      ]
    },
    video: 'https://example.com/videos/pull-up.mp4',
    metrics: {
      recommendedSets: { min: 3, max: 5 },
      recommendedReps: { min: 5, max: 12 },
      restTime: { min: 60, max: 180 }
    },
    tags: ['compound', 'bodyweight', 'strength']
  },
  {
    id: 'ex003',
    name: 'Dumbbell Shoulder Press',
    muscleGroup: 'shoulders',
    secondaryMuscles: ['triceps', 'upper chest'],
    difficulty: 'intermediate',
    equipment: ['dumbbells', 'bench'],
    description: 'The dumbbell shoulder press is an effective exercise for developing the deltoid muscles. Using dumbbells instead of a barbell allows for a greater range of motion and helps correct strength imbalances between sides.',
    instructions: [
      'Sit on a bench with back support, holding a dumbbell in each hand at shoulder height.',
      'Position the dumbbells with palms facing forward or slightly inward.',
      'Press the dumbbells upward until your arms are fully extended overhead.',
      'Pause briefly at the top, then slowly lower the weights back to shoulder level.',
      'Repeat for the desired number of repetitions.'
    ],
    tips: [
      'Keep your core engaged and maintain a neutral spine throughout the movement.',
      'Avoid arching your back as you press the weights overhead.',
      'Lower the weights to just above shoulder level to maintain tension on the shoulders.',
      'For an added challenge, perform the exercise standing to engage more core muscles.'
    ],
    commonMistakes: [
      'Using momentum to lift the weights.',
      'Pressing the weights forward instead of directly overhead.',
      'Arching the lower back excessively.',
      'Letting the elbows flare out too far to the sides.'
    ],
    images: {
      thumbnail: 'https://example.com/images/shoulder-press-thumb.jpg',
      demonstration: [
        'https://example.com/images/shoulder-press-1.jpg',
        'https://example.com/images/shoulder-press-2.jpg',
        'https://example.com/images/shoulder-press-3.jpg'
      ]
    },
    video: 'https://example.com/videos/shoulder-press.mp4',
    metrics: {
      recommendedSets: { min: 3, max: 4 },
      recommendedReps: { min: 8, max: 12 },
      restTime: { min: 60, max: 120 }
    },
    tags: ['compound', 'strength', 'isolation']
  },
  {
    id: 'ex004',
    name: 'Barbell Squat',
    muscleGroup: 'legs',
    secondaryMuscles: ['core', 'lower back'],
    difficulty: 'intermediate',
    equipment: ['barbell', 'squat rack'],
    description: 'The barbell squat is often called the king of all exercises because it engages multiple large muscle groups and promotes overall strength and muscle development. It primarily targets the quadriceps, hamstrings, and glutes.',
    instructions: [
      'Position yourself under a barbell in a squat rack, with the bar resting across your upper back (not on your neck).',
      'Grip the bar wider than shoulder-width apart and unrack it by straightening your legs.',
      'Step back from the rack, feet shoulder-width apart or slightly wider, toes pointed slightly outward.',
      'Keeping your chest up and core tight, bend at the knees and hips to lower your body.',
      'Continue descending until your thighs are at least parallel to the floor.',
      'Push through your heels to return to the starting position.',
      'Repeat for the desired number of repetitions.'
    ],
    tips: [
      'Keep your weight on your heels and mid-foot, not on your toes.',
      'Maintain a neutral spine throughout the movement.',
      'Drive your knees outward in the same direction as your toes.',
      'Breathe in as you descend and exhale as you rise.'
    ],
    commonMistakes: [
      'Allowing knees to cave inward during the descent or ascent.',
      'Rounding the lower back, especially at the bottom of the movement.',
      'Not reaching proper depth (at least parallel).',
      'Rising with the hips first, turning the squat into a good morning exercise.'
    ],
    images: {
      thumbnail: 'https://example.com/images/squat-thumb.jpg',
      demonstration: [
        'https://example.com/images/squat-1.jpg',
        'https://example.com/images/squat-2.jpg',
        'https://example.com/images/squat-3.jpg'
      ]
    },
    video: 'https://example.com/videos/squat.mp4',
    metrics: {
      recommendedSets: { min: 3, max: 5 },
      recommendedReps: { min: 5, max: 10 },
      restTime: { min: 120, max: 240 }
    },
    tags: ['compound', 'strength', 'powerlifting', 'lower-body']
  },
  {
    id: 'ex005',
    name: 'Plank',
    muscleGroup: 'core',
    secondaryMuscles: ['shoulders', 'back'],
    difficulty: 'beginner',
    equipment: [],
    description: 'The plank is a simple yet effective isometric exercise that strengthens the core, including the abdominals, back, and shoulders. It helps improve posture and stability while minimizing stress on the spine compared to dynamic core exercises.',
    instructions: [
      'Start in a push-up position, then bend your elbows and rest your weight on your forearms.',
      'Your elbows should be directly beneath your shoulders, and your body should form a straight line from head to heels.',
      'Engage your core by drawing your navel toward your spine.',
      'Keep your neck in a neutral position, looking at the floor.',
      'Hold this position for the desired amount of time, breathing normally throughout.'
    ],
    tips: [
      'Don\'t let your hips sag down or pike up; maintain a straight body line.',
      'Squeeze your glutes and quads to help maintain proper form.',
      'Focus on quality over quantity—a proper 30-second plank is better than a poor 2-minute plank.',
      'To increase difficulty, try lifting one limb at a time while maintaining form.'
    ],
    commonMistakes: [
      'Allowing the lower back to sag or the hips to rise too high.',
      'Holding your breath instead of breathing normally.',
      'Shrugging your shoulders up toward your ears.',
      'Looking up or down instead of keeping your neck neutral.'
    ],
    images: {
      thumbnail: 'https://via.placeholder.com/100x100?text=Plank',
      demonstration: [
        'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExZnJtZXJtZnJtZXJtZnJtZXJtZnJtZXJtZnJtZXJtZnJtZXJtZnJtZXJt/3oKIPvcdnW1xs9m5eo/giphy.gif',
        'https://via.placeholder.com/300x300?text=Plank+2',
        'https://via.placeholder.com/300x300?text=Plank+3'
      ]
    },
    video: 'https://example.com/videos/plank.mp4',
    metrics: {
      recommendedSets: { min: 2, max: 4 },
      recommendedReps: { min: 30, max: 60 }, // seconds
      restTime: { min: 30, max: 60 }
    },
    tags: ['bodyweight', 'isometric', 'core-stability']
  },
  {
    id: 'ex006',
    name: 'Bicep Curl',
    muscleGroup: 'arms',
    secondaryMuscles: ['forearms'],
    difficulty: 'beginner',
    equipment: ['dumbbells'],
    description: 'The bicep curl is an isolation exercise that targets the biceps brachii muscle. It\'s one of the most popular exercises for developing arm strength and definition.',
    instructions: [
      'Stand with feet shoulder-width apart, holding a dumbbell in each hand with arms fully extended and palms facing forward.',
      'Keeping your upper arms stationary and elbows close to your sides, curl the weights up toward your shoulders.',
      'Contract your biceps at the top of the movement.',
      'Slowly lower the weights back to the starting position.',
      'Repeat for the desired number of repetitions.'
    ],
    tips: [
      'Keep your back straight and avoid swinging your body to lift the weights.',
      'Focus on a controlled movement throughout the entire range of motion.',
      'For maximum bicep engagement, fully supinate your wrists (turn palms up) during the curl.',
      'Vary your grip width occasionally to target different parts of the biceps.'
    ],
    commonMistakes: [
      'Using momentum by swinging the body or arms to lift the weight.',
      'Moving the elbows forward or away from the body during the curl.',
      'Not completing the full range of motion.',
      'Lifting too heavy and compromising form.'
    ],
    images: {
      thumbnail: 'https://example.com/images/bicep-curl-thumb.jpg',
      demonstration: [
        'https://example.com/images/bicep-curl-1.jpg',
        'https://example.com/images/bicep-curl-2.jpg',
        'https://example.com/images/bicep-curl-3.jpg'
      ]
    },
    video: 'https://example.com/videos/bicep-curl.mp4',
    metrics: {
      recommendedSets: { min: 3, max: 4 },
      recommendedReps: { min: 10, max: 15 },
      restTime: { min: 45, max: 90 }
    },
    tags: ['isolation', 'arms', 'hypertrophy']
  },
  {
    id: 'ex007',
    name: 'Push-Up',
    muscleGroup: 'chest',
    secondaryMuscles: ['shoulders', 'triceps', 'core'],
    difficulty: 'beginner',
    equipment: [],
    description: 'The push-up is a classic bodyweight exercise that primarily targets the chest, while also engaging the shoulders, triceps, and core. It\'s an excellent compound movement for building upper body strength and can be modified for different fitness levels.',
    instructions: [
      'Start in a high plank position with hands slightly wider than shoulder-width apart, fingers pointing forward.',
      'Your body should form a straight line from head to heels.',
      'Keeping your core tight and elbows close to your body, lower yourself until your chest nearly touches the floor.',
      'Pause briefly, then push yourself back up to the starting position by extending your arms.',
      'Repeat for the desired number of repetitions.'
    ],
    tips: [
      'Keep your core engaged throughout the movement to maintain a straight body line.',
      'Don\'t let your hips sag or pike up during the exercise.',
      'For beginners, start with modified push-ups from the knees or against a wall.',
      'To target different parts of the chest, vary your hand position or elevate your feet.'
    ],
    commonMistakes: [
      'Allowing the hips to sag or pike up.',
      'Not lowering far enough or going too deep for your shoulder mobility.',
      'Flaring the elbows out too wide, which can strain the shoulders.',
      'Holding your breath during the exercise.'
    ],
    images: {
      thumbnail: 'https://via.placeholder.com/100x100?text=Push-Up',
      demonstration: [
        'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExZnJtZXJtZnJtZXJtZnJtZXJtZnJtZXJtZnJtZXJtZnJtZXJtZnJtZXJt/7YCC78FBXe3mw/giphy.gif',
        'https://via.placeholder.com/300x300?text=Push-Up+2',
        'https://via.placeholder.com/300x300?text=Push-Up+3'
      ]
    },
    video: 'https://example.com/videos/push-up.mp4',
    metrics: {
      recommendedSets: { min: 3, max: 5 },
      recommendedReps: { min: 8, max: 20 },
      restTime: { min: 45, max: 90 }
    },
    tags: ['compound', 'bodyweight', 'beginner-friendly']
  },
  {
    id: 'ex008',
    name: 'Romanian Deadlift',
    muscleGroup: 'legs',
    secondaryMuscles: ['lower back', 'glutes'],
    difficulty: 'intermediate',
    equipment: ['barbell'],
    description: 'The Romanian deadlift (RDL) is a hip-hinge movement that primarily targets the hamstrings and glutes, while also engaging the lower back. It\'s excellent for developing posterior chain strength and improving hip mobility.',
    instructions: [
      'Stand with feet hip-width apart, holding a barbell in front of your thighs with an overhand grip.',
      'Keep your knees slightly bent throughout the movement (not locked, but not bending further).',
      'Hinge at the hips by pushing your buttocks backward, lowering the barbell along your legs.',
      'Maintain a flat back and keep the bar close to your legs throughout the movement.',
      'Lower until you feel a stretch in your hamstrings, typically when the bar is just below the knees.',
      'Drive your hips forward to return to the starting position, squeezing your glutes at the top.',
      'Repeat for the desired number of repetitions.'
    ],
    tips: [
      'Focus on the hip hinge movement—push your hips back rather than squatting down.',
      'Keep your spine neutral throughout the entire exercise.',
      'Maintain tension in your hamstrings and core during the movement.',
      'Start with lighter weights to master the form before progressing.'
    ],
    commonMistakes: [
      'Rounding the lower back, which can lead to injury.',
      'Bending the knees too much, turning it into a squat.',
      'Not hinging at the hips properly.',
      'Allowing the barbell to drift away from the legs.'
    ],
    images: {
      thumbnail: 'https://example.com/images/rdl-thumb.jpg',
      demonstration: [
        'https://example.com/images/rdl-1.jpg',
        'https://example.com/images/rdl-2.jpg',
        'https://example.com/images/rdl-3.jpg'
      ]
    },
    video: 'https://example.com/videos/romanian-deadlift.mp4',
    metrics: {
      recommendedSets: { min: 3, max: 4 },
      recommendedReps: { min: 8, max: 12 },
      restTime: { min: 60, max: 120 }
    },
    tags: ['compound', 'strength', 'posterior-chain']
  },
  {
    id: 'ex009',
    name: 'Lat Pulldown',
    muscleGroup: 'back',
    secondaryMuscles: ['biceps', 'shoulders'],
    difficulty: 'beginner',
    equipment: ['cable machine', 'lat pulldown bar'],
    description: 'The lat pulldown is a machine-based exercise that targets the latissimus dorsi (lats) and other back muscles. It\'s an excellent alternative to pull-ups for beginners or for those looking to build back strength and width.',
    instructions: [
      'Sit at a lat pulldown machine with your thighs secured under the pads.',
      'Grasp the bar with a grip slightly wider than shoulder-width, palms facing away from you.',
      'Sit up tall with good posture, chest up and shoulders back.',
      'Pull the bar down toward your upper chest, driving your elbows down and back.',
      'Squeeze your shoulder blades together at the bottom of the movement.',
      'Slowly return the bar to the starting position, fully extending your arms without letting the weight stack touch down.',
      'Repeat for the desired number of repetitions.'
    ],
    tips: [
      'Focus on pulling with your back muscles, not just your arms.',
      'Keep your chest up and maintain a slight arch in your lower back.',
      'Avoid leaning back excessively to pull the weight down.',
      'For variation, try different grip widths or use different attachments.'
    ],
    commonMistakes: [
      'Using momentum by rocking back and forth.',
      'Pulling the bar behind the neck, which can strain the shoulders.',
      'Not achieving a full range of motion.',
      'Relying too much on arm strength instead of engaging the back.'
    ],
    images: {
      thumbnail: 'https://example.com/images/lat-pulldown-thumb.jpg',
      demonstration: [
        'https://example.com/images/lat-pulldown-1.jpg',
        'https://example.com/images/lat-pulldown-2.jpg',
        'https://example.com/images/lat-pulldown-3.jpg'
      ]
    },
    video: 'https://example.com/videos/lat-pulldown.mp4',
    metrics: {
      recommendedSets: { min: 3, max: 4 },
      recommendedReps: { min: 8, max: 15 },
      restTime: { min: 60, max: 120 }
    },
    tags: ['machine', 'back-width', 'beginner-friendly']
  },
  {
    id: 'ex010',
    name: 'Dumbbell Lateral Raise',
    muscleGroup: 'shoulders',
    secondaryMuscles: [],
    difficulty: 'beginner',
    equipment: ['dumbbells'],
    description: 'The dumbbell lateral raise is an isolation exercise that specifically targets the lateral (middle) deltoid muscles. It\'s excellent for developing shoulder width and creating that coveted "V-taper" physique.',
    instructions: [
      'Stand with feet shoulder-width apart, holding a dumbbell in each hand at your sides.',
      'Keep a slight bend in your elbows throughout the movement (not completely straight, not too bent).',
      'Raise the dumbbells out to the sides until your arms are parallel to the floor.',
      'Pause briefly at the top, focusing on contracting the lateral deltoids.',
      'Slowly lower the weights back to the starting position.',
      'Repeat for the desired number of repetitions.'
    ],
    tips: [
      'Use a weight that allows you to maintain proper form throughout the set.',
      'Think about leading with your elbows rather than your hands.',
      'Keep your wrists neutral (don\'t tilt the dumbbells).',
      'Maintain an upright posture and avoid swinging the weights up.'
    ],
    commonMistakes: [
      'Using momentum by swinging the body to lift the weights.',
      'Shrugging the shoulders during the movement.',
      'Raising the weights too high (above shoulder level).',
      'Turning the exercise into a front raise by bringing the weights forward.'
    ],
    images: {
      thumbnail: 'https://example.com/images/lateral-raise-thumb.jpg',
      demonstration: [
        'https://example.com/images/lateral-raise-1.jpg',
        'https://example.com/images/lateral-raise-2.jpg',
        'https://example.com/images/lateral-raise-3.jpg'
      ]
    },
    video: 'https://example.com/videos/lateral-raise.mp4',
    metrics: {
      recommendedSets: { min: 3, max: 4 },
      recommendedReps: { min: 10, max: 15 },
      restTime: { min: 45, max: 90 }
    },
    tags: ['isolation', 'shoulders', 'hypertrophy']
  }
];
