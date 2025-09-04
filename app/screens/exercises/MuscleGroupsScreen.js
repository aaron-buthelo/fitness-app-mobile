import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import {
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
import { muscleGroups } from '../../data/muscleGroups';

const MuscleGroupsScreen = () => {
  const navigation = useNavigation();
  const { colors, spacing, borderRadius } = useTheme();
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'bodyMap'

  const renderMuscleGroupItem = ({ item }) => (
    <TouchableOpacity
      style={[styles.muscleGroupCard, { 
        backgroundColor: colors.surface,
        borderRadius: borderRadius.lg,
        borderColor: colors.border + '30',
      }]}
      onPress={() => navigation.navigate('ExerciseList', { muscleGroupId: item.id })}
    >
      <View style={styles.muscleGroupIconContainer}>
        <Image 
          source={item.image} 
          style={styles.muscleGroupImage}
          resizeMode="contain"
        />
      </View>
      <Text style={[styles.muscleGroupName, { color: colors.text }]}>
        {item.name}
      </Text>
      <Text style={[styles.exerciseCount, { color: colors.textSecondary }]}>
        {item.exerciseCount} exercises
      </Text>
    </TouchableOpacity>
  );

  const renderBodyMap = () => (
    <View style={styles.bodyMapContainer}>
      <Image
        source={{ uri: 'https://via.placeholder.com/300x500?text=Human+Anatomy' }}
        style={styles.bodyMapImage}
        resizeMode="contain"
      />
      
      {/* Clickable areas for each muscle group */}
      {muscleGroups.map(group => (
        <TouchableOpacity
          key={group.id}
          style={[
            styles.bodyMapHotspot,
            { top: group.position.top, left: group.position.left }
          ]}
          onPress={() => navigation.navigate('ExerciseList', { muscleGroupId: group.id })}
        >
          <View style={[styles.hotspotIndicator, { backgroundColor: colors.primary + '80' }]} />
        </TouchableOpacity>
      ))}
      
      <View style={styles.bodyMapToggle}>
        <TouchableOpacity style={styles.bodyMapToggleButton}>
          <Text style={[styles.bodyMapToggleText, { color: colors.primary }]}>Front</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.bodyMapToggleButton}>
          <Text style={[styles.bodyMapToggleText, { color: colors.textSecondary }]}>Back</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <AppHeader
        title="Muscle Groups"
        leftIcon={<Ionicons name="arrow-back" size={24} color={colors.text} />}
        onLeftPress={() => navigation.goBack()}
        rightIcon={
          <Ionicons 
            name={viewMode === 'grid' ? 'body-outline' : 'grid-outline'} 
            size={24} 
            color={colors.text} 
          />
        }
        onRightPress={() => setViewMode(viewMode === 'grid' ? 'bodyMap' : 'grid')}
      />

      <View style={styles.content}>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Select a muscle group to see exercises and proper form
        </Text>

        {viewMode === 'bodyMap' ? (
          renderBodyMap()
        ) : (
          <FlatList
            data={muscleGroups}
            renderItem={renderMuscleGroupItem}
            keyExtractor={item => item.id}
            numColumns={2}
            contentContainerStyle={styles.gridContainer}
            showsVerticalScrollIndicator={false}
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
  subtitle: {
    fontSize: 16,
    marginVertical: 16,
  },
  gridContainer: {
    paddingBottom: 16,
  },
  muscleGroupCard: {
    flex: 1,
    margin: 8,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    height: 160,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  muscleGroupIconContainer: {
    width: 60,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  muscleGroupImage: {
    width: 60,
    height: 60,
  },
  muscleGroupName: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 4,
  },
  exerciseCount: {
    fontSize: 14,
    textAlign: 'center',
  },
  bodyMapContainer: {
    flex: 1,
    alignItems: 'center',
    position: 'relative',
  },
  bodyMapImage: {
    height: '90%',
    width: '100%',
  },
  bodyMapHotspot: {
    position: 'absolute',
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  hotspotIndicator: {
    width: 24,
    height: 24,
    borderRadius: 12,
    opacity: 0.8,
  },
  bodyMapToggle: {
    flexDirection: 'row',
    position: 'absolute',
    bottom: 20,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 20,
    padding: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  bodyMapToggleButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 16,
  },
  bodyMapToggleText: {
    fontWeight: '600',
  },
});

export default MuscleGroupsScreen;
