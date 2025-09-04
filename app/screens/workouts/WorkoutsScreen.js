import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import React, { useEffect, useState } from 'react';
import {
  FlatList,
  Modal,
  Platform,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import AppHeader from '../../components/common/AppHeader';
import Card from '../../components/common/Card';
import NotificationIcon from '../../components/notifications/NotificationIcon';
import { useTheme } from '../../context/ThemeContext';
import workoutService from '../../services/workoutService';

// Mock data - in a real app, this would come from a service or API
// const mockWorkouts = [
//   {
//     id: '1',
//     name: 'Morning Cardio',
//     type: 'cardio',
//     duration: 30,
//     date: new Date(Date.now() - 86400000), // yesterday
//     calories: 320,
//     status: 'completed',
//   },
//   {
//     id: '2',
//     name: 'Upper Body Strength',
//     type: 'strength',
//     duration: 45,
//     date: new Date(Date.now() - 172800000), // 2 days ago
//     calories: 280,
//     status: 'completed',
//   },
//   {
//     id: '3',
//     name: 'Yoga Flow',
//     type: 'flexibility',
//     duration: 40,
//     date: new Date(Date.now() - 259200000), // 3 days ago
//     calories: 180,
//     status: 'completed',
//   },
//   {
//     id: '4',
//     name: 'Lower Body Focus',
//     type: 'strength',
//     duration: 50,
//     date: new Date(Date.now() + 86400000), // tomorrow
//     calories: 0, // not completed yet
//     status: 'upcoming',
//   },
//   {
//     id: '5',
//     name: 'HIIT Session',
//     type: 'hiit',
//     duration: 25,
//     date: new Date(Date.now() + 172800000), // 2 days from now
//     calories: 0, // not completed yet
//     status: 'upcoming',
//   },
// ];

const WorkoutsScreen = ({ navigation }) => {
  const { colors } = useTheme();
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'completed', 'upcoming'
  const [refreshing, setRefreshing] = useState(false);
  const [workouts, setWorkouts] = useState([]);
  
  // Date selection states
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [datePickerMode, setDatePickerMode] = useState('calendar');
  const [filteredWorkouts, setFilteredWorkouts] = useState({
    workouts: [],
    hasWorkoutsForDate: false
  });
  
  // Load workouts from storage
  const loadWorkouts = async () => {
    try {
      setRefreshing(true);
      const data = await workoutService.getWorkouts();
      setWorkouts(data);
    } catch (error) {
      console.error('Error loading workouts:', error);
    } finally {
      setRefreshing(false);
    }
  };
  
  // Load workouts on initial render and when screen comes into focus
  useEffect(() => {
    loadWorkouts();
    
    const unsubscribe = navigation.addListener('focus', () => {
      loadWorkouts();
    });
    
    return () => unsubscribe();
  }, [navigation]);
  // Set up tab press handler to refresh when tab is pressed while already on this screen
  useEffect(() => {
    if (navigation.getParent()) {
      const tabNavigation = navigation.getParent();
      const tabBarListener = tabNavigation.addListener('tabPress', (e) => {
        // Check if the Workouts tab was pressed and we're already on the Workouts screen
        if (navigation.isFocused() && e.target.includes('Workouts')) {
          // Refresh data
          loadWorkouts();
        }
      });
      
      return tabBarListener;
    }
  }, [navigation]);
  
  // Filter workouts when selected date or workouts change
  useEffect(() => {
    filterWorkoutsByDate();
  }, [selectedDate, workouts, activeTab]);
  
  const onRefresh = () => {
    loadWorkouts();
  };
  
  // Date handling functions
  const handleDateChange = (event, date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (date) {
      setSelectedDate(date);
    }
  };
  
  const showDatePickerModal = () => {
    setShowDatePicker(true);
  };
  
  const goToPreviousDay = () => {
    const prevDay = new Date(selectedDate);
    prevDay.setDate(prevDay.getDate() - 1);
    setSelectedDate(prevDay);
  };
  
  const goToNextDay = () => {
    const nextDay = new Date(selectedDate);
    nextDay.setDate(nextDay.getDate() + 1);
    const today = new Date();
    // Don't allow selecting future dates beyond today
    if (nextDay <= today) {
      setSelectedDate(nextDay);
    }
  };
  
  const goToToday = () => {
    setSelectedDate(new Date());
  };
  
  const isToday = (date) => {
    const today = new Date();
    return date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear();
  };
  
  // Filter workouts based on selected date and active tab
  const filterWorkoutsByDate = () => {
    // Format selected date to YYYY-MM-DD for comparison
    const selectedDateStr = selectedDate.toISOString().split('T')[0];
    
    // Filter workouts that match the selected date
    const dateFilteredWorkouts = workouts.filter(workout => {
      const workoutDate = new Date(workout.date).toISOString().split('T')[0];
      return workoutDate === selectedDateStr;
    });
    
    // Store all workouts for the selected date before applying tab filter
    const hasWorkoutsForDate = dateFilteredWorkouts.length > 0;
    
    // Apply tab filter
    const tabAndDateFiltered = dateFilteredWorkouts.filter(workout => {
      if (activeTab === 'all') return true;
      return workout.status === activeTab;
    });
    
    setFilteredWorkouts({
      workouts: tabAndDateFiltered,
      hasWorkoutsForDate: hasWorkoutsForDate
    });
  };
  
  // Format date to readable string
  const formatDate = (date) => {
    // Check if date is a string and convert to Date object if needed
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    
    // Check if date is valid
    if (!(dateObj instanceof Date) || isNaN(dateObj)) {
      return 'Invalid date';
    }
    
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    try {
      if (dateObj.toDateString() === today.toDateString()) {
        return 'Today';
      } else if (dateObj.toDateString() === tomorrow.toDateString()) {
        return 'Tomorrow';
      } else if (dateObj.toDateString() === yesterday.toDateString()) {
        return 'Yesterday';
      } else {
        return dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      }
    } catch (error) {
      console.error('Error formatting date:', error);
      return 'Date error';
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
  
  // Render workout item
  const renderWorkoutItem = ({ item }) => (
    <TouchableOpacity
      onPress={() => navigation.navigate('WorkoutDetails', { workoutId: item.id })}
      activeOpacity={0.7}
    >
      <Card style={styles.workoutCard}>
        <View style={styles.workoutHeader}>
          <View style={[styles.workoutTypeIcon, { backgroundColor: getWorkoutColor(item.type) }]}>
            <Ionicons name={getWorkoutIcon(item.type)} size={20} color="white" />
          </View>
          <View style={styles.workoutInfo}>
            <View style={styles.workoutNameRow}>
              <Text style={[styles.workoutName, { color: colors.text }]} numberOfLines={1}>
                {item.name}
              </Text>
              <View style={[
                styles.statusBadge, 
                { 
                  backgroundColor: item.status === 'completed' 
                    ? colors.success + '20' 
                    : colors.primary + '20' 
                }
              ]}>
                {item.status === 'completed' && (
                  <Ionicons 
                    name="checkmark-circle" 
                    size={12} 
                    color={colors.success}
                    style={styles.statusIcon}
                  />
                )}
                <Text style={[
                  styles.statusText, 
                  { 
                    color: item.status === 'completed' 
                      ? colors.success 
                      : colors.primary 
                  }
                ]}>
                  {item.status === 'completed' ? 'Completed' : 'Upcoming'}
                </Text>
              </View>
            </View>
            <Text style={[styles.workoutDate, { color: colors.textSecondary }]}>
              {formatDate(item.date)}
            </Text>
          </View>
        </View>
        
        <View style={styles.workoutDetails}>
          <View style={styles.workoutDetail}>
            <View style={[styles.detailIconContainer, { backgroundColor: colors.primary + '15' }]}>
              <Ionicons name="time" size={14} color={colors.primary} />
            </View>
            <Text style={[styles.detailText, { color: colors.textSecondary }]}>
              {item.duration} min
            </Text>
          </View>
          
          <View style={styles.workoutDetail}>
            <View style={[styles.detailIconContainer, { backgroundColor: colors.accent + '15' }]}>
              <Ionicons 
                name="flame" 
                size={14} 
                color={colors.accent} 
              />
            </View>
            <Text style={[
              styles.detailText, 
              { color: colors.textTertiary }
            ]}>
              {item.status === 'completed' ? (
                <Text style={{ color: colors.accent, fontWeight: '600' }}>{item.calories}</Text>
              ) : (
                <>
                  Est.{' '}
                  <Text style={{ color: colors.accent, fontWeight: '600' }}>
                    {item.calories || '~'}
                  </Text>
                </>
              )}
            </Text>
          </View>
          
          {/* Display exercise count */}
          {item.exercises && item.exercises.length > 0 && (
            <View style={styles.workoutDetail}>
              <View style={[styles.detailIconContainer, { backgroundColor: colors.chart.purple + '15' }]}>
                <Ionicons name="barbell" size={14} color={colors.chart.purple} />
              </View>
              <Text style={[styles.detailText, { color: colors.textSecondary }]}>
                {item.exercises.length} {item.exercises.length === 1 ? 'exercise' : 'exercises'}
              </Text>
            </View>
          )}
          
          <View style={[styles.chevronContainer, { backgroundColor: colors.surfaceVariant }]}>
            <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
          </View>
        </View>
      </Card>
    </TouchableOpacity>
  );
  
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <AppHeader 
        title="Workouts" 
        showLogo={true}
        rightIcon={<NotificationIcon />}
      />
      
      {/* Date Selector */}
      <View style={[styles.dateSelector, { backgroundColor: colors.surface, shadowColor: colors.shadow }]}>
        <TouchableOpacity 
          style={styles.dateArrow}
          onPress={goToPreviousDay}
        >
          <View style={[styles.arrowContainer, { backgroundColor: colors.surfaceVariant }]}>
            <Ionicons name="chevron-back" size={20} color={colors.primary} />
          </View>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.dateDisplay, { backgroundColor: colors.primaryContainer }]}
          onPress={showDatePickerModal}
        >
          <View style={styles.iconTextContainer}>
            <View style={styles.iconContainer}>
              <Ionicons name="calendar-outline" size={18} color={colors.primary} />
            </View>
            <Text style={[styles.dateText, { color: colors.onPrimaryContainer }]}>
              {isToday(selectedDate) ? 'Today' : formatDate(selectedDate)}
            </Text>
          </View>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.dateArrow}
          onPress={goToNextDay}
          disabled={isToday(selectedDate)}
        >
          <View style={[styles.arrowContainer, { 
            backgroundColor: isToday(selectedDate) ? colors.surfaceVariant + '80' : colors.surfaceVariant 
          }]}>
            <Ionicons 
              name="chevron-forward" 
              size={20} 
              color={isToday(selectedDate) ? colors.textDisabled : colors.primary} 
            />
          </View>
        </TouchableOpacity>
      </View>
      
      {!isToday(selectedDate) && (
        <TouchableOpacity 
          style={[styles.todayButton, { backgroundColor: colors.primaryContainer }]}
          onPress={goToToday}
        >
          <Ionicons name="today-outline" size={16} color={colors.onPrimaryContainer} style={{marginRight: 4}} />
          <Text style={[styles.todayButtonText, { color: colors.onPrimaryContainer }]}>
            Go to Today
          </Text>
        </TouchableOpacity>
      )}
      
      {/* Date Picker Modal */}
      {showDatePicker && (
        Platform.OS === 'ios' ? (
          <Modal
            transparent={true}
            animationType="slide"
            visible={showDatePicker}
          >
            <View style={styles.datePickerModalContainer}>
              <View style={[styles.datePickerContainer, { backgroundColor: colors.surface }]}>
                <View style={styles.datePickerHeader}>
                  <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                    <Text style={[styles.datePickerCancel, { color: colors.primary }]}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                    <Text style={[styles.datePickerDone, { color: colors.primary }]}>Done</Text>
                  </TouchableOpacity>
                </View>
                <DateTimePicker
                  value={selectedDate}
                  mode="date"
                  display="spinner"
                  onChange={handleDateChange}
                  maximumDate={new Date()}
                  style={styles.datePicker}
                />
              </View>
            </View>
          </Modal>
        ) : (
          <DateTimePicker
            value={selectedDate}
            mode="date"
            display="default"
            onChange={handleDateChange}
            maximumDate={new Date()}
          />
        )
      )}
      
      <View style={[styles.content, { backgroundColor: colors.background }]}>
        {/* Always show the tab selector */}
        <View style={[styles.tabContainer, { backgroundColor: colors.surface }]}>
          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === 'all' && [styles.activeTab, { borderBottomColor: colors.primary }]
            ]}
            onPress={() => setActiveTab('all')}
          >
            <Text style={[
              styles.tabText,
              { color: colors.textSecondary },
              activeTab === 'all' && { color: colors.primary, fontWeight: '600' }
            ]}>
              All
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === 'upcoming' && [styles.activeTab, { borderBottomColor: colors.primary }]
            ]}
            onPress={() => setActiveTab('upcoming')}
          >
            <Text style={[
              styles.tabText,
              { color: colors.textSecondary },
              activeTab === 'upcoming' && { color: colors.primary, fontWeight: '600' }
            ]}>
              Upcoming
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === 'completed' && [styles.activeTab, { borderBottomColor: colors.primary }]
            ]}
            onPress={() => setActiveTab('completed')}
          >
            <Text style={[
              styles.tabText,
              { color: colors.textSecondary },
              activeTab === 'completed' && { color: colors.primary, fontWeight: '600' }
            ]}>
              Completed
            </Text>
          </TouchableOpacity>
        </View>

        {filteredWorkouts.workouts.length > 0 ? (
          /* Workout list with data */
          <FlatList
            data={filteredWorkouts.workouts}
            renderItem={renderWorkoutItem}
            keyExtractor={item => item.id}
            contentContainerStyle={styles.workoutList}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={[colors.primary]}
                tintColor={colors.primary}
              />
            }
          />
        ) : (
          /* Empty state - different based on whether there are workouts for this date */
          <View style={styles.emptyContainer}>
            {filteredWorkouts.hasWorkoutsForDate && activeTab !== 'all' ? (
              /* No workouts match the current filter but workouts exist for this date */
              <>
                <Ionicons name="filter-outline" size={60} color={colors.textTertiary} />
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                  No {activeTab} workouts found on {formatDate(selectedDate)}
                </Text>
              </>
            ) : (
              /* No workouts at all for this date */
              <>
                <Ionicons name="fitness-outline" size={60} color={colors.textTertiary} />
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                  {isToday(selectedDate) 
                    ? 'No workouts found today' 
                    : `No workouts found on ${formatDate(selectedDate)}`}
                </Text>
                <TouchableOpacity
                  style={[styles.emptyButton, { backgroundColor: colors.primary }]}
                  onPress={() => navigation.navigate('AddWorkout', { selectedDate })}
                >
                  <Text style={[styles.emptyButtonText, { color: colors.textInverse }]}>
                    Add Workout
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        )}
      </View>
      
      <TouchableOpacity 
        style={[styles.fab, { backgroundColor: colors.primary }]}
        onPress={() => navigation.navigate('AddWorkout', { selectedDate })}
      >
        <Ionicons name="add" size={24} color="white" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 40,
    paddingBottom: 16,
    paddingHorizontal: 20,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  // Date selector styles
  dateSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 8,
    borderRadius: 12,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  dateArrow: {
    padding: 4,
  },
  arrowContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dateDisplay: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    justifyContent: 'center',
  },
  iconTextContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dateText: {
    fontSize: 16,
    marginLeft: 8,
    fontWeight: '600',
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  todayButton: {
    flexDirection: 'row',
    alignSelf: 'center',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 16,
    marginBottom: 8,
  },
  todayButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  datePickerModalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  datePickerContainer: {
    padding: 16,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  datePickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  datePickerCancel: {
    fontSize: 16,
    fontWeight: '500',
  },
  datePickerDone: {
    fontSize: 16,
    fontWeight: '600',
  },
  datePicker: {
    height: 200,
  },
  content: {
    flex: 1,
    paddingTop: 0,
  },
  tabContainer: {
    flexDirection: 'row',
    borderRadius: 10,
    marginHorizontal: 16,
    marginTop: 0,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  tab: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomWidth: 2,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
  },
  workoutList: {
    padding: 16,
    paddingTop: 0,
    paddingBottom: 80,
  },
  workoutCard: {
    marginBottom: 16,
    position: 'relative',
  },
  workoutHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  workoutTypeIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  workoutInfo: {
    flex: 1,
  },
  workoutNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  chevronContainer: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 'auto',
    marginBottom: 8,
  },
  workoutName: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
    marginRight: 8,
  },
  workoutDate: {
    fontSize: 14,
  },
  workoutDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  workoutDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
    marginBottom: 8,
  },
  detailIconContainer: {
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 4,
  },
  detailText: {
    fontSize: 14,
    marginLeft: 4,
  },
  statusBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusIcon: {
    marginRight: 3,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '500',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    marginTop: 20,
  },
  emptyFilteredContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 16,
    marginTop: 16,
    marginBottom: 24,
  },
  emptyButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  emptyButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
});

export default WorkoutsScreen;
