import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import AppHeader from '../../components/common/AppHeader';
import Card from '../../components/common/Card';
import bodyMetricsService from '../../services/bodyMetricsService';

const BodyMetricsCalendarScreen = ({ navigation }) => {
  const { colors } = useTheme();
  const [loading, setLoading] = useState(true);
  const [weeksWithMetrics, setWeeksWithMetrics] = useState([]);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedWeek, setSelectedWeek] = useState(null);
  const [selectedWeekMetrics, setSelectedWeekMetrics] = useState(null);
  const [currentWeek, setCurrentWeek] = useState(bodyMetricsService.getCurrentWeek());
  
  // Load data on mount
  useEffect(() => {
    loadData();
  }, []);
  
  // Load data when year changes
  useEffect(() => {
    loadData();
  }, [selectedYear]);
  
  // Load metrics data
  const loadData = async () => {
    try {
      setLoading(true);
      
      // Get all weeks with metrics
      const weeks = await bodyMetricsService.getWeeksWithMetrics();
      setWeeksWithMetrics(weeks);
      
      // Set current week
      const currentWeekNum = bodyMetricsService.getCurrentWeek();
      setCurrentWeek(currentWeekNum);
      
    } catch (error) {
      console.error('Error loading calendar data:', error);
    } finally {
      setLoading(false);
    }
  };
  
  // Handle week selection
  const handleSelectWeek = async (year, week) => {
    try {
      // Create a weekKey
      const weekKey = `${year}-${week}`;
      
      // Check if this week has metrics
      const hasMetrics = await bodyMetricsService.hasMetricsForWeek(weekKey);
      
      if (hasMetrics) {
        // Get metrics for this week
        const metrics = await bodyMetricsService.getMetricsByWeekKey(weekKey);
        setSelectedWeekMetrics(metrics);
      } else {
        setSelectedWeekMetrics(null);
      }
      
      // Set selected week
      setSelectedWeek({ year, week, weekKey });
      
    } catch (error) {
      console.error('Error selecting week:', error);
    }
  };
  
  // Navigate to edit metrics for selected week
  const handleEditMetrics = () => {
    if (!selectedWeek) return;
    
    // Calculate a date in this week to pass to the edit screen
    const year = selectedWeek.year;
    const weekNumber = selectedWeek.week;
    const simple = new Date(year, 0, 1 + (weekNumber - 1) * 7);
    
    navigation.navigate('BodyMetrics', { selectedDate: simple });
  };
  
  // Generate weeks for the selected year
  const generateWeeksForYear = (year) => {
    const weeksInYear = getWeeksInYear(year);
    const weeks = [];
    
    for (let week = 1; week <= weeksInYear; week++) {
      weeks.push({ year, week, weekKey: `${year}-${week}` });
    }
    
    return weeks;
  };
  
  // Check if a week has metrics
  const hasMetricsForWeek = (year, week) => {
    return weeksWithMetrics.some(w => w.year === year && w.week === week);
  };
  
  // Check if a week is the current week
  const isCurrentWeek = (year, week) => {
    return year === new Date().getFullYear() && week === currentWeek;
  };
  
  // Check if a week is selected
  const isSelectedWeek = (year, week) => {
    return selectedWeek && selectedWeek.year === year && selectedWeek.week === week;
  };
  
  // Get week dates (start and end)
  const getWeekDates = (year, week) => {
    const simple = new Date(year, 0, 1 + (week - 1) * 7);
    const dayOfWeek = simple.getDay();
    const startDate = new Date(simple);
    startDate.setDate(simple.getDate() - dayOfWeek);
    
    const endDate = new Date(startDate);
    endDate.setDate(startDate.getDate() + 6);
    
    return {
      start: startDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      end: endDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    };
  };
  
  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'short',
      month: 'short', 
      day: 'numeric'
    });
  };
  
  // Navigate to previous year
  const goToPreviousYear = () => {
    setSelectedYear(prev => prev - 1);
    setSelectedWeek(null);
    setSelectedWeekMetrics(null);
  };
  
  // Navigate to next year
  const goToNextYear = () => {
    const nextYear = selectedYear + 1;
    if (nextYear <= new Date().getFullYear()) {
      setSelectedYear(nextYear);
      setSelectedWeek(null);
      setSelectedWeekMetrics(null);
    }
  };
  
  // Go to current week
  const goToCurrentWeek = () => {
    const currentYear = new Date().getFullYear();
    setSelectedYear(currentYear);
    handleSelectWeek(currentYear, currentWeek);
  };
  
  // Group weeks by month
  const groupWeeksByMonth = (weeks) => {
    const monthGroups = {};
    
    weeks.forEach(week => {
      // Get the month for this week (use the middle of the week to determine month)
      const weekDate = new Date(week.year, 0, 1 + (week.week - 1) * 7);
      const month = weekDate.getMonth();
      
      if (!monthGroups[month]) {
        monthGroups[month] = [];
      }
      
      monthGroups[month].push(week);
    });
    
    return monthGroups;
  };
  
  // Get month name
  const getMonthName = (monthIndex) => {
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    return months[monthIndex];
  };
  
  // Render loading state
  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <AppHeader 
          title="Metrics Calendar"
          showBackButton={true}
          onBackPress={() => navigation.goBack()}
        />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Loading calendar data...</Text>
        </View>
      </View>
    );
  }
  
  // Get all weeks for the selected year
  const weeksForYear = generateWeeksForYear(selectedYear);
  
  // Group weeks by month
  const monthGroups = groupWeeksByMonth(weeksForYear);
  
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <AppHeader 
        title="Metrics Calendar"
        showBackButton={true}
        onBackPress={() => navigation.goBack()}
      />
      
      <View style={styles.content}>
        {/* Year selector */}
        <View style={[styles.yearSelector, { backgroundColor: colors.surface }]}>
          <TouchableOpacity 
            style={styles.yearArrow}
            onPress={goToPreviousYear}
          >
            <Ionicons name="chevron-back" size={24} color={colors.primary} />
          </TouchableOpacity>
          
          <Text style={[styles.yearText, { color: colors.text }]}>{selectedYear}</Text>
          
          <TouchableOpacity 
            style={styles.yearArrow}
            onPress={goToNextYear}
            disabled={selectedYear === new Date().getFullYear()}
          >
            <Ionicons 
              name="chevron-forward" 
              size={24} 
              color={selectedYear === new Date().getFullYear() ? colors.textDisabled : colors.primary} 
            />
          </TouchableOpacity>
        </View>
        
        {/* Today button */}
        {selectedYear === new Date().getFullYear() && !isSelectedWeek(new Date().getFullYear(), currentWeek) && (
          <TouchableOpacity 
            style={[styles.todayButton, { backgroundColor: colors.primary }]}
            onPress={goToCurrentWeek}
          >
            <Ionicons name="today" size={18} color={colors.textInverse} style={styles.todayIcon} />
            <Text style={[styles.todayText, { color: colors.textInverse }]}>Go to Current Week</Text>
          </TouchableOpacity>
        )}
        
        <ScrollView 
          style={styles.calendarContainer}
          contentContainerStyle={styles.calendarContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Calendar grid by month */}
          {Object.keys(monthGroups).map(month => (
            <View key={month} style={styles.monthContainer}>
              <Text style={[styles.monthTitle, { color: colors.text }]}>
                {getMonthName(parseInt(month))}
              </Text>
              
              <View style={styles.weeksGrid}>
                {monthGroups[month].map(week => (
                  <TouchableOpacity
                    key={week.weekKey}
                    style={[
                      styles.weekItem,
                      hasMetricsForWeek(week.year, week.week) && [
                        styles.weekWithMetrics,
                        { backgroundColor: colors.primary + '20' }
                      ],
                      isCurrentWeek(week.year, week.week) && [
                        styles.currentWeek,
                        { borderColor: colors.primary }
                      ],
                      isSelectedWeek(week.year, week.week) && [
                        styles.selectedWeek,
                        { backgroundColor: colors.primary }
                      ]
                    ]}
                    onPress={() => handleSelectWeek(week.year, week.week)}
                  >
                    <Text style={[
                      styles.weekNumber,
                      { color: colors.text },
                      isSelectedWeek(week.year, week.week) && { color: colors.textInverse }
                    ]}>
                      {week.week}
                    </Text>
                    <Text style={[
                      styles.weekDates,
                      { color: colors.textSecondary },
                      isSelectedWeek(week.year, week.week) && { color: colors.textInverse }
                    ]}>
                      {getWeekDates(week.year, week.week).start}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ))}
        </ScrollView>
        
        {/* Selected week details */}
        {selectedWeek && (
          <Card style={[styles.weekDetailsCard, { backgroundColor: colors.surface }]}>
            <View style={styles.weekHeader}>
              <View>
                <Text style={[styles.weekTitle, { color: colors.text }]}>
                  Week {selectedWeek.week}, {selectedWeek.year}
                </Text>
                <Text style={[styles.weekDatesText, { color: colors.textSecondary }]}>
                  {getWeekDates(selectedWeek.year, selectedWeek.week).start} - {getWeekDates(selectedWeek.year, selectedWeek.week).end}
                </Text>
              </View>
              
              <TouchableOpacity
                style={[styles.editButton, { backgroundColor: colors.primary }]}
                onPress={handleEditMetrics}
              >
                <Ionicons name="create" size={18} color={colors.textInverse} />
                <Text style={[styles.editButtonText, { color: colors.textInverse }]}>
                  {selectedWeekMetrics ? 'Edit' : 'Add'}
                </Text>
              </TouchableOpacity>
            </View>
            
            {selectedWeekMetrics ? (
              <View style={styles.metricsGrid}>
                {/* Weight */}
                <View style={[styles.metricItem, { borderColor: colors.border }]}>
                  <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Weight</Text>
                  <Text style={[styles.metricValue, { color: colors.text }]}>
                    {selectedWeekMetrics.metrics.weight} kg
                  </Text>
                </View>
                
                {/* Body Fat */}
                <View style={[styles.metricItem, { borderColor: colors.border }]}>
                  <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Body Fat</Text>
                  <Text style={[styles.metricValue, { color: colors.text }]}>
                    {selectedWeekMetrics.metrics.bodyFat}%
                  </Text>
                </View>
                
                {/* Waist */}
                <View style={[styles.metricItem, { borderColor: colors.border }]}>
                  <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Waist</Text>
                  <Text style={[styles.metricValue, { color: colors.text }]}>
                    {selectedWeekMetrics.metrics.measurements.waist} cm
                  </Text>
                </View>
                
                {/* Chest */}
                <View style={[styles.metricItem, { borderColor: colors.border }]}>
                  <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Chest</Text>
                  <Text style={[styles.metricValue, { color: colors.text }]}>
                    {selectedWeekMetrics.metrics.measurements.chest || '-'} cm
                  </Text>
                </View>
              </View>
            ) : (
              <View style={styles.noMetricsContainer}>
                <Text style={[styles.noMetricsText, { color: colors.textSecondary }]}>
                  No metrics recorded for this week
                </Text>
              </View>
            )}
          </Card>
        )}
      </View>
    </View>
  );
};

// Helper function to get the number of weeks in a year
const getWeeksInYear = (year) => {
  const d = new Date(year, 11, 31);
  const week = getWeekNumber(d);
  return week === 1 ? getWeekNumber(new Date(year, 11, 24)) : week;
};

// Helper function to get the week number for a given date
const getWeekNumber = (date) => {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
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
    marginTop: 16,
    fontSize: 16,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  yearSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  yearArrow: {
    padding: 8,
  },
  yearText: {
    fontSize: 18,
    fontWeight: '600',
  },
  todayButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 16,
    alignSelf: 'center',
  },
  todayIcon: {
    marginRight: 8,
  },
  todayText: {
    fontSize: 14,
    fontWeight: '600',
  },
  calendarContainer: {
    flex: 1,
    marginBottom: 16,
  },
  calendarContent: {
    paddingBottom: 16,
  },
  monthContainer: {
    marginBottom: 24,
  },
  monthTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  weeksGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  weekItem: {
    width: '23%',
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  weekWithMetrics: {
    borderWidth: 0,
  },
  currentWeek: {
    borderWidth: 2,
  },
  selectedWeek: {
    borderWidth: 0,
  },
  weekNumber: {
    fontSize: 16,
    fontWeight: '600',
  },
  weekDates: {
    fontSize: 10,
    marginTop: 4,
  },
  weekDetailsCard: {
    padding: 16,
    borderRadius: 12,
  },
  weekHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  weekTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  weekDatesText: {
    fontSize: 14,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  editButtonText: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 4,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  metricItem: {
    width: '48%',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
  },
  metricLabel: {
    fontSize: 14,
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  noMetricsContainer: {
    padding: 16,
    alignItems: 'center',
  },
  noMetricsText: {
    fontSize: 16,
  }
});

export default BodyMetricsCalendarScreen;
