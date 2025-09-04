import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { useTheme } from '../../context/ThemeContext';

const QuickActions = () => {
  const navigation = useNavigation();
  const { colors, spacing, borderRadius } = useTheme();

  const quickActions = [
    {
      id: 'start-workout',
      title: 'Start Workout',
      icon: 'play-circle-outline',
      color: colors.primary,
      onPress: () => navigation.navigate('Workouts')
    },
    {
      id: 'exercise-forms',
      title: 'Exercise Forms',
      icon: 'fitness-outline',
      color: colors.success,
      onPress: () => navigation.navigate('MuscleGroups')
    },
    {
      id: 'track-progress',
      title: 'Track Progress',
      icon: 'trending-up-outline',
      color: colors.info,
      onPress: () => navigation.navigate('Progress')
    },
    {
      id: 'form-check',
      title: 'Form Check',
      icon: 'camera-outline',
      color: colors.warning,
      onPress: () => navigation.navigate('FormCheck')
    }
  ];

  return (
    <View style={styles.container}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>
        Quick Actions
      </Text>
      
      <View style={styles.actionsGrid}>
        {quickActions.map(action => (
          <TouchableOpacity
            key={action.id}
            style={[styles.actionButton, { 
              backgroundColor: colors.surface,
              borderRadius: borderRadius.lg,
            }]}
            onPress={action.onPress}
          >
            <View style={[styles.iconContainer, { backgroundColor: action.color + '20' }]}>
              <Ionicons name={action.icon} size={24} color={action.color} />
            </View>
            <Text style={[styles.actionTitle, { color: colors.text }]}>
              {action.title}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 24,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionButton: {
    width: '48%',
    padding: 16,
    marginBottom: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  actionTitle: {
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
});

export default QuickActions;
