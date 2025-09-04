import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';

/**
 * ExerciseProgressIndicator component
 * Shows progress information for an exercise compared to previous performance
 * 
 * @param {Object} props
 * @param {Object} props.exercise - Current exercise data
 * @param {Object} props.previousPerformance - Previous performance data for comparison
 */
const ExerciseProgressIndicator = ({ exercise, previousPerformance }) => {
  const { colors } = useTheme();
  const [showHistory, setShowHistory] = useState(false);
  
  // Helper function to calculate improvement percentage based on exercise type
  const calculateImprovementPercent = (current, previous) => {
    // For strength exercises
    if (current.weight && current.reps && previous.weight && previous.reps) {
      const currentVolume = parseFloat(current.weight) * parseFloat(current.reps);
      const previousVolume = parseFloat(previous.weight) * parseFloat(previous.reps);
      return Math.round(((currentVolume / previousVolume) - 1) * 100);
    }
    
    // For cardio exercises
    if (current.distance && previous.distance) {
      return Math.round(((parseFloat(current.distance) / parseFloat(previous.distance)) - 1) * 100);
    }
    
    // For HIIT exercises
    if (current.intensity && previous.intensity) {
      return Math.round(((parseFloat(current.intensity) / parseFloat(previous.intensity)) - 1) * 100);
    }
    
    return 0;
  };
  
  // Calculate improvement percentage
  const improvementPercent = previousPerformance ? 
    calculateImprovementPercent(exercise, previousPerformance) : 0;
  
  // If no previous performance data, don't render anything
  if (!previousPerformance) {
    return null;
  }
  
  // Format date for history items
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };
  
  return (
    <View style={styles.container}>
      <View style={styles.progressContainer}>
        <Text style={[styles.progressLabel, { color: colors.textSecondary }]}>
          vs. Last Time:
        </Text>
        <View style={styles.progressIndicator}>
          <Ionicons 
            name={improvementPercent > 0 ? "arrow-up" : improvementPercent < 0 ? "arrow-down" : "remove"} 
            size={14} 
            color={improvementPercent > 0 ? colors.success : improvementPercent < 0 ? colors.error : colors.textSecondary} 
          />
          <Text 
            style={[
              styles.progressText, 
              { 
                color: improvementPercent > 0 ? colors.success : 
                      improvementPercent < 0 ? colors.error : colors.textSecondary 
              }
            ]}
          >
            {Math.abs(improvementPercent)}%
          </Text>
        </View>
      </View>
      
      {/* Show history toggle button if history exists */}
      {previousPerformance.history && previousPerformance.history.length > 1 && (
        <TouchableOpacity 
          style={[styles.historyButton, { borderColor: colors.border }]}
          onPress={() => setShowHistory(!showHistory)}
        >
          <Text style={[styles.historyButtonText, { color: colors.primary }]}>
            {showHistory ? 'Hide History' : 'Show History'}
          </Text>
          <Ionicons 
            name={showHistory ? 'chevron-up' : 'chevron-down'} 
            size={16} 
            color={colors.primary} 
          />
        </TouchableOpacity>
      )}
      
      {/* Exercise history */}
      {showHistory && previousPerformance.history && previousPerformance.history.length > 0 && (
        <View style={[styles.historyContainer, { backgroundColor: colors.surface }]}>
          <Text style={[styles.historyTitle, { color: colors.textSecondary }]}>Exercise History</Text>
          {previousPerformance.history.map((item, index) => (
            <View key={index} style={[styles.historyItem, { borderBottomColor: colors.border }]}>
              <View style={styles.historyDate}>
                <Text style={[styles.historyDateText, { color: colors.textSecondary }]}>
                  {formatDate(item.date)}
                </Text>
              </View>
              
              <View style={styles.historyDetails}>
                {item.weight !== undefined && (
                  <Text style={[styles.historyDetailText, { color: colors.text }]}>
                    {item.weight} kg
                  </Text>
                )}
                
                {item.reps !== undefined && (
                  <Text style={[styles.historyDetailText, { color: colors.text }]}>
                    {item.reps} reps
                  </Text>
                )}
                
                {item.sets !== undefined && (
                  <Text style={[styles.historyDetailText, { color: colors.text }]}>
                    {item.sets} sets
                  </Text>
                )}
                
                {item.distance !== undefined && (
                  <Text style={[styles.historyDetailText, { color: colors.text }]}>
                    {item.distance} km
                  </Text>
                )}
                
                {item.intensity !== undefined && (
                  <Text style={[styles.historyDetailText, { color: colors.text }]}>
                    Intensity: {item.intensity}
                  </Text>
                )}
              </View>
              
              <Text style={[styles.historyWorkoutName, { color: colors.textTertiary }]}>
                {item.workoutName}
              </Text>
            </View>
          ))}
        </View>
      )}
      
      {improvementPercent > 0 && (
        <Text style={[styles.tip, { color: colors.primary }]}>
          Tip: Great progress! Keep challenging yourself.
        </Text>
      )}
      
      {improvementPercent < 0 && (
        <Text style={[styles.tip, { color: colors.primary }]}>
          Tip: Try adjusting your technique or intensity next time.
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 12,
    marginRight: 8,
  },
  progressIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressText: {
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 2,
  },
  historyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 6,
    marginBottom: 12,
    marginTop: 4,
    borderWidth: 1,
  },
  historyButtonText: {
    fontSize: 12,
    fontWeight: '500',
    marginRight: 4,
  },
  historyContainer: {
    marginBottom: 16,
    backgroundColor: 'rgba(0,0,0,0.02)',
    borderRadius: 8,
    padding: 12,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    paddingHorizontal: 4,
  },
  historyDate: {
    width: 60,
  },
  historyDateText: {
    fontSize: 12,
  },
  historyDetails: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  historyDetailText: {
    fontSize: 12,
    marginRight: 8,
    marginBottom: 2,
  },
  historyWorkoutName: {
    fontSize: 11,
    fontStyle: 'italic',
    maxWidth: 100,
    marginLeft: 'auto',
  },
  tip: {
    fontSize: 12,
    fontStyle: 'italic',
  },
  historyTitle: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  }
});

export default ExerciseProgressIndicator;
