import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import AppHeader from '../../components/common/AppHeader';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';

const AddWellnessDataScreen = ({ navigation, route }) => {
  const { colors } = useTheme();
  const [loading, setLoading] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState({
    sleepHours: '',
    stressLevel: '3',
    mood: 'good',
    notes: ''
  });
  
  // Handle form input changes
  const handleChange = (field, value) => {
    setFormData({
      ...formData,
      [field]: value
    });
  };
  
  // Handle form submission
  const handleSubmit = async () => {
    try {
      setLoading(true);
      
      // Validate form
      if (!formData.sleepHours) {
        Alert.alert('Missing Information', 'Please enter your sleep hours');
        setLoading(false);
        return;
      }
      
      // In a real app, you would save the data to a service or API
      // await wellnessService.addWellnessData(formData);
      
      // Show success message
      Alert.alert('Success', 'Wellness data added successfully');
      
      // Navigate back
      navigation.goBack();
    } catch (error) {
      console.error('Error adding wellness data:', error);
      Alert.alert('Error', 'Failed to add wellness data');
    } finally {
      setLoading(false);
    }
  };
  
  // Render stress level selector
  const renderStressLevelSelector = () => {
    const levels = [
      { value: '1', label: 'Very Low' },
      { value: '2', label: 'Low' },
      { value: '3', label: 'Moderate' },
      { value: '4', label: 'High' },
      { value: '5', label: 'Very High' }
    ];
    
    return (
      <View style={styles.stressLevelContainer}>
        {levels.map((level) => (
          <TouchableOpacity
            key={level.value}
            style={[
              styles.stressLevelOption,
              { borderColor: colors.border },
              formData.stressLevel === level.value && [
                styles.stressLevelSelected,
                { backgroundColor: getStressLevelColor(level.value) }
              ]
            ]}
            onPress={() => handleChange('stressLevel', level.value)}
          >
            <Text
              style={[
                styles.stressLevelText,
                { color: formData.stressLevel === level.value ? colors.textInverse : colors.text }
              ]}
            >
              {level.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  };
  
  // Get color for stress level
  const getStressLevelColor = (level) => {
    switch (level) {
      case '1':
        return colors.success;
      case '2':
        return colors.chart.green;
      case '3':
        return colors.chart.yellow;
      case '4':
        return colors.chart.orange;
      case '5':
        return colors.error;
      default:
        return colors.primary;
    }
  };
  
  // Render mood selector
  const renderMoodSelector = () => {
    const moods = [
      { value: 'great', label: 'Great', icon: 'happy' },
      { value: 'good', label: 'Good', icon: 'happy-outline' },
      { value: 'okay', label: 'Okay', icon: 'sad-outline' },
      { value: 'bad', label: 'Bad', icon: 'sad' }
    ];
    
    return (
      <View style={styles.moodContainer}>
        {moods.map((mood) => (
          <TouchableOpacity
            key={mood.value}
            style={[
              styles.moodOption,
              { borderColor: colors.border },
              formData.mood === mood.value && [
                styles.moodSelected,
                { backgroundColor: getMoodColor(mood.value) }
              ]
            ]}
            onPress={() => handleChange('mood', mood.value)}
          >
            <Ionicons
              name={mood.icon}
              size={24}
              color={formData.mood === mood.value ? colors.textInverse : colors.text}
            />
            <Text
              style={[
                styles.moodText,
                { color: formData.mood === mood.value ? colors.textInverse : colors.text }
              ]}
            >
              {mood.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  };
  
  // Get color for mood
  const getMoodColor = (mood) => {
    switch (mood) {
      case 'great':
        return colors.success;
      case 'good':
        return colors.primary;
      case 'okay':
        return colors.chart.yellow;
      case 'bad':
        return colors.error;
      default:
        return colors.primary;
    }
  };
  
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <AppHeader
        title="Add Wellness Data"
        leftIcon={<Ionicons name="arrow-back" size={24} color={colors.textInverse} />}
        onLeftPress={() => navigation.goBack()}
      />
      
      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Sleep Hours */}
        <Card style={styles.card}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Sleep Hours</Text>
          
          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel, { color: colors.text }]}>
              How many hours did you sleep?
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  color: colors.text
                }
              ]}
              placeholder="Enter sleep hours"
              placeholderTextColor={colors.textTertiary}
              value={formData.sleepHours}
              onChangeText={(value) => handleChange('sleepHours', value)}
              keyboardType="numeric"
            />
          </View>
        </Card>
        
        {/* Stress Level */}
        <Card style={styles.card}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Stress Level</Text>
          
          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel, { color: colors.text }]}>
              How would you rate your stress level today?
            </Text>
            {renderStressLevelSelector()}
          </View>
        </Card>
        
        {/* Mood */}
        <Card style={styles.card}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Mood</Text>
          
          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel, { color: colors.text }]}>
              How are you feeling today?
            </Text>
            {renderMoodSelector()}
          </View>
        </Card>
        
        {/* Notes */}
        <Card style={styles.card}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Notes</Text>
          
          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel, { color: colors.text }]}>
              Any additional notes about your day?
            </Text>
            <TextInput
              style={[
                styles.textArea,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  color: colors.text
                }
              ]}
              placeholder="Enter notes (optional)"
              placeholderTextColor={colors.textTertiary}
              value={formData.notes}
              onChangeText={(value) => handleChange('notes', value)}
              multiline={true}
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>
        </Card>
        
        {/* Save Button */}
        <Button
          title="Save Wellness Data"
          onPress={handleSubmit}
          gradient={true}
          style={styles.saveButton}
          loading={loading}
        />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  card: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  textArea: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    minHeight: 100,
  },
  stressLevelContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
  },
  stressLevelOption: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 8,
    borderWidth: 1,
    marginHorizontal: 4,
    marginBottom: 8,
    alignItems: 'center',
    minWidth: 60,
  },
  stressLevelSelected: {
    borderColor: 'transparent',
  },
  stressLevelText: {
    fontSize: 12,
    fontWeight: '500',
  },
  moodContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: -4,
  },
  moodOption: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 8,
    borderWidth: 1,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  moodSelected: {
    borderColor: 'transparent',
  },
  moodText: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 4,
  },
  saveButton: {
    marginTop: 8,
    marginBottom: 24,
  },
});

export default AddWellnessDataScreen;
