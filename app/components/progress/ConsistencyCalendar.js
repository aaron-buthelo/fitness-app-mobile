import React, { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

/**
 * ConsistencyCalendar component
 * Shows a heatmap-style calendar of workout consistency
 * 
 * @param {Object} props
 * @param {Array} props.data - Array of objects with date and count properties
 * @param {Object} props.colors - Theme colors
 */
const ConsistencyCalendar = ({ data = [], colors }) => {
  // State to track the currently displayed month
  const [displayDate, setDisplayDate] = useState(new Date());
  
  const currentYear = displayDate.getFullYear();
  const currentMonth = displayDate.getMonth();
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1);
  
  // Get the day of the week for the first day of the month (0 = Sunday, 1 = Monday, etc.)
  const firstDayOfWeek = firstDayOfMonth.getDay();
  
  // Get the number of days in the current month
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  
  // Create an array of day numbers for the current month
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  
  // Create an array for the empty cells before the first day of the month
  const emptyCells = Array.from({ length: firstDayOfWeek }, (_, i) => null);
  
  // Combine empty cells and days
  const calendarDays = [...emptyCells, ...days];
  
  // Get the day names for the header
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  
  // Navigate to previous month
  const handlePreviousMonth = () => {
    const newDate = new Date(displayDate);
    newDate.setMonth(newDate.getMonth() - 1);
    setDisplayDate(newDate);
  };
  
  // Navigate to next month
  const handleNextMonth = () => {
    const newDate = new Date(displayDate);
    newDate.setMonth(newDate.getMonth() + 1);
    setDisplayDate(newDate);
  };
  
  // Function to get the color for a day based on workout intensity
  const getDayColor = (day) => {
    if (day === null) return 'transparent';
    
    // Format the date as YYYY-MM-DD
    const year = currentYear;
    const month = currentMonth + 1; // JavaScript months are 0-indexed
    const formattedMonth = month < 10 ? `0${month}` : `${month}`;
    const formattedDay = day < 10 ? `0${day}` : `${day}`;
    const dateStr = `${year}-${formattedMonth}-${formattedDay}`;
    
    // Find the matching data entry
    const dayData = data.find(d => d.date === dateStr);
    
    if (!dayData) return colors.surfaceVariant;
    
    // Color based on workout intensity (0-4)
    switch (dayData.count) {
      case 0:
        return colors.surfaceVariant;
      case 1:
        return '#4299E140'; // 25% opacity
      case 2:
        return '#4299E180'; // 50% opacity
      case 3:
        return '#4299E1';
      case 4:
        return colors.primary;
      default:
        return colors.surfaceVariant;
    }
  };
  
  // Function to check if a day is today
  const isToday = (day) => {
    const today = new Date();
    return day === today.getDate() && 
           currentMonth === today.getMonth() && 
           currentYear === today.getFullYear();
  };
  
  return (
    <View style={styles.container}>
      {/* Month navigation header */}
      <View style={styles.monthHeader}>
        <TouchableOpacity 
          onPress={handlePreviousMonth}
          style={styles.navigationButton}
        >
          <Ionicons name="chevron-back" size={24} color={colors.textSecondary} />
        </TouchableOpacity>
        
        <Text style={[styles.monthTitle, { color: colors.text }]}>
          {displayDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </Text>
        
        <TouchableOpacity 
          onPress={handleNextMonth}
          style={styles.navigationButton}
        >
          <Ionicons name="chevron-forward" size={24} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>
      
      <View style={styles.calendar}>
        {/* Day names header */}
        <View style={styles.daysHeader}>
          {dayNames.map(day => (
            <View key={day} style={styles.dayNameCell}>
              <Text style={[styles.dayName, { color: colors.textSecondary }]}>{day}</Text>
            </View>
          ))}
        </View>
        
        {/* Calendar grid */}
        <View style={styles.daysGrid}>
        {calendarDays.map((day, index) => {
          const isWeekend = index % 7 === 0 || index % 7 === 6; // Sunday or Saturday
          
          return (
            <View key={index} style={{ width: '14.2857%', padding: 2 }}>
              <View 
                style={[
                  styles.dayCell, 
                  { backgroundColor: getDayColor(day) },
                  isToday(day) && { borderColor: colors.primary, borderWidth: 2 },
                  isWeekend && day !== null && { opacity: 0.9 } // Subtle weekend indicator
                ]}
              >
                {day !== null && (
                  <Text 
                    style={[
                      styles.dayNumber, 
                      { color: isToday(day) ? colors.primary : colors.text }
                    ]}
                  >
                    {day}
                  </Text>
                )}
              </View>
            </View>
          );
        })}
        </View>
        
        {/* Legend */}
        <View style={[styles.legend, { borderTopColor: colors.border || '#e2e8f0' }]}>
          <Text style={[styles.legendText, { color: colors.textSecondary }]}>Less</Text>
          <View style={[styles.legendItem, { backgroundColor: colors.surfaceVariant }]} />
          <View style={[styles.legendItem, { backgroundColor: '#4299E140' }]} />
          <View style={[styles.legendItem, { backgroundColor: '#4299E180' }]} />
          <View style={[styles.legendItem, { backgroundColor: '#4299E1' }]} />
          <View style={[styles.legendItem, { backgroundColor: colors.primary }]} />
          <Text style={[styles.legendText, { color: colors.textSecondary }]}>More</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
    paddingHorizontal: 8,
  },
  navigationButton: {
    padding: 8,
    borderRadius: 20,
  },
  monthTitle: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    letterSpacing: 0.5,
    flex: 1,
  },
  calendar: {
    width: '100%',
  },
  daysHeader: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  dayNameCell: {
    flex: 1,
    alignItems: 'center',
    padding: 4,
  },
  dayName: {
    fontSize: 12,
    fontWeight: '500',
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    minHeight: 32,
  },
  dayNumber: {
    fontSize: 13,
    fontWeight: '500',
  },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  legendItem: {
    width: 18,
    height: 18,
    marginHorizontal: 4,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 12,
    marginHorizontal: 4,
  }
});

export default ConsistencyCalendar;
