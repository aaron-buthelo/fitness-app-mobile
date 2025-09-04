import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Video } from 'expo-av';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  FlatList,
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import AppHeader from '../../components/common/AppHeader';
import { useTheme } from '../../context/ThemeContext';
import { addExerciseToDashboard, getExerciseById, toggleFavoriteExercise } from '../../services/exerciseService';

const ExerciseDetailScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { exerciseId } = route.params;
  const { colors, spacing, borderRadius } = useTheme();
  
  const [exercise, setExercise] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('instructions');
  const [isFavorite, setIsFavorite] = useState(false);
  const [onDashboard, setOnDashboard] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [videoStatus, setVideoStatus] = useState({});
  const videoRef = useRef(null);
  
  // Reference for viewability configuration
  const viewabilityConfigCallbackPairs = useRef([
    {
      viewabilityConfig: {
        itemVisiblePercentThreshold: 50
      },
      onViewableItemsChanged: ({ viewableItems }) => {
        if (viewableItems.length > 0) {
          setCurrentImageIndex(viewableItems[0].index);
        }
      }
    }
  ]);
  
  const scrollY = useRef(new Animated.Value(0)).current;
  const headerHeight = 250;
  const headerOpacity = scrollY.interpolate({
    inputRange: [0, headerHeight - 100],
    outputRange: [1, 0],
    extrapolate: 'clamp'
  });
  
  useEffect(() => {
    fetchExerciseDetails();
  }, [exerciseId]);
  
  const fetchExerciseDetails = async () => {
    try {
      setLoading(true);
      const exerciseData = await getExerciseById(exerciseId);
      setExercise(exerciseData);
      // In a real app, you would check if this exercise is in user's favorites
      setIsFavorite(Math.random() > 0.5);
      setOnDashboard(Math.random() > 0.7);
    } catch (error) {
      console.error('Error fetching exercise details:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const handleToggleFavorite = async () => {
    try {
      const result = await toggleFavoriteExercise(exerciseId, 'current-user-id');
      setIsFavorite(result.isFavorite);
    } catch (error) {
      console.error('Error toggling favorite status:', error);
    }
  };
  
  const handleAddToDashboard = async () => {
    try {
      const result = await addExerciseToDashboard(exerciseId, 'current-user-id');
      setOnDashboard(result.onDashboard);
    } catch (error) {
      console.error('Error adding to dashboard:', error);
    }
  };
  
  const renderImageCarousel = () => {
    // Use local assets if available, otherwise use remote URLs
    const imageData = exercise.localAssets ? 
      exercise.localAssets.demonstration : 
      exercise.images.demonstration;
    
    return (
      <View style={styles.carouselContainer}>
        <FlatList
          data={imageData}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          keyExtractor={(_, index) => `image-${index}`}
          viewabilityConfigCallbackPairs={viewabilityConfigCallbackPairs.current}
          renderItem={({ item }) => (
            <View style={styles.carouselItem}>
              <Image
                source={item}
                style={styles.demonstrationImage}
                resizeMode="contain"
              />
            </View>
          )}
        />
        
        <View style={styles.paginationContainer}>
          {imageData.map((_, index) => (
            <View
              key={`dot-${index}`}
              style={[
                styles.paginationDot,
                { 
                  backgroundColor: index === currentImageIndex ? colors.primary : colors.border,
                  width: index === currentImageIndex ? 16 : 8
                }
              ]}
            />
          ))}
        </View>
      </View>
    );
  };
  
  const renderVideoPlayer = () => {
    // Use local video if available, otherwise use remote URL
    const videoSource = exercise.localAssets && exercise.localAssets.video ? 
      exercise.localAssets.video : 
      { uri: exercise.video };
      
    return (
      <View style={styles.videoContainer}>
        <Video
          ref={videoRef}
          source={videoSource}
          style={styles.video}
          useNativeControls
          resizeMode="contain"
          onPlaybackStatusUpdate={status => setVideoStatus(() => status)}
        />
      </View>
    );
  };
  
  const renderInstructions = () => (
    <View style={styles.instructionsContainer}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>Step-by-Step Instructions</Text>
      {exercise.instructions.map((instruction, index) => (
        <View key={`instruction-${index}`} style={styles.instructionStep}>
          <View style={[styles.stepNumber, { backgroundColor: colors.primary }]}>
            <Text style={[styles.stepNumberText, { color: colors.textInverse }]}>
              {index + 1}
            </Text>
          </View>
          <Text style={[styles.instructionText, { color: colors.text }]}>
            {instruction}
          </Text>
        </View>
      ))}
    </View>
  );
  
  const renderTips = () => (
    <View style={styles.tipsContainer}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>Form Tips</Text>
      {exercise.tips.map((tip, index) => (
        <View key={`tip-${index}`} style={styles.tipItem}>
          <Ionicons name="checkmark-circle" size={20} color={colors.success} style={styles.tipIcon} />
          <Text style={[styles.tipText, { color: colors.text }]}>
            {tip}
          </Text>
        </View>
      ))}
      
      <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 24 }]}>Common Mistakes</Text>
      {exercise.commonMistakes.map((mistake, index) => (
        <View key={`mistake-${index}`} style={styles.tipItem}>
          <Ionicons name="alert-circle" size={20} color={colors.error} style={styles.tipIcon} />
          <Text style={[styles.tipText, { color: colors.text }]}>
            {mistake}
          </Text>
        </View>
      ))}
    </View>
  );
  
  const renderMetrics = () => (
    <View style={styles.metricsContainer}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>Recommended Parameters</Text>
      
      <View style={styles.metricsGrid}>
        <View style={[styles.metricCard, { backgroundColor: colors.surfaceVariant }]}>
          <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Sets</Text>
          <Text style={[styles.metricValue, { color: colors.text }]}>
            {exercise.metrics.recommendedSets.min}-{exercise.metrics.recommendedSets.max}
          </Text>
        </View>
        
        <View style={[styles.metricCard, { backgroundColor: colors.surfaceVariant }]}>
          <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Reps</Text>
          <Text style={[styles.metricValue, { color: colors.text }]}>
            {exercise.metrics.recommendedReps.min}-{exercise.metrics.recommendedReps.max}
          </Text>
        </View>
        
        <View style={[styles.metricCard, { backgroundColor: colors.surfaceVariant }]}>
          <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Rest</Text>
          <Text style={[styles.metricValue, { color: colors.text }]}>
            {exercise.metrics.restTime.min}-{exercise.metrics.restTime.max}s
          </Text>
        </View>
      </View>
      
      <View style={styles.equipmentSection}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Equipment Needed</Text>
        <View style={styles.equipmentList}>
          {exercise.equipment.length > 0 ? (
            exercise.equipment.map((item, index) => (
              <View key={`equipment-${index}`} style={[styles.equipmentChip, { backgroundColor: colors.surfaceVariant }]}>
                <Text style={[styles.equipmentText, { color: colors.text }]}>
                  {item}
                </Text>
              </View>
            ))
          ) : (
            <Text style={[styles.noEquipmentText, { color: colors.textSecondary }]}>
              No equipment needed (bodyweight exercise)
            </Text>
          )}
        </View>
      </View>
    </View>
  );
  
  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <AppHeader
          title="Exercise Details"
          leftIcon={<Ionicons name="arrow-back" size={24} color={colors.text} />}
          onLeftPress={() => navigation.goBack()}
        />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Loading exercise details...
          </Text>
        </View>
      </SafeAreaView>
    );
  }
  
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <AppHeader
        title={exercise.name}
        leftIcon={<Ionicons name="arrow-back" size={24} color={colors.text} />}
        onLeftPress={() => navigation.goBack()}
        rightIcon={
          <Ionicons 
            name={isFavorite ? "heart" : "heart-outline"} 
            size={24} 
            color={isFavorite ? colors.error : colors.text} 
          />
        }
        onRightPress={handleToggleFavorite}
      />
      
      <Animated.ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
        scrollEventThrottle={16}
      >
        <Animated.View style={[styles.headerContainer, { opacity: headerOpacity }]}>
          {
          // exercise.video ? renderVideoPlayer() : 
          renderImageCarousel()
          }
        </Animated.View>
        
        <View style={styles.contentContainer}>
          <View style={styles.exerciseHeader}>
            <View style={styles.exerciseHeaderLeft}>
              <Text style={[styles.exerciseName, { color: colors.text }]}>
                {exercise.name}
              </Text>
              <View style={styles.exerciseMeta}>
                <View style={[styles.difficultyBadge, { 
                  backgroundColor: getDifficultyColor(exercise.difficulty, colors) 
                }]}>
                  <Text style={[styles.difficultyText, { color: colors.textInverse }]}>
                    {exercise.difficulty}
                  </Text>
                </View>
                <Text style={[styles.muscleGroupText, { color: colors.textSecondary }]}>
                  {exercise.muscleGroup.charAt(0).toUpperCase() + exercise.muscleGroup.slice(1)}
                </Text>
              </View>
            </View>
            
            <TouchableOpacity
              style={[styles.dashboardButton, { 
                backgroundColor: onDashboard ? colors.primary : colors.surfaceVariant,
                borderColor: colors.border
              }]}
              onPress={handleAddToDashboard}
            >
              <Ionicons 
                name={onDashboard ? "checkmark" : "add"} 
                size={16} 
                color={onDashboard ? colors.textInverse : colors.primary} 
              />
              <Text style={[
                styles.dashboardButtonText, 
                { color: onDashboard ? colors.textInverse : colors.primary }
              ]}>
                {onDashboard ? 'On Dashboard' : 'Add to Dashboard'}
              </Text>
            </TouchableOpacity>
          </View>
          
          <Text style={[styles.exerciseDescription, { color: colors.textSecondary }]}>
            {exercise.description}
          </Text>
          
          <View style={styles.tabsContainer}>
            <TouchableOpacity
              style={[
                styles.tabButton,
                activeTab === 'instructions' && { borderBottomColor: colors.primary, borderBottomWidth: 2 }
              ]}
              onPress={() => setActiveTab('instructions')}
            >
              <Text style={[
                styles.tabButtonText,
                { color: activeTab === 'instructions' ? colors.primary : colors.textSecondary }
              ]}>
                Instructions
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[
                styles.tabButton,
                activeTab === 'tips' && { borderBottomColor: colors.primary, borderBottomWidth: 2 }
              ]}
              onPress={() => setActiveTab('tips')}
            >
              <Text style={[
                styles.tabButtonText,
                { color: activeTab === 'tips' ? colors.primary : colors.textSecondary }
              ]}>
                Tips & Mistakes
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[
                styles.tabButton,
                activeTab === 'metrics' && { borderBottomColor: colors.primary, borderBottomWidth: 2 }
              ]}
              onPress={() => setActiveTab('metrics')}
            >
              <Text style={[
                styles.tabButtonText,
                { color: activeTab === 'metrics' ? colors.primary : colors.textSecondary }
              ]}>
                Metrics
              </Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.tabContent}>
            {activeTab === 'instructions' && renderInstructions()}
            {activeTab === 'tips' && renderTips()}
            {activeTab === 'metrics' && renderMetrics()}
          </View>
          
          <View style={styles.actionButtonsContainer}>
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: colors.primary }]}
              onPress={() => navigation.navigate('StartExercise', { exerciseId: exercise.id })}
            >
              <Ionicons name="play" size={20} color={colors.textInverse} />
              <Text style={[styles.actionButtonText, { color: colors.textInverse }]}>
                Start Exercise
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Animated.ScrollView>
    </SafeAreaView>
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  headerContainer: {
    height: 250,
    position: 'relative',
  },
  contentContainer: {
    padding: 16,
  },
  carouselContainer: {
    height: 250,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  carouselItem: {
    height: 230,
    width: 300,
    justifyContent: 'center',
    alignItems: 'center',
  },
  demonstrationImage: {
    width: 280,
    height: 230,
    borderRadius: 12,
  },
  paginationContainer: {
    flexDirection: 'row',
    position: 'absolute',
    bottom: 16,
    alignSelf: 'center',
  },
  paginationDot: {
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  videoContainer: {
    height: 250,
    width: '100%',
  },
  video: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
  },
  exerciseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  exerciseHeaderLeft: {
    flex: 1,
  },
  exerciseName: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 8,
  },
  exerciseMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  difficultyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 12,
  },
  difficultyText: {
    fontSize: 12,
    fontWeight: '600',
  },
  muscleGroupText: {
    fontSize: 14,
  },
  dashboardButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
  },
  dashboardButtonText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  exerciseDescription: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 24,
  },
  tabsContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  tabButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  tabButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  tabContent: {
    marginBottom: 24,
  },
  instructionsContainer: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  instructionStep: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  stepNumberText: {
    fontSize: 12,
    fontWeight: '700',
  },
  instructionText: {
    flex: 1,
    fontSize: 16,
    lineHeight: 24,
  },
  tipsContainer: {
    marginBottom: 16,
  },
  tipItem: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  tipIcon: {
    marginRight: 12,
    marginTop: 2,
  },
  tipText: {
    flex: 1,
    fontSize: 16,
    lineHeight: 24,
  },
  metricsContainer: {
    marginBottom: 16,
  },
  metricsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  metricCard: {
    width: '30%',
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  metricLabel: {
    fontSize: 14,
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 18,
    fontWeight: '700',
  },
  equipmentSection: {
    marginBottom: 16,
  },
  equipmentList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  equipmentChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  equipmentText: {
    fontSize: 14,
  },
  noEquipmentText: {
    fontSize: 14,
    fontStyle: 'italic',
  },
  actionButtonsContainer: {
    marginTop: 16,
    marginBottom: 32,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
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
});

export default ExerciseDetailScreen;
