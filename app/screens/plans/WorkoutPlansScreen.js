import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import AppHeader from '../../components/common/AppHeader';
import { useTheme } from '../../context/ThemeContext';
import { getWorkoutPlans } from '../../services/planService';

const WorkoutPlansScreen = () => {
  const [planCategories, setPlanCategories] = useState([
    { id: 'strength', name: 'Strength' },
    { id: 'cardio', name: 'Cardio' },
    { id: 'hiit', name: 'HIIT' },
    { id: 'flexibility', name: 'Flexibility' }
  ]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const { colors, spacing, borderRadius } = useTheme();
  const navigation = useNavigation();
  
  useEffect(() => {
    fetchWorkoutPlans();
  }, [selectedCategory]);
  
  const fetchWorkoutPlans = async () => {
    try {
      setLoading(true);
      const fetchedPlans = await getWorkoutPlans(selectedCategory);
      setPlans(fetchedPlans);
    } catch (error) {
      console.error('Error fetching workout plans:', error);
      // In a real app, you would show an error message to the user
    } finally {
      setLoading(false);
    }
  };
  
  const renderPlanCard = ({ item }) => {
    return (
      <TouchableOpacity
        style={styles.planCard}
        onPress={() => navigation.navigate('PlanDetails', { planId: item.id })}
      >
        <View style={styles.planImageContainer}>
          <Image
            source={{ uri: item.coverImage }}
            style={styles.planImage}
            defaultSource={require('../../../assets/images/icon.png')}
          />
          <View 
            style={[
              styles.difficultyBadge, 
              { backgroundColor: getDifficultyColor(item.difficulty, colors) }
            ]}
          >
            <Text style={styles.difficultyText}>
              {capitalizeFirstLetter(item.difficulty)}
            </Text>
          </View>
        </View>
        
        <View style={styles.planInfo}>
          <Text style={styles.planName}>
            {item.name}
          </Text>
          
          <Text style={styles.planDescription} numberOfLines={2}>
            {item.description}
          </Text>
          
          <View style={styles.planMeta}>
            <View style={styles.metaItem}>
              <Ionicons name="calendar-outline" size={16} color={colors.primary} style={{ marginRight: 4 }} />
              <Text style={styles.metaText}>
                {item.duration.weeks} weeks
              </Text>
            </View>
            
            <View style={styles.metaItem}>
              <Ionicons name="barbell-outline" size={16} color={colors.primary} style={{ marginRight: 4 }} />
              <Text style={styles.metaText}>
                {item.duration.daysPerWeek}x per week
              </Text>
            </View>
            
            <View style={styles.metaItem}>
              <Ionicons name="time-outline" size={16} color={colors.primary} style={{ marginRight: 4 }} />
              <Text style={styles.metaText}>
                ~{Math.round(item.duration.totalMinutes / item.duration.weeks / item.duration.daysPerWeek)} min/workout
              </Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };
  
  // Helper function to get color based on difficulty
  const getDifficultyColor = (difficulty, colors) => {
    switch (difficulty.toLowerCase()) {
      case 'beginner':
        return colors.success;
      case 'intermediate':
        return colors.warning;
      case 'advanced':
        return colors.error;
      default:
        return colors.primary;
    }
  };
  
  // Helper function to capitalize first letter
  const capitalizeFirstLetter = (string) => {
    return string.charAt(0).toUpperCase() + string.slice(1);
  };
  
  const renderCategoryButton = (category, isAll = false) => {
    const isSelected = isAll ? selectedCategory === 'all' : selectedCategory === category.id;
    const label = isAll ? 'All' : category.name;
    
    return (
      <TouchableOpacity
        key={isAll ? 'all' : category.id}
        style={[
          styles.categoryButton,
          { backgroundColor: isSelected ? colors.primary : colors.surfaceVariant }
        ]}
        onPress={() => setSelectedCategory(isAll ? 'all' : category.id)}
      >
        <Text style={[
          styles.categoryText,
          { color: isSelected ? colors.textInverse : colors.text }
        ]}>
          {label}
        </Text>
      </TouchableOpacity>
    );
  };
  
  const renderEmptyList = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="fitness-outline" size={48} color={colors.textTertiary} />
      <Text style={styles.emptyText}>
        No workout plans found for this category.
      </Text>
    </View>
  );
  
  return (
    <SafeAreaView style={styles.container}>
      <AppHeader 
        title="Workout Plans"
        leftIcon={<Ionicons name="arrow-back" size={24} color={colors.text} />}
        onLeftPress={() => navigation.goBack()}
      />
      
      <View style={styles.content}>
        <Text style={styles.subtitle}>
          Find the perfect plan for your fitness goals
        </Text>
        
        <View style={styles.categoriesWrapper}>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesScrollContent}
          >
            {renderCategoryButton(null, true)}
            {planCategories.map(category => renderCategoryButton(category))}
          </ScrollView>
        </View>
        
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loadingText}>Loading plans...</Text>
          </View>
        ) : (
          <FlatList
            data={plans}
            keyExtractor={item => item.id}
            renderItem={renderPlanCard}
            contentContainerStyle={styles.plansListContent}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={renderEmptyList}
          />
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 8,
    marginBottom: 12,
  },
  categoriesWrapper: {
    marginBottom: 12,
  },
  categoriesScrollContent: {
    paddingRight: 8,
    height: 36,
    alignItems: 'center',
  },
  categoryButton: {
    height: 32,
    paddingHorizontal: 16,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
    elevation: 1,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '500',
  },
  plansListContent: {
    paddingTop: 4,
    paddingBottom: 16,
  },
  planCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    overflow: 'hidden',
  },
  planImageContainer: {
    position: 'relative',
  },
  planImage: {
    height: 150,
    width: '100%',
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  difficultyBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 12,
  },
  difficultyText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
  },
  planInfo: {
    padding: 16,
  },
  planName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  planDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  planMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
    marginBottom: 4,
  },
  metaText: {
    fontSize: 12,
    color: '#666',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 8,
    color: '#666',
  },
  emptyContainer: {
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginTop: 16,
  }
});

export default WorkoutPlansScreen;
