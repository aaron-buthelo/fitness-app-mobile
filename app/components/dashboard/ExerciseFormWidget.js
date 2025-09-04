import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { getFavoriteExercises } from '../../services/exerciseService';

const ExerciseFormWidget = () => {
  const [favoriteExercises, setFavoriteExercises] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation();
  const { colors, spacing, borderRadius } = useTheme();
  
  useEffect(() => {
    fetchFavoriteExercises();
  }, []);
  
  const fetchFavoriteExercises = async () => {
    try {
      setLoading(true);
      const exercises = await getFavoriteExercises('current-user-id');
      setFavoriteExercises(exercises);
    } catch (error) {
      console.error('Error fetching favorite exercises:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const navigateToExerciseDetail = (exerciseId) => {
    navigation.navigate('ExerciseDetail', { exerciseId });
  };
  
  const navigateToMuscleGroups = () => {
    navigation.navigate('MuscleGroups');
  };
  
  const renderExerciseCard = (exercise) => (
    <TouchableOpacity
      key={exercise.id}
      style={[styles.exerciseCard, { 
        backgroundColor: colors.surface,
        borderRadius: borderRadius.lg,
      }]}
      onPress={() => navigateToExerciseDetail(exercise.id)}
    >
      <Image
        source={{ uri: exercise.images.thumbnail }}
        style={styles.exerciseImage}
        defaultSource={{ uri: 'https://via.placeholder.com/100x100?text=Exercise' }}
      />
      <View style={styles.exerciseInfo}>
        <Text style={[styles.exerciseName, { color: colors.text }]} numberOfLines={1}>
          {exercise.name}
        </Text>
        <View style={styles.exerciseMeta}>
          <Text style={[styles.muscleGroupText, { color: colors.textSecondary }]} numberOfLines={1}>
            {exercise.muscleGroup.charAt(0).toUpperCase() + exercise.muscleGroup.slice(1)}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
  
  const renderAddCard = () => (
    <TouchableOpacity
      style={[styles.addCard, { 
        backgroundColor: colors.surfaceVariant,
        borderRadius: borderRadius.lg,
      }]}
      onPress={navigateToMuscleGroups}
    >
      <View style={[styles.addIconContainer, { backgroundColor: colors.primary + '20' }]}>
        <Ionicons name="add" size={24} color={colors.primary} />
      </View>
      <Text style={[styles.addText, { color: colors.primary }]}>
        Browse Exercises
      </Text>
    </TouchableOpacity>
  );
  
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>
          Exercise Forms
        </Text>
        <TouchableOpacity onPress={navigateToMuscleGroups}>
          <Text style={[styles.viewAllText, { color: colors.primary }]}>
            View All
          </Text>
        </TouchableOpacity>
      </View>
      
      {loading ? (
        <View style={[styles.loadingContainer, { backgroundColor: colors.surfaceVariant }]}>
          <ActivityIndicator size="small" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Loading exercises...
          </Text>
        </View>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {favoriteExercises.map(exercise => renderExerciseCard(exercise))}
          {renderAddCard()}
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingHorizontal: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  viewAllText: {
    fontSize: 14,
    fontWeight: '500',
  },
  scrollContent: {
    paddingLeft: 16,
    paddingRight: 8,
  },
  exerciseCard: {
    width: 140,
    marginRight: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  exerciseImage: {
    width: '100%',
    height: 100,
  },
  exerciseInfo: {
    padding: 8,
  },
  exerciseName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  exerciseMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  muscleGroupText: {
    fontSize: 12,
  },
  addCard: {
    width: 140,
    height: 140,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  addIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  addText: {
    fontSize: 14,
    fontWeight: '500',
  },
  loadingContainer: {
    height: 140,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 16,
  },
  loadingText: {
    marginTop: 8,
    fontSize: 14,
  },
});

export default ExerciseFormWidget;
