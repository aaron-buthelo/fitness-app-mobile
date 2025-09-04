import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import AppHeader from '../../components/common/AppHeader';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import workoutService from '../../services/workoutService';

const WorkoutDetailsScreen = ({ route, navigation }) => {
  const { colors } = useTheme();
  const { workoutId } = route.params || {};
  const [workout, setWorkout] = useState(null);
  const [loading, setLoading] = useState(true);
  
  
  // Get a flexible icon based on exercise name
  const getFlexibleExerciseIcon = (exerciseName) => {
    const name = exerciseName.toLowerCase();
    
    // Try to match common exercise terms
    if (name.includes('bench') || name.includes('press') || name.includes('curl')) return 'barbell-outline';
    if (name.includes('pull') || name.includes('row') || name.includes('lat')) return 'body-outline';
    if (name.includes('squat') || name.includes('leg') || name.includes('lunge')) return 'fitness-outline';
    if (name.includes('run') || name.includes('jog') || name.includes('sprint')) return 'walk-outline';
    if (name.includes('burpee') || name.includes('jump') || name.includes('plyo')) return 'flash-outline';
    if (name.includes('climb') || name.includes('hike') || name.includes('incline')) return 'trending-up-outline';
    if (name.includes('bike') || name.includes('cycle') || name.includes('spin')) return 'bicycle-outline';
    if (name.includes('swim') || name.includes('pool')) return 'water-outline';
    if (name.includes('stretch') || name.includes('yoga') || name.includes('flex')) return 'body-outline';
    
    // Default icon for any exercise
    return 'fitness-outline';
  };
  
  // Generate a color based on string input
  const generateColorFromString = (str, colors) => {
    if (!str) return colors.primary;
    
    // Simple hash function to generate a number from a string
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    
    // Use the hash to select from predefined colors
    const colorOptions = [
      colors.primary,
      colors.accent,
      colors.chart.blue,
      colors.chart.green,
      colors.chart.purple,
      colors.chart.orange
    ];
    
    const index = Math.abs(hash) % colorOptions.length;
    return colorOptions[index];
  };
  
  // Get color based on workout type
  const getWorkoutTypeColor = (type, colors) => {
    const typeLower = type.toLowerCase();
    if (typeLower.includes('strength')) return colors.primary;
    if (typeLower.includes('cardio')) return colors.chart.green;
    if (typeLower.includes('hiit')) return colors.accent;
    if (typeLower.includes('flex') || typeLower.includes('yoga')) return colors.chart.purple;
    if (typeLower.includes('endurance')) return colors.chart.blue;
    
    // If no match, generate a color based on the type string
    return generateColorFromString(type, colors);
  };
  
  // Format date to readable string
  const formatDate = (date) => {
    // Check if date is a string and convert to Date object if needed
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    
    // Check if date is valid
    if (!(dateObj instanceof Date) || isNaN(dateObj)) {
      return 'Invalid date';
    }
    
    try {
      return dateObj.toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      });
    } catch (error) {
      console.error('Error formatting date:', error);
      return 'Date error';
    }
  };
  
  // Format time to readable string
  const formatTime = (date) => {
    // Check if date is a string and convert to Date object if needed
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    
    // Check if date is valid
    if (!(dateObj instanceof Date) || isNaN(dateObj)) {
      return 'Invalid time';
    }
    
    try {
      return dateObj.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit' 
      });
    } catch (error) {
      console.error('Error formatting time:', error);
      return 'Time error';
    }
  };
  
  // Get icon for workout type
  const getWorkoutIcon = (type) => {
    switch (type) {
      case 'cardio':
        return 'heart';
      case 'strength':
        return 'barbell';
      case 'flexibility':
        return 'body';
      case 'hiit':
        return 'flash';
      default:
        return 'fitness';
    }
  };
  
  // Get color for workout type
  const getWorkoutColor = (type) => {
    return colors.workoutTypes[type] || colors.workoutTypes.other;
  };
  
  useEffect(() => {
    const fetchWorkout = async () => {
      setLoading(true);
      try {
        if (!workoutId) {
          Alert.alert(
            'Error',
            'No workout ID provided',
            [
              { text: 'OK', onPress: () => navigation.goBack() }
            ]
          );
          setLoading(false);
          return;
        }
        
        const foundWorkout = await workoutService.getWorkoutById(workoutId);
        
        if (foundWorkout) {
          setWorkout(foundWorkout);
        } else {
          // Handle workout not found
          Alert.alert(
            'Workout Not Found',
            'The requested workout could not be found.',
            [
              { text: 'OK', onPress: () => navigation.goBack() }
            ]
          );
        }
      } catch (error) {
        console.error('Error fetching workout:', error);
        Alert.alert(
          'Error',
          'Failed to load workout details',
          [
            { text: 'OK', onPress: () => navigation.goBack() }
          ]
        );
      } finally {
        setLoading(false);
      }
    };
    
    fetchWorkout();
  }, [workoutId, navigation]);
  
  // Handle delete workout
  const handleDeleteWorkout = () => {
    Alert.alert(
      'Delete Workout',
      'Are you sure you want to delete this workout? This action cannot be undone.',
      [
        {
          text: 'Cancel',
          style: 'cancel'
        },
        {
          text: 'Delete',
          onPress: async () => {
            try {
              await workoutService.deleteWorkout(workoutId);
              navigation.goBack();
            } catch (error) {
              console.error('Error deleting workout:', error);
              Alert.alert('Error', 'Failed to delete workout');
            }
          },
          style: 'destructive'
        }
      ]
    );
  };
  
  // Handle edit workout
  const handleEditWorkout = () => {
    navigation.navigate('AddWorkout', { workout });
  };
  
  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Loading workout details...</Text>
      </View>
    );
  }
  
  if (!workout) {
    return (
      <View style={[styles.errorContainer, { backgroundColor: colors.background }]}>
        <Text style={[styles.errorText, { color: colors.text }]}>Workout not found</Text>
        <Button 
          title="Go Back" 
          onPress={() => navigation.goBack()} 
          style={styles.errorButton}
        />
      </View>
    );
  }
  
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <AppHeader 
        title="Workout Details" 
        showBackButton={true}
        onBackPress={() => navigation.goBack()}
        rightIcon={
          <TouchableOpacity 
            style={styles.editButton}
            onPress={handleEditWorkout}
          >
            <Ionicons name="create-outline" size={24} color={colors.primary} />
          </TouchableOpacity>
        }
      />
      
      <ScrollView 
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Workout Header */}
        <View style={styles.workoutHeader}>
          <View style={[styles.typeIcon, { backgroundColor: getWorkoutColor(workout.type) }]}>
            <Ionicons name={getWorkoutIcon(workout.type)} size={24} color={colors.textInverse} />
          </View>
          <View style={styles.workoutInfo}>
            <Text style={[styles.workoutName, { color: colors.text }]}>{workout.name}</Text>
            <Text style={[styles.workoutDate, { color: colors.textSecondary }]}>{formatDate(workout.date)}</Text>
          </View>
          <View style={[
            styles.statusBadge, 
            { 
              backgroundColor: workout.status === 'completed' 
                ? colors.success + '20' 
                : colors.primary + '20' 
            }
          ]}>
            <Ionicons 
              name={workout.status === 'completed' ? 'checkmark-circle-outline' : 'calendar-outline'} 
              size={16} 
              color={workout.status === 'completed' ? colors.success : colors.primary} 
            />
            <Text style={[
              styles.statusText, 
              { 
                color: workout.status === 'completed' 
                  ? colors.success 
                  : colors.primary 
              }
            ]}>
              {workout.status === 'completed' ? 'Completed' : 'Upcoming'}
            </Text>
          </View>
        </View>
        
        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <View style={[styles.statIconContainer, { backgroundColor: colors.primary + '15' }]}>
              <Ionicons name="time" size={18} color={colors.primary} />
            </View>
            <Text style={[styles.statValue, { color: colors.text }]}>{workout.duration} min</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Duration</Text>
          </View>
          
          <View style={styles.statDivider} />
          
          <View style={styles.statItem}>
            <View style={[styles.calorieIconContainer, { backgroundColor: colors.accent + '15' }]}>
              <Ionicons name="flame" size={18} color={colors.accent} />
            </View>
            <Text style={[styles.statValue, { color: colors.text }]}>{workout.calories}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Calories</Text>
          </View>
          
          {workout.exercises && (
            <>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <View style={[styles.statIconContainer, { backgroundColor: colors.chart.purple + '15' }]}>
                  <Ionicons name="barbell" size={18} color={colors.chart.purple} />
                </View>
                <Text style={[styles.statValue, { color: colors.text }]}>{workout.exercises.length}</Text>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Exercises</Text>
              </View>
            </>
          )}
        </View>
        
        {/* Section Divider */}
        <View style={[styles.sectionDivider, { backgroundColor: colors.border }]} />
        
        {/* Exercises Section */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Exercises</Text>
        </View>
        
        {workout.exercises.map((exercise, index) => (
          <View key={index} style={[
            styles.exerciseItem, 
            index < workout.exercises.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border + '50' }
          ]}>
            <View style={styles.exerciseHeader}>
              <View style={[
                styles.exerciseIconContainer, 
                { backgroundColor: generateColorFromString(exercise.name, colors) + '15' }
              ]}>
                <Ionicons 
                  name={getFlexibleExerciseIcon(exercise.name)} 
                  size={22} 
                  color={generateColorFromString(exercise.name, colors)} 
                />
              </View>
              <View style={styles.exerciseNameContainer}>
                <Text style={[styles.exerciseName, { color: colors.text }]}>{exercise.name}</Text>
                {workout.type && (
                  <View style={[
                    styles.exerciseType, 
                    { backgroundColor: getWorkoutTypeColor(workout.type, colors) + '15' }
                  ]}>
                    <Text style={[
                      styles.exerciseTypeText, 
                      { color: getWorkoutTypeColor(workout.type, colors) }
                    ]}>
                      {workout.type}
                    </Text>
                  </View>
                )}
              </View>
            </View>
            
            <View style={styles.exerciseDetails}>
              {/* Strength workout fields */}
              {exercise.sets && (
                <View style={styles.exerciseDetail}>
                  <Text style={[styles.detailValue, { color: colors.text }]}>{exercise.sets}</Text>
                  <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Sets</Text>
                </View>
              )}
              
              {exercise.reps && (
                <View style={styles.exerciseDetail}>
                  <Text style={[styles.detailValue, { color: colors.text }]}>{exercise.reps}</Text>
                  <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Reps</Text>
                </View>
              )}
              
              {exercise.weight !== undefined && (
                <View style={styles.exerciseDetail}>
                  <Text style={[styles.detailValue, { color: colors.text }]}>{exercise.weight} kg</Text>
                  <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Weight</Text>
                </View>
              )}
              
              {exercise.rpe && (
                <View style={styles.exerciseDetail}>
                  <Text style={[styles.detailValue, { color: colors.text }]}>{exercise.rpe}</Text>
                  <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>RPE</Text>
                </View>
              )}
              
              {/* Cardio workout fields */}
              {exercise.duration && (
                <View style={styles.exerciseDetail}>
                  <Text style={[styles.detailValue, { color: colors.text }]}>{exercise.duration} min</Text>
                  <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Duration</Text>
                </View>
              )}
              
              {exercise.distance && (
                <View style={styles.exerciseDetail}>
                  <Text style={[styles.detailValue, { color: colors.text }]}>{exercise.distance} km</Text>
                  <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Distance</Text>
                </View>
              )}
              
              {exercise.heartRate && (
                <View style={styles.exerciseDetail}>
                  <Text style={[styles.detailValue, { color: colors.text }]}>{exercise.heartRate} bpm</Text>
                  <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Heart Rate</Text>
                </View>
              )}
              
              {/* HIIT workout fields */}
              {exercise.workTime && (
                <View style={styles.exerciseDetail}>
                  <Text style={[styles.detailValue, { color: colors.text }]}>{exercise.workTime}s</Text>
                  <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Work</Text>
                </View>
              )}
              
              {exercise.rounds && (
                <View style={styles.exerciseDetail}>
                  <Text style={[styles.detailValue, { color: colors.text }]}>{exercise.rounds}</Text>
                  <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Rounds</Text>
                </View>
              )}
              
              {/* Common fields */}
              {exercise.restTime && (
                <View style={styles.exerciseDetail}>
                  <Text style={[styles.detailValue, { color: colors.text }]}>{exercise.restTime}s</Text>
                  <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Rest</Text>
                </View>
              )}
              
              {exercise.intensity && (
                <View style={styles.exerciseDetail}>
                  <Text style={[styles.detailValue, { color: colors.text }]}>{exercise.intensity}/10</Text>
                  <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Intensity</Text>
                </View>
              )}
              
              {exercise.pace && (
                <View style={styles.exerciseDetail}>
                  <Text style={[styles.detailValue, { color: colors.text }]}>{exercise.pace} min/km</Text>
                  <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Pace</Text>
                </View>
              )}
              
              {exercise.resistance && (
                <View style={styles.exerciseDetail}>
                  <Text style={[styles.detailValue, { color: colors.text }]}>{exercise.resistance}</Text>
                  <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Resistance</Text>
                </View>
              )}
              
              {exercise.calories && (
                <View style={styles.exerciseDetail}>
                  <View style={[styles.caloriesBadge, { backgroundColor: colors.accent + '15' }]}>
                    <Ionicons name="flame" size={12} color={colors.accent} style={styles.smallCalorieIcon} />
                    <Text style={[styles.detailValue, { color: colors.accent, fontSize: 14 }]}>{exercise.calories}</Text>
                  </View>
                  <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Calories</Text>
                </View>
              )}
            </View>
          </View>
        ))}
        
        {/* Notes Section */}
        {workout.notes && (
          <>
            <View style={[styles.sectionDivider, { backgroundColor: colors.border }]} />
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Notes</Text>
            </View>
            <Text style={[styles.notesText, { color: colors.text }]}>{workout.notes}</Text>
          </>
        )}
        
        {/* Delete Button */}
        <TouchableOpacity 
          style={[styles.deleteButton, { borderColor: colors.danger }]}
          onPress={handleDeleteWorkout}
        >
          <Ionicons name="trash-outline" size={20} color={colors.danger} />
          <Text style={[styles.deleteButtonText, { color: colors.danger }]}>Delete Workout</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    marginBottom: 20,
  },
  errorButton: {
    width: 200,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 24,
  },
  workoutHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  typeIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  workoutInfo: {
    flex: 1,
  },
  workoutName: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 2,
  },
  workoutDate: {
    fontSize: 15,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 8,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  calorieIconContainer: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  caloriesBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
  },
  smallCalorieIcon: {
    marginRight: 3,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: '#E0E0E0',
  },
  statValue: {
    fontSize: 17,
    fontWeight: '700',
    marginTop: 3,
    marginBottom: 1,
  },
  statLabel: {
    fontSize: 13,
  },
  sectionDivider: {
    height: 1,
    marginVertical: 12,
  },
  sectionHeader: {
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  exerciseItem: {
    paddingVertical: 12,
  },
  exerciseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  exerciseIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  exerciseNameContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  exerciseName: {
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
  exerciseType: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginTop: 2,
  },
  exerciseTypeText: {
    fontSize: 11,
    fontWeight: '500',
  },
  exerciseDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginLeft: 42,
  },
  exerciseDetail: {
    marginRight: 20,
    marginBottom: 8,
    alignItems: 'center',
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  detailLabel: {
    fontSize: 12,
    marginTop: 2,
  },
  calorieIconContainer: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  statIconContainer: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  caloriesBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
  },
  smallCalorieIcon: {
    marginRight: 3,
  },
  notesText: {
    fontSize: 15,
    lineHeight: 22,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 8,
    marginTop: 20,
    marginBottom: 12,
    borderWidth: 1,
  },
  deleteButtonText: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  editButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default WorkoutDetailsScreen;
