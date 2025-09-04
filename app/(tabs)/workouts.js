import React, { useState, useEffect } from 'react';
import { 
  ActivityIndicator, 
  FlatList, 
  SafeAreaView, 
  StyleSheet, 
  Text, 
  TouchableOpacity, 
  View 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

export default function Workouts() {
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all', 'plan', 'custom'
  const { colors, spacing, borderRadius } = useTheme();
  
  useEffect(() => {
    // Fetch workouts
    fetchWorkouts();
  }, [filter]);
  
  const fetchWorkouts = async () => {
    try {
      setLoading(true);
      
      // In a real app, this would be an API call
      // For now, we'll use mock data
      const mockWorkouts = [
        {
          "id": "1716350400000",
          "firebaseUid": "test-user-123",
          "name": "Flexibility & Mobility",
          "type": "flexibility",
          "duration": 40,
          "date": "2025-05-22T19:00:00.000Z",
          "notes": "Recovery session after heavy lifting week",
          "exercises": [
            {
              "id": "1716350401000",
              "name": "Dynamic Stretching",
              "duration": "15",
              "calories": 45
            },
            {
              "id": "1716350402000",
              "name": "Yoga Flow",
              "duration": "20",
              "calories": 60
            },
            {
              "id": "1716350403000",
              "name": "Foam Rolling",
              "duration": "5",
              "calories": 15
            }
          ],
          "status": "completed",
          "calories": 120,
          "createdAt": "2025-05-22T18:50:00.000Z",
          "updatedAt": "2025-05-22T19:45:00.000Z"
        },
        {
          "id": "1716177600000",
          "firebaseUid": "test-user-123",
          "name": "HIIT Circuit",
          "type": "hiit",
          "duration": 25,
          "date": "2025-05-20T18:00:00.000Z",
          "notes": "High intensity session, felt great!",
          "exercises": [
            {
              "id": "1716177601000",
              "name": "Burpees",
              "workTime": "30",
              "restTime": "15",
              "rounds": "5",
              "intensity": "9",
              "calories": 120
            },
            {
              "id": "1716177602000",
              "name": "Mountain Climbers",
              "workTime": "30",
              "restTime": "15",
              "rounds": "5",
              "intensity": "8",
              "calories": 100
            },
            {
              "id": "1716177603000",
              "name": "Jump Squats",
              "workTime": "30",
              "restTime": "15",
              "rounds": "5",
              "intensity": "7",
              "calories": 110
            }
          ],
          "status": "completed",
          "calories": 330,
          "createdAt": "2025-05-20T17:45:00.000Z",
          "updatedAt": "2025-05-20T18:30:00.000Z"
        },
        {
          "id": "1717560000000",
          "firebaseUid": "test-user-123",
          "name": "Interval Training",
          "type": "cardio",
          "duration": 45,
          "date": "2025-06-05T17:00:00.000Z",
          "notes": "Planning to focus on speed intervals",
          "exercises": [
            {
              "id": "1717560001000",
              "name": "Treadmill Intervals",
              "duration": "30",
              "distance": "5.0",
              "intensity": "8",
              "heartRate": "160",
              "calories": 350
            },
            {
              "id": "1717560002000",
              "name": "Cooldown Walk",
              "duration": "15",
              "distance": "1.2",
              "intensity": "3",
              "heartRate": "110",
              "calories": 80
            }
          ],
          "status": "upcoming",
          "calories": 430,
          "createdAt": "2025-06-03T10:15:00.000Z",
          "updatedAt": "2025-06-03T10:15:00.000Z",
          "planId": "cardio-beginner-6wk", // This is a plan workout
          "planEnrollmentId": "enrollment-user123-plan-cardio",
          "planWeek": 1,
          "planDay": 2
        },
        {
          "id": "1717732800000",
          "firebaseUid": "test-user-123",
          "name": "Push Day",
          "type": "strength",
          "duration": 60,
          "date": "2025-06-07T10:00:00.000Z",
          "notes": "Planning to focus on chest and shoulders",
          "exercises": [
            {
              "id": "1717732801000",
              "name": "Incline Bench Press",
              "sets": "4",
              "reps": "10",
              "weight": "60",
              "rpe": "7",
              "restTime": "90",
              "calories": 130
            },
            {
              "id": "1717732802000",
              "name": "Military Press",
              "sets": "4",
              "reps": "8",
              "weight": "40",
              "rpe": "8",
              "restTime": "120",
              "calories": 110
            },
            {
              "id": "1717732803000",
              "name": "Tricep Pushdowns",
              "sets": "3",
              "reps": "12",
              "weight": "25",
              "rpe": "7",
              "restTime": "60",
              "calories": 85
            }
          ],
          "status": "upcoming",
          "calories": 325,
          "createdAt": "2025-06-03T11:30:00.000Z",
          "updatedAt": "2025-06-03T11:30:00.000Z",
          "planId": "strength-beginner-12wk", // This is a plan workout
          "planEnrollmentId": "enrollment-user123-plan-strength",
          "planWeek": 1,
          "planDay": 1
        }
      ];
      
      // Filter workouts based on selected filter
      let filteredWorkouts;
      if (filter === 'all') {
        filteredWorkouts = mockWorkouts;
      } else if (filter === 'plan') {
        filteredWorkouts = mockWorkouts.filter(workout => workout.planId);
      } else { // custom
        filteredWorkouts = mockWorkouts.filter(workout => !workout.planId);
      }
      
      // Sort by date (upcoming first, then most recent)
      filteredWorkouts.sort((a, b) => new Date(a.date) - new Date(b.date));
      
      setWorkouts(filteredWorkouts);
    } catch (error) {
      console.error('Error fetching workouts:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const renderWorkoutItem = ({ item }) => {
    const workoutDate = new Date(item.date);
    const isPlanWorkout = !!item.planId;
    
    // Get workout type color
    const getWorkoutTypeColor = (type) => {
      switch (type.toLowerCase()) {
        case 'strength':
          return colors.workoutTypes?.strength || colors.error;
        case 'cardio':
          return colors.workoutTypes?.cardio || colors.primary;
        case 'flexibility':
          return colors.workoutTypes?.flexibility || colors.info;
        case 'hiit':
          return colors.workoutTypes?.hiit || colors.warning;
        default:
          return colors.workoutTypes?.other || colors.accent;
      }
    };
    
    // Get workout icon
    const getWorkoutIcon = (type) => {
      switch (type.toLowerCase()) {
        case 'strength':
          return 'barbell-outline';
        case 'cardio':
          return 'heart-outline';
        case 'flexibility':
          return 'body-outline';
        case 'hiit':
          return 'flash-outline';
        default:
          return 'fitness-outline';
      }
    };
    
    return (
      <TouchableOpacity
        style={[styles.workoutCard, { 
          backgroundColor: colors.surface,
          borderRadius: borderRadius.lg,
          marginBottom: spacing[4],
          shadowColor: colors.shadow,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
          elevation: 2,
        }]}
        onPress={() => {
          // Navigate to workout details
          console.log('Navigate to workout details:', item.id);
        }}
      >
        <View style={[styles.workoutHeader, { 
          flexDirection: 'row',
          alignItems: 'center',
          padding: spacing[4],
          borderBottomWidth: 1,
          borderBottomColor: colors.border
        }]}>
          <View style={[styles.workoutIconContainer, { 
            backgroundColor: getWorkoutTypeColor(item.type),
            width: 40,
            height: 40,
            borderRadius: 20,
            justifyContent: 'center',
            alignItems: 'center',
            marginRight: spacing[3]
          }]}>
            <Ionicons name={getWorkoutIcon(item.type)} size={20} color={colors.textInverse} />
          </View>
          
          <View style={{ flex: 1 }}>
            <Text style={[styles.workoutName, { 
              color: colors.text,
              fontSize: 16,
              fontWeight: '600'
            }]}>
              {item.name}
            </Text>
            
            <Text style={[styles.workoutDate, { 
              color: colors.textSecondary,
              fontSize: 14
            }]}>
              {workoutDate.toLocaleDateString()} • {workoutDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </Text>
          </View>
          
          {isPlanWorkout && (
            <View style={[styles.planBadge, { 
              backgroundColor: colors.primary + '20', // 20% opacity
              paddingHorizontal: spacing[2],
              paddingVertical: spacing[1],
              borderRadius: borderRadius.sm,
              marginLeft: spacing[2]
            }]}>
              <Text style={[styles.planBadgeText, { 
                color: colors.primary,
                fontSize: 12,
                fontWeight: '500'
              }]}>
                Plan
              </Text>
            </View>
          )}
        </View>
        
        <View style={[styles.workoutDetails, { padding: spacing[4] }]}>
          <View style={[styles.workoutStats, { flexDirection: 'row' }]}>
            <View style={[styles.statItem, { marginRight: spacing[4] }]}>
              <Ionicons name="time-outline" size={16} color={colors.textSecondary} style={{ marginRight: 4 }} />
              <Text style={[styles.statText, { color: colors.textSecondary }]}>
                {item.duration} min
              </Text>
            </View>
            
            <View style={styles.statItem}>
              <Ionicons name="flame-outline" size={16} color={colors.textSecondary} style={{ marginRight: 4 }} />
              <Text style={[styles.statText, { color: colors.textSecondary }]}>
                {item.calories} cal
              </Text>
            </View>
            
            <View style={[styles.statusBadge, { 
              marginLeft: 'auto',
              paddingHorizontal: spacing[2],
              paddingVertical: spacing[1],
              borderRadius: borderRadius.sm,
              backgroundColor: item.status === 'completed' 
                ? colors.success + '20' 
                : colors.warning + '20'
            }]}>
              <Text style={[styles.statusText, { 
                color: item.status === 'completed' ? colors.success : colors.warning,
                fontSize: 12,
                fontWeight: '500'
              }]}>
                {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
              </Text>
            </View>
          </View>
          
          {item.exercises && (
            <View style={[styles.exercisesList, { marginTop: spacing[3] }]}>
              <Text style={[styles.exercisesTitle, { 
                color: colors.text,
                fontSize: 14,
                fontWeight: '500',
                marginBottom: spacing[2]
              }]}>
                Exercises:
              </Text>
              
              {item.exercises.slice(0, 2).map((exercise, index) => (
                <Text key={exercise.id} style={[styles.exerciseItem, { 
                  color: colors.textSecondary,
                  fontSize: 14,
                  marginBottom: index < item.exercises.slice(0, 2).length - 1 ? spacing[1] : 0
                }]}>
                  • {exercise.name}
                </Text>
              ))}
              
              {item.exercises.length > 2 && (
                <Text style={[styles.moreExercises, { 
                  color: colors.primary,
                  fontSize: 14,
                  marginTop: spacing[1]
                }]}>
                  +{item.exercises.length - 2} more
                </Text>
              )}
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };
  
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { 
        paddingHorizontal: spacing[4],
        paddingTop: spacing[4],
        paddingBottom: spacing[2]
      }]}>
        <Text style={[styles.title, { 
          color: colors.text,
          fontSize: 24,
          fontWeight: '700'
        }]}>
          Workouts
        </Text>
      </View>
      
      {/* Filter tabs */}
      <View style={[styles.filterContainer, { 
        flexDirection: 'row',
        paddingHorizontal: spacing[4],
        marginBottom: spacing[4]
      }]}>
        <TouchableOpacity
          style={[
            styles.filterButton,
            { 
              backgroundColor: filter === 'all' ? colors.primary : colors.surfaceVariant,
              borderRadius: borderRadius.full,
              paddingVertical: spacing[2],
              paddingHorizontal: spacing[4],
              marginRight: spacing[2]
            }
          ]}
          onPress={() => setFilter('all')}
        >
          <Text style={[
            styles.filterText,
            { 
              color: filter === 'all' ? colors.textInverse : colors.text,
              fontWeight: '500'
            }
          ]}>
            All
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.filterButton,
            { 
              backgroundColor: filter === 'plan' ? colors.primary : colors.surfaceVariant,
              borderRadius: borderRadius.full,
              paddingVertical: spacing[2],
              paddingHorizontal: spacing[4],
              marginRight: spacing[2]
            }
          ]}
          onPress={() => setFilter('plan')}
        >
          <Text style={[
            styles.filterText,
            { 
              color: filter === 'plan' ? colors.textInverse : colors.text,
              fontWeight: '500'
            }
          ]}>
            Plan
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.filterButton,
            { 
              backgroundColor: filter === 'custom' ? colors.primary : colors.surfaceVariant,
              borderRadius: borderRadius.full,
              paddingVertical: spacing[2],
              paddingHorizontal: spacing[4]
            }
          ]}
          onPress={() => setFilter('custom')}
        >
          <Text style={[
            styles.filterText,
            { 
              color: filter === 'custom' ? colors.textInverse : colors.text,
              fontWeight: '500'
            }
          ]}>
            Custom
          </Text>
        </TouchableOpacity>
      </View>
      
      {/* Workouts list */}
      {loading ? (
        <View style={[styles.loadingContainer, { flex: 1, justifyContent: 'center', alignItems: 'center' }]}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={{ color: colors.textSecondary, marginTop: spacing[2] }}>Loading workouts...</Text>
        </View>
      ) : (
        <FlatList
          data={workouts}
          keyExtractor={item => item.id}
          renderItem={renderWorkoutItem}
          contentContainerStyle={{ padding: spacing[4] }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={[styles.emptyContainer, { 
              padding: spacing[6],
              alignItems: 'center',
              justifyContent: 'center'
            }]}>
              <Ionicons name="barbell-outline" size={48} color={colors.textTertiary} />
              <Text style={[styles.emptyText, { 
                color: colors.textSecondary,
                fontSize: 16,
                textAlign: 'center',
                marginTop: spacing[4]
              }]}>
                No workouts found. Create a new workout or enroll in a plan to get started.
              </Text>
            </View>
          }
        />
      )}
      
      {/* FAB for adding new workout */}
      <TouchableOpacity
        style={[styles.fab, { 
          position: 'absolute',
          right: spacing[4],
          bottom: spacing[4],
          width: 56,
          height: 56,
          borderRadius: 28,
          backgroundColor: colors.primary,
          justifyContent: 'center',
          alignItems: 'center',
          ...styles.shadow
        }]}
        onPress={() => {
          // Navigate to create workout screen
          console.log('Navigate to create workout screen');
        }}
      >
        <Ionicons name="add" size={24} color={colors.textInverse} />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
  },
  title: {
  },
  filterContainer: {
  },
  filterButton: {
  },
  filterText: {
  },
  workoutCard: {
  },
  workoutHeader: {
  },
  workoutIconContainer: {
  },
  workoutName: {
  },
  workoutDate: {
  },
  planBadge: {
  },
  planBadgeText: {
  },
  workoutDetails: {
  },
  workoutStats: {
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statText: {
    fontSize: 14,
  },
  statusBadge: {
  },
  statusText: {
  },
  exercisesList: {
  },
  exercisesTitle: {
  },
  exerciseItem: {
  },
  moreExercises: {
  },
  loadingContainer: {
  },
  emptyContainer: {
  },
  emptyText: {
  },
  fab: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
});
