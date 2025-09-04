import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import AppHeader from '../../components/common/AppHeader';
import { useTheme } from '../../context/ThemeContext';
import { muscleGroups } from '../../data/muscleGroups';
import { getExercisesByMuscleGroup } from '../../services/exerciseService';

const ExerciseListScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { muscleGroupId } = route.params;
  const { colors, spacing, borderRadius } = useTheme();
  
  const [exercises, setExercises] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterVisible, setFilterVisible] = useState(false);
  const [filters, setFilters] = useState({
    difficulty: 'all', // 'all', 'beginner', 'intermediate', 'advanced'
    equipment: 'all', // 'all', 'none', 'minimal', 'full'
    sort: 'popular' // 'popular', 'alphabetical', 'difficulty'
  });
  
  // Find the current muscle group
  const muscleGroup = muscleGroups.find(group => group.id === muscleGroupId);
  
  useEffect(() => {
    fetchExercises();
  }, [muscleGroupId, filters]);
  
  const fetchExercises = async () => {
    try {
      setLoading(true);
      const fetchedExercises = await getExercisesByMuscleGroup(muscleGroupId, filters);
      setExercises(fetchedExercises);
    } catch (error) {
      console.error('Error fetching exercises:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const handleSearch = (text) => {
    setSearchQuery(text);
  };
  
  const filteredExercises = exercises.filter(exercise => 
    exercise.name.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  const renderExerciseItem = ({ item }) => (
    <TouchableOpacity
      style={[styles.exerciseCard, { 
        backgroundColor: colors.surface,
        borderRadius: borderRadius.lg,
      }]}
      onPress={() => navigation.navigate('ExerciseDetail', { exerciseId: item.id })}
    >
      <Image 
        source={{ uri: item.images.thumbnail }}
        style={styles.exerciseImage}
        defaultSource={{ uri: 'https://via.placeholder.com/100x100?text=Exercise' }}
      />
      
      <View style={styles.exerciseInfo}>
        <Text style={[styles.exerciseName, { color: colors.text }]}>
          {item.name}
        </Text>
        
        <View style={styles.exerciseMeta}>
          <View style={styles.metaItem}>
            <Ionicons name="barbell-outline" size={14} color={colors.primary} style={{ marginRight: 4 }} />
            <Text style={[styles.metaText, { color: colors.textSecondary }]}>
              {item.difficulty}
            </Text>
          </View>
          
          <View style={styles.metaItem}>
            <Ionicons name="time-outline" size={14} color={colors.primary} style={{ marginRight: 4 }} />
            <Text style={[styles.metaText, { color: colors.textSecondary }]}>
              {item.metrics.recommendedSets.min}-{item.metrics.recommendedSets.max} sets
            </Text>
          </View>
        </View>
        
        <View style={styles.tagsContainer}>
          {item.equipment.length > 0 && (
            <View style={[styles.tagChip, { backgroundColor: colors.surfaceVariant }]}>
              <Text style={[styles.tagText, { color: colors.textSecondary }]}>
                {item.equipment[0]}
                {item.equipment.length > 1 ? ` +${item.equipment.length - 1}` : ''}
              </Text>
            </View>
          )}
          
          {item.tags.slice(0, 2).map((tag, index) => (
            <View key={index} style={[styles.tagChip, { backgroundColor: colors.surfaceVariant }]}>
              <Text style={[styles.tagText, { color: colors.textSecondary }]}>
                {tag}
              </Text>
            </View>
          ))}
        </View>
      </View>
      
      <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
    </TouchableOpacity>
  );
  
  const renderFilterBar = () => (
    <View style={styles.filterBar}>
      <View style={[styles.searchContainer, { 
        backgroundColor: colors.surfaceVariant,
        borderRadius: borderRadius.md,
      }]}>
        <Ionicons name="search" size={20} color={colors.textSecondary} />
        <TextInput
          style={[styles.searchInput, { color: colors.text }]}
          placeholder="Search exercises"
          placeholderTextColor={colors.textTertiary}
          value={searchQuery}
          onChangeText={handleSearch}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>
      
      <TouchableOpacity 
        style={[styles.filterButton, { borderColor: colors.border }]}
        onPress={() => setFilterVisible(!filterVisible)}
      >
        <Ionicons name="options-outline" size={20} color={colors.primary} />
      </TouchableOpacity>
    </View>
  );
  
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <AppHeader
        title={muscleGroup?.name || 'Exercises'}
        leftIcon={<Ionicons name="arrow-back" size={24} color={colors.text} />}
        onLeftPress={() => navigation.goBack()}
      />
      
      <View style={styles.content}>
        <View style={styles.muscleGroupHeader}>
          <Image 
            source={muscleGroup?.image}
            style={styles.muscleGroupIcon}
            resizeMode="contain"
          />
          <Text style={[styles.muscleGroupDescription, { color: colors.textSecondary }]}>
            {muscleGroup?.description}
          </Text>
        </View>
        
        {renderFilterBar()}
        
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
              Loading exercises...
            </Text>
          </View>
        ) : (
          <FlatList
            data={filteredExercises}
            renderItem={renderExerciseItem}
            keyExtractor={item => item.id}
            contentContainerStyle={styles.exerciseList}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Ionicons name="barbell-outline" size={48} color={colors.textTertiary} />
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                  No exercises found. Try adjusting your filters.
                </Text>
              </View>
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  muscleGroupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  muscleGroupIcon: {
    width: 40,
    height: 40,
    marginRight: 12,
  },
  muscleGroupDescription: {
    fontSize: 14,
    flex: 1,
  },
  filterBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    marginLeft: 8,
    padding: 0,
  },
  filterButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
  },
  exerciseList: {
    paddingBottom: 16,
  },
  exerciseCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  exerciseImage: {
    width: 70,
    height: 70,
    borderRadius: 8,
    marginRight: 12,
  },
  exerciseInfo: {
    flex: 1,
  },
  exerciseName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  exerciseMeta: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
  },
  metaText: {
    fontSize: 12,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tagChip: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    marginRight: 6,
    marginBottom: 4,
  },
  tagText: {
    fontSize: 10,
    fontWeight: '500',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyText: {
    marginTop: 12,
    fontSize: 16,
    textAlign: 'center',
  },
});

export default ExerciseListScreen;
