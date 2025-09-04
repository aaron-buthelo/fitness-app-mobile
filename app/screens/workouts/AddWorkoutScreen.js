import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import AppHeader from '../../components/common/AppHeader';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import { useTheme } from '../../context/ThemeContext';
import workoutService from '../../services/workoutService';

// Exercise database organized by workout type and category
const exercisesByType = {
  'strength': {
    'upper': ['Bench Press', 'Shoulder Press', 'Pull-ups', 'Bicep Curls', 'Tricep Extensions', 'Lat Pulldowns', 'Chest Flys'],
    'lower': ['Squats', 'Deadlifts', 'Leg Press', 'Lunges', 'Calf Raises', 'Leg Extensions', 'Hamstring Curls'],
    'full': ['Deadlifts', 'Squats', 'Bench Press', 'Pull-ups', 'Shoulder Press', 'Lunges', 'Rows'],
    'push': ['Bench Press', 'Shoulder Press', 'Chest Flys', 'Tricep Extensions', 'Push-ups', 'Dips'],
    'pull': ['Pull-ups', 'Rows', 'Lat Pulldowns', 'Bicep Curls', 'Face Pulls', 'Shrugs'],
    'leg': ['Squats', 'Deadlifts', 'Leg Press', 'Lunges', 'Calf Raises', 'Hip Thrusts']
  },
  'cardio': {
    'general': ['Running', 'Cycling', 'Rowing', 'Stair Climber', 'Elliptical', 'Jump Rope'],
    'hiit': ['Sprints', 'Burpees', 'Mountain Climbers', 'Jump Rope', 'High Knees']
  },
  'flexibility': {
    'general': ['Hamstring Stretch', 'Quad Stretch', 'Child\'s Pose', 'Downward Dog', 'Cobra Stretch', 'Butterfly Stretch'],
    'yoga': ['Downward Dog', 'Warrior Pose', 'Tree Pose', 'Child\'s Pose', 'Cobra Pose', 'Bridge Pose']
  },
  'hiit': {
    'general': ['Burpees', 'Mountain Climbers', 'Jump Squats', 'High Knees', 'Jumping Jacks', 'Plank Jacks']
  },
  'other': {
    'general': ['Push-ups', 'Sit-ups', 'Planks', 'Jumping Jacks', 'Burpees', 'Mountain Climbers']
  }
};

// Exercise metrics by workout type
const exerciseMetricsByType = {
  'strength': [
    { id: 'sets', label: 'Sets', type: 'number', default: '3', primary: true },
    { id: 'reps', label: 'Reps', type: 'number', default: '10', primary: true },
    { id: 'weight', label: 'Weight (kg)', type: 'number', default: '', primary: true },
    { id: 'rpe', label: 'RPE (1-10)', type: 'number', default: '7', primary: false },
    { id: 'restTime', label: 'Rest (sec)', type: 'number', default: '60', primary: false }
  ],
  'cardio': [
    { id: 'duration', label: 'Duration (min)', type: 'number', default: '20', primary: true },
    { id: 'distance', label: 'Distance (km)', type: 'number', default: '', primary: true },
    { id: 'intensity', label: 'Intensity (1-10)', type: 'number', default: '7', primary: false },
    { id: 'heartRate', label: 'Avg HR (bpm)', type: 'number', default: '', primary: false }
  ],
  'flexibility': [
    { id: 'duration', label: 'Hold (sec)', type: 'number', default: '30', primary: true },
    { id: 'sets', label: 'Sets', type: 'number', default: '3', primary: true },
    { id: 'depth', label: 'Depth (1-10)', type: 'number', default: '5', primary: false }
  ],
  'hiit': [
    { id: 'workTime', label: 'Work (sec)', type: 'number', default: '30', primary: true },
    { id: 'restTime', label: 'Rest (sec)', type: 'number', default: '15', primary: true },
    { id: 'rounds', label: 'Rounds', type: 'number', default: '5', primary: true },
    { id: 'intensity', label: 'Intensity (1-10)', type: 'number', default: '8', primary: false }
  ],
  'other': [
    { id: 'sets', label: 'Sets', type: 'number', default: '3', primary: true },
    { id: 'reps', label: 'Reps', type: 'number', default: '10', primary: true },
    { id: 'notes', label: 'Notes', type: 'text', default: '', primary: false }
  ]
};

const AddWorkoutScreen = ({ route, navigation }) => {
  const { colors } = useTheme();
  
  // Check if we're editing an existing workout
  const { workout: existingWorkout, recommendation } = route.params || {};
  const isEditing = !!existingWorkout;
  
  // Form state
  const [name, setName] = useState(existingWorkout?.name || recommendation?.name || '');
  const [type, setType] = useState(existingWorkout?.type || recommendation?.type || 'strength');
  const [duration, setDuration] = useState(existingWorkout?.duration?.toString() || recommendation?.duration?.toString() || '');
  const [showNameSuggestions, setShowNameSuggestions] = useState(false);
  
  // Exercise suggestions state
  const [showExerciseSuggestions, setShowExerciseSuggestions] = useState(false);
  const [currentExerciseId, setCurrentExerciseId] = useState(null);
  
  // Advanced metrics state
  const [showAdvancedMetrics, setShowAdvancedMetrics] = useState({});
  
  // Handle date safely - ensure it's a valid Date object
  const [date, setDate] = useState(() => {
    // First check if a selectedDate was passed from the WorkoutsScreen
    if (route.params?.selectedDate) {
      try {
        const parsedDate = new Date(route.params.selectedDate);
        if (!isNaN(parsedDate.getTime())) {
          return parsedDate;
        }
      } catch (e) {
        console.error('Error parsing selectedDate from params:', e);
      }
    }
    
    // Then check if we're editing an existing workout with a date
    if (existingWorkout?.date) {
      try {
        const parsedDate = new Date(existingWorkout.date);
        if (!isNaN(parsedDate.getTime())) {
          return parsedDate;
        }
      } catch (e) {
        console.error('Error parsing date from existingWorkout:', e);
      }
    }
    
    // Default to current date if no valid date is provided
    return new Date();
  });
  
  // Get exercise suggestions based on workout type and name
  const getExerciseSuggestions = () => {
    // Default to general exercises for the type
    let category = 'general';
    
    // Try to determine a more specific category from the workout name
    if (name) {
      const nameLower = name.toLowerCase();
      if (nameLower.includes('upper') || nameLower.includes('push') || nameLower.includes('pull')) {
        category = nameLower.includes('push') ? 'push' : 
                   nameLower.includes('pull') ? 'pull' : 'upper';
      } else if (nameLower.includes('lower') || nameLower.includes('leg')) {
        category = 'leg';
      } else if (nameLower.includes('full')) {
        category = 'full';
      } else if (nameLower.includes('yoga')) {
        category = 'yoga';
      } else if (nameLower.includes('hiit')) {
        category = 'hiit';
      }
    }
    
    // Get exercises for the type and category
    const exercises = exercisesByType[type] || {};
    return exercises[category] || exercises['general'] || [];
  };
  
  // Toggle advanced metrics for an exercise
  const toggleAdvancedMetrics = (exerciseId) => {
    setShowAdvancedMetrics(prev => ({
      ...prev,
      [exerciseId]: !prev[exerciseId]
    }));
  };
  
  // Get metrics for the current workout type
  const getExerciseMetrics = (exerciseType = type) => {
    return exerciseMetricsByType[exerciseType] || exerciseMetricsByType['strength'];
  };
  
  // Get primary metrics for the current workout type
  const getPrimaryMetrics = (exerciseType = type) => {
    return getExerciseMetrics(exerciseType).filter(metric => metric.primary);
  };
  
  // Get advanced metrics for the current workout type
  const getAdvancedMetrics = (exerciseType = type) => {
    return getExerciseMetrics(exerciseType).filter(metric => !metric.primary);
  };
  
  // Handle selecting an exercise suggestion
  const handleSelectExerciseSuggestion = (exerciseId, exerciseName) => {
    const updatedExercises = exercises.map(exercise => {
      if (exercise.id === exerciseId) {
        return { ...exercise, name: exerciseName };
      }
      return exercise;
    });
    
    setExercises(updatedExercises);
    setShowExerciseSuggestions(false);
    setCurrentExerciseId(null);
  };
  
  // Workout name suggestions based on type
  const getWorkoutNameSuggestions = (workoutType) => {
    switch(workoutType) {
      case 'strength':
        return [
          'Upper Body Strength', 
          'Lower Body Strength', 
          'Full Body Strength', 
          'Push Workout', 
          'Pull Workout', 
          'Leg Day'
        ];
      case 'cardio':
        return [
          'Morning Cardio', 
          'HIIT Cardio', 
          'Steady State Cardio', 
          'Interval Running', 
          'Cycling Session', 
          'Cardio Mix'
        ];
      case 'flexibility':
        return [
          'Morning Yoga', 
          'Full Body Stretch', 
          'Mobility Session', 
          'Yoga Flow', 
          'Recovery Stretch', 
          'Flexibility Routine'
        ];
      case 'hiit':
        return [
          'HIIT Circuit', 
          'Tabata Workout', 
          'AMRAP Session', 
          'EMOM Workout', 
          'HIIT Intervals', 
          'High Intensity Circuit'
        ];
      case 'other':
        return [
          'Custom Workout', 
          'Mixed Session', 
          'Recovery Day', 
          'Skill Practice', 
          'Sport Training', 
          'Active Rest'
        ];
      default:
        return [];
    }
  };
  
  // Get workout name suggestions based on current type
  const [nameSuggestions, setNameSuggestions] = useState(getWorkoutNameSuggestions(type));
  
  // Update suggestions when type changes
  useEffect(() => {
    setNameSuggestions(getWorkoutNameSuggestions(type));
    // Show suggestions when type changes (but not during initial load or editing)
    if (!isEditing && type) {
      setShowNameSuggestions(true);
    }
  }, [type]);
  
  const handleSelectSuggestion = (suggestion) => {
    setName(suggestion);
    setShowNameSuggestions(false);
  };
  
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [notes, setNotes] = useState(existingWorkout?.notes || '');
  const [exercises, setExercises] = useState(existingWorkout?.exercises || []);
  const [isCompleted, setIsCompleted] = useState(existingWorkout?.status === 'completed' || false);
  
  // Format date for display
  const formatDate = (dateValue) => {
    if (!dateValue || !(dateValue instanceof Date) || isNaN(dateValue.getTime())) {
      return new Date().toLocaleDateString('en-US', { 
        weekday: 'short', 
        month: 'short', 
        day: 'numeric',
        year: 'numeric'
      });
    }
    return dateValue.toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  // Handle date picker changes
  const onDateChange = (event, selectedDate) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setDate(selectedDate);
    }
  };

  // Show date picker
  const showDatePickerModal = () => {
    setShowDatePicker(true);
  };
  
  // Handle adding a new exercise
  const handleAddExercise = () => {
    const newExerciseId = Date.now().toString();
    
    // Get default metrics for the current workout type
    const metrics = getExerciseMetrics();
    
    // Create a new exercise with default values based on workout type
    const newExercise = {
      id: newExerciseId,
      name: '',
      // Add default values for all metrics
      ...metrics.reduce((acc, metric) => {
        acc[metric.id] = metric.default;
        return acc;
      }, {})
    };
    
    setExercises([...exercises, newExercise]);
    
    // Show exercise suggestions for the new exercise
    setTimeout(() => {
      setCurrentExerciseId(newExerciseId);
      setShowExerciseSuggestions(true);
    }, 100);
  };
  
  // Handle updating an exercise
  const handleUpdateExercise = (id, field, value) => {
    const updatedExercises = exercises.map(exercise => {
      if (exercise.id === id) {
        return { ...exercise, [field]: value };
      }
      return exercise;
    });
    
    setExercises(updatedExercises);
  };
  
  // Handle removing an exercise
  const handleRemoveExercise = (id) => {
    const updatedExercises = exercises.filter(exercise => exercise.id !== id);
    setExercises(updatedExercises);
  };
  
  // Handle saving the workout
  const handleSaveWorkout = async () => {
    // Validate form
    if (!name.trim()) {
      Alert.alert('Missing Information', 'Please enter a workout name');
      return;
    }
    
    if (!duration.trim()) {
      Alert.alert('Missing Information', 'Please enter workout duration');
      return;
    }
    
    // Create workout object
    const workoutData = {
      id: existingWorkout?.id || Date.now().toString(),
      name,
      type,
      duration: parseInt(duration, 10),
      date: new Date(date).toISOString(),
      notes,
      exercises,
      status: isCompleted ? 'completed' : 'upcoming',
      calories: isCompleted ? Math.floor(Math.random() * 300) + 100 : 0, // Mock calorie calculation
    };
    
    try {
      // Save to storage using the workout service
      if (isEditing) {
        await workoutService.updateWorkout(workoutData);
        Alert.alert('Success', 'Workout updated successfully');
      } else {
        await workoutService.addWorkout(workoutData);
        Alert.alert('Success', 'Workout saved successfully');
      }
      
      // Navigate back
      navigation.goBack();
    } catch (error) {
      console.error('Error saving workout:', error);
      Alert.alert('Error', 'Failed to save workout. Please try again.');
    }
  };
  
  // Workout type options
  const workoutTypes = [
    { id: 'strength', label: 'Strength', icon: 'barbell' },
    { id: 'cardio', label: 'Cardio', icon: 'heart' },
    { id: 'flexibility', label: 'Flexibility', icon: 'body' },
    { id: 'hiit', label: 'HIIT', icon: 'flash' },
    { id: 'other', label: 'Other', icon: 'fitness' }
  ];
  
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <AppHeader 
        title={isEditing ? 'Edit Workout' : 'Add Workout'} 
        leftIcon={<Ionicons name="arrow-back" size={24} color={colors.textInverse} />}
        onLeftPress={() => navigation.goBack()}
      />
      
      <ScrollView 
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Basic Info Card */}
        <Card style={styles.card}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Basic Information</Text>
          
          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel, { color: colors.text }]}>Workout Type</Text>
            <View style={styles.typeSelector}>
              {workoutTypes.map(workoutType => (
                <TouchableOpacity
                  key={workoutType.id}
                  style={[
                    styles.typeOption,
                    { borderColor: colors.border },
                    type === workoutType.id && styles.typeOptionSelected,
                    type === workoutType.id && { backgroundColor: colors.workoutTypes[workoutType.id] }
                  ]}
                  onPress={() => setType(workoutType.id)}
                >
                  <Ionicons 
                    name={workoutType.icon} 
                    size={20} 
                    color={type === workoutType.id ? colors.textInverse : colors.text} 
                  />
                  <Text 
                    style={[
                      styles.typeText,
                      { color: colors.text },
                      type === workoutType.id && styles.typeTextSelected,
                      type === workoutType.id && { color: colors.textInverse }
                    ]}
                  >
                    {workoutType.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          
          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel, { color: colors.text }]}>Workout Name</Text>
            <TextInput
              style={[styles.input, { 
                backgroundColor: colors.surface, 
                borderColor: colors.border,
                color: colors.text
              }]}
              placeholder="Enter workout name"
              placeholderTextColor={colors.textTertiary}
              value={name}
              onChangeText={setName}
              onFocus={() => setShowNameSuggestions(true)}
            />
            
            {showNameSuggestions && nameSuggestions.length > 0 && (
              <View style={[styles.suggestionsContainer, { 
                backgroundColor: colors.surface,
                borderColor: colors.border
              }]}>
                <Text style={[styles.suggestionsTitle, { color: colors.textSecondary }]}>
                  Suggested names:
                </Text>
                <ScrollView 
                  style={styles.suggestionsList}
                  nestedScrollEnabled={true}
                >
                  {nameSuggestions.map((item) => (
                    <TouchableOpacity
                      key={item}
                      style={styles.suggestionItem}
                      onPress={() => handleSelectSuggestion(item)}
                    >
                      <Text style={[styles.suggestionText, { color: colors.text }]}>{item}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
                <TouchableOpacity 
                  style={styles.closeSuggestions}
                  onPress={() => setShowNameSuggestions(false)}
                >
                  <Text style={[styles.closeSuggestionsText, { color: colors.primary }]}>
                    Close suggestions
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
          
          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel, { color: colors.text }]}>Duration (minutes)</Text>
            <TextInput
              style={[styles.input, { 
                backgroundColor: colors.surface, 
                borderColor: colors.border,
                color: colors.text
              }]}
              placeholder="Enter duration"
              placeholderTextColor={colors.textTertiary}
              value={duration}
              onChangeText={setDuration}
              keyboardType="numeric"
            />
          </View>
          
          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel, { color: colors.text }]}>Date</Text>
            <TouchableOpacity 
              style={[styles.dateSelector, { 
                backgroundColor: colors.surface, 
                borderColor: colors.border 
              }]}
              onPress={showDatePickerModal}
            >
              <Text style={[styles.dateText, { color: colors.text }]}>
                {formatDate(date)}
              </Text>
              <Ionicons name="calendar" size={20} color={colors.primary} />
            </TouchableOpacity>
            
            {showDatePicker && (
              <DateTimePicker
                value={date}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={onDateChange}
                style={styles.datePicker}
              />
            )}
          </View>
          
          <View style={styles.completedContainer}>
            <Text style={[styles.completedLabel, { color: colors.text }]}>Mark as completed</Text>
            <Switch
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={colors.surface}
              ios_backgroundColor={colors.border}
              onValueChange={setIsCompleted}
              value={isCompleted}
            />
          </View>
        </Card>
        
        {/* Exercises Card */}
        <Card style={styles.card}>
          <View style={styles.exercisesHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Exercises</Text>
            <TouchableOpacity 
              style={[styles.addExerciseButton, { backgroundColor: colors.primary }]}
              onPress={handleAddExercise}
            >
              <Ionicons name="add" size={20} color={colors.textInverse} />
              <Text style={[styles.addExerciseText, { color: colors.textInverse }]}>Add Exercise</Text>
            </TouchableOpacity>
          </View>
          
          {exercises.length === 0 ? (
            <View style={[styles.emptyExercises, { 
              backgroundColor: colors.surfaceVariant, 
              borderColor: colors.border 
            }]}>
              <Text style={[styles.emptyText, { color: colors.text }]}>No exercises added yet</Text>
              <Text style={[styles.emptySubtext, { color: colors.textSecondary }]}>Tap the button above to add exercises</Text>
            </View>
          ) : (
            exercises.map((exercise, index) => (
              <View key={exercise.id} style={[styles.exerciseItem, { borderBottomColor: colors.border }]}>
                <View style={styles.exerciseHeader}>
                  <Text style={[styles.exerciseNumber, { color: colors.primary }]}>Exercise {index + 1}</Text>
                  <TouchableOpacity 
                    style={styles.removeExerciseButton}
                    onPress={() => handleRemoveExercise(exercise.id)}
                  >
                    <Ionicons name="trash-outline" size={20} color={colors.danger} />
                  </TouchableOpacity>
                </View>
                
                <View style={styles.inputContainer}>
                  <Text style={[styles.inputLabel, { color: colors.text }]}>Exercise Name</Text>
                  <TextInput
                    style={[styles.input, { 
                      backgroundColor: colors.surface, 
                      borderColor: colors.border,
                      color: colors.text
                    }]}
                    placeholder="Enter exercise name"
                    placeholderTextColor={colors.textTertiary}
                    value={exercise.name}
                    onChangeText={(value) => handleUpdateExercise(exercise.id, 'name', value)}
                    onFocus={() => {
                      setCurrentExerciseId(exercise.id);
                      setShowExerciseSuggestions(true);
                    }}
                  />
                  
                  {showExerciseSuggestions && currentExerciseId === exercise.id && (
                    <View style={[styles.suggestionsContainer, { 
                      backgroundColor: colors.surface,
                      borderColor: colors.border
                    }]}>
                      <Text style={[styles.suggestionsTitle, { color: colors.textSecondary }]}>
                        Suggested exercises:
                      </Text>
                      <ScrollView 
                        style={styles.suggestionsList}
                        nestedScrollEnabled={true}
                      >
                        {getExerciseSuggestions().map((item) => (
                          <TouchableOpacity
                            key={item}
                            style={styles.suggestionItem}
                            onPress={() => handleSelectExerciseSuggestion(exercise.id, item)}
                          >
                            <Text style={[styles.suggestionText, { color: colors.text }]}>{item}</Text>
                          </TouchableOpacity>
                        ))}
                      </ScrollView>
                      <TouchableOpacity 
                        style={styles.closeSuggestions}
                        onPress={() => setShowExerciseSuggestions(false)}
                      >
                        <Text style={[styles.closeSuggestionsText, { color: colors.primary }]}>
                          Close suggestions
                        </Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
                
                <View style={styles.exerciseDetailsContainer}>
                  {/* Primary metrics */}
                  <View style={styles.exerciseDetailsRow}>
                    {getPrimaryMetrics().map((metric) => (
                      <View 
                        key={metric.id} 
                        style={styles.metricItemContainer}
                      >
                        <Text style={[styles.inputLabel, { color: colors.text }]}>{metric.label}</Text>
                        <TextInput
                          style={[styles.input, { 
                            backgroundColor: colors.surface, 
                            borderColor: colors.border,
                            color: colors.text
                          }]}
                          placeholder={metric.label}
                          placeholderTextColor={colors.textTertiary}
                          value={exercise[metric.id]?.toString()}
                          onChangeText={(value) => handleUpdateExercise(exercise.id, metric.id, value)}
                          keyboardType={metric.type === 'number' ? 'numeric' : 'default'}
                        />
                      </View>
                    ))}
                  </View>
                  
                  {/* Advanced metrics toggle */}
                  {getAdvancedMetrics().length > 0 && (
                    <TouchableOpacity 
                      style={styles.advancedToggle}
                      onPress={() => toggleAdvancedMetrics(exercise.id)}
                    >
                      <Text style={[styles.advancedToggleText, { color: colors.primary }]}>
                        {showAdvancedMetrics[exercise.id] ? 'Hide advanced options' : 'Show advanced options'}
                      </Text>
                      <Ionicons 
                        name={showAdvancedMetrics[exercise.id] ? 'chevron-up' : 'chevron-down'} 
                        size={16} 
                        color={colors.primary} 
                      />
                    </TouchableOpacity>
                  )}
                  
                  {/* Advanced metrics */}
                  {showAdvancedMetrics[exercise.id] && getAdvancedMetrics().length > 0 && (
                    <View style={styles.advancedMetricsContainer}>
                      {getAdvancedMetrics().map((metric, idx) => (
                        <View key={metric.id} style={styles.inputContainer}>
                          <Text style={[styles.inputLabel, { color: colors.text }]}>{metric.label}</Text>
                          <TextInput
                            style={[styles.input, { 
                              backgroundColor: colors.surface, 
                              borderColor: colors.border,
                              color: colors.text
                            }]}
                            placeholder={metric.label}
                            placeholderTextColor={colors.textTertiary}
                            value={exercise[metric.id]?.toString()}
                            onChangeText={(value) => handleUpdateExercise(exercise.id, metric.id, value)}
                            keyboardType={metric.type === 'number' ? 'numeric' : 'default'}
                            multiline={metric.type === 'text'}
                          />
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              </View>
            ))
          )}
        </Card>
        
        {/* Notes Card */}
        <Card style={styles.card}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Notes</Text>
          
          <TextInput
            style={[styles.notesInput, { 
              backgroundColor: colors.surface, 
              borderColor: colors.border,
              color: colors.text
            }]}
            placeholder="Add notes about your workout (optional)"
            placeholderTextColor={colors.textTertiary}
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </Card>
        
        {/* Save Button */}
        <Button
          title={isEditing ? 'Update Workout' : 'Save Workout'}
          onPress={handleSaveWorkout}
          gradient={true}
          style={styles.saveButton}
        />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  card: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  inputContainer: {
    marginBottom: 16,
    position: 'relative',
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  typeSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
  },
  typeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    marginHorizontal: 4,
    marginBottom: 8,
  },
  typeOptionSelected: {
    borderColor: 'transparent',
  },
  typeText: {
    fontSize: 14,
    marginLeft: 6,
  },
  typeTextSelected: {
    fontWeight: '500',
  },
  suggestionsContainer: {
    position: 'absolute',
    top: 80,
    left: 0,
    right: 0,
    borderWidth: 1,
    borderRadius: 8,
    zIndex: 10,
    maxHeight: 200,
    paddingVertical: 8,
  },
  suggestionsTitle: {
    fontSize: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  suggestionsList: {
    maxHeight: 150,
  },
  suggestionItem: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: '#e0e0e0',
  },
  suggestionText: {
    fontSize: 14,
  },
  closeSuggestions: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  closeSuggestionsText: {
    fontSize: 14,
    fontWeight: '500',
  },
  dateSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  dateText: {
    fontSize: 16,
  },
  datePicker: {
    width: '100%',
    backgroundColor: 'white',
  },
  completedContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  completedLabel: {
    fontSize: 16,
  },
  exercisesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  addExerciseButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
  },
  addExerciseText: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 4,
  },
  emptyExercises: {
    alignItems: 'center',
    paddingVertical: 24,
    borderRadius: 8,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 4,
  },
  emptySubtext: {
    fontSize: 14,
  },
  exerciseItem: {
    marginBottom: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
  },
  exerciseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  exerciseNumber: {
    fontSize: 16,
    fontWeight: '600',
  },
  removeExerciseButton: {
    padding: 4,
  },
  exerciseDetailsContainer: {
    marginTop: 8,
  },
  exerciseDetailsRow: {
    flexDirection: 'row',
    marginHorizontal: -4, // Create negative margin to offset the item padding
  },
  metricItemContainer: {
    flex: 1,
    paddingHorizontal: 4, // Equal padding on all sides of each metric
    marginBottom: 16,
  },
  advancedToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    marginTop: 4,
    marginBottom: 8,
  },
  advancedToggleText: {
    fontSize: 14,
    fontWeight: '500',
    marginRight: 4,
  },
  advancedMetricsContainer: {
    paddingTop: 4,
    paddingBottom: 8,
  },
  notesInput: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    height: 100,
    textAlignVertical: 'top',
  },
  saveButton: {
    marginTop: 8,
    marginBottom: 24,
  },
});

export default AddWorkoutScreen;
