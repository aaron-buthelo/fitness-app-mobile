import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Card from '../common/Card';

/**
 * PersonalRecordsList component
 * Shows a list of personal records with details
 * 
 * @param {Object} props
 * @param {Array} props.records - Array of personal record objects
 * @param {Object} props.colors - Theme colors
 * @param {boolean} props.showAll - Whether to show all records or just recent ones
 */
const PersonalRecordsList = ({ records, colors, showAll = false }) => {
  // Format date to readable string
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    
    // Check if date is valid
    if (!(date instanceof Date) || isNaN(date)) {
      return 'Invalid date';
    }
    
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };
  
  // Limit the number of records shown if showAll is false
  const displayRecords = showAll ? records : records.slice(0, 3);
  
  return (
    <Card style={styles.container}>
      {displayRecords.map((record) => (
        <View key={record.id} style={styles.recordItem}>
          <View style={styles.recordHeader}>
            <View style={[styles.recordBadge, { backgroundColor: colors.success + '20' }]}>
              <Ionicons name="trophy" size={16} color={colors.success} />
            </View>
            <View style={styles.recordInfo}>
              <Text style={[styles.recordExercise, { color: colors.text }]}>
                {record.exercise}
              </Text>
              <Text style={[styles.recordDate, { color: colors.textSecondary }]}>
                {formatDate(record.date)}
              </Text>
            </View>
            <View style={styles.recordValue}>
              <Text style={[styles.recordValueText, { color: colors.success }]}>
                {record.value}
              </Text>
              <Text style={[styles.recordImprovement, { color: colors.success }]}>
                +{record.improvement}
              </Text>
            </View>
          </View>
        </View>
      ))}
      
      {!showAll && records.length > 3 && (
        <TouchableOpacity style={styles.viewAllButton}>
          <Text style={[styles.viewAllText, { color: colors.primary }]}>
            View All Records
          </Text>
          <Ionicons name="chevron-forward" size={16} color={colors.primary} />
        </TouchableOpacity>
      )}
    </Card>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    marginBottom: 16,
  },
  recordItem: {
    marginBottom: 16,
  },
  recordHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  recordBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  recordInfo: {
    flex: 1,
  },
  recordExercise: {
    fontSize: 16,
    fontWeight: '500',
  },
  recordDate: {
    fontSize: 12,
    marginTop: 2,
  },
  recordValue: {
    alignItems: 'flex-end',
  },
  recordValueText: {
    fontSize: 16,
    fontWeight: '600',
  },
  recordImprovement: {
    fontSize: 12,
    marginTop: 2,
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 8,
  },
  viewAllText: {
    fontSize: 14,
    fontWeight: '500',
    marginRight: 4,
  }
});

export default PersonalRecordsList;
