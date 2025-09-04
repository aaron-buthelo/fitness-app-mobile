import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import AppHeader from '../components/common/AppHeader';
import Card from '../components/common/Card';
import Button from '../components/common/Button';

const QuickProgressScreen = ({ navigation }) => {
  const { colors } = useTheme();
  const [loading, setLoading] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState({
    weight: '',
    bodyFat: '',
    measurement: '',
    measurementValue: '',
    personalRecord: '',
    personalRecordValue: ''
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
      
      // Validate form - at least one field should be filled
      if (!formData.weight && !formData.bodyFat && !formData.measurementValue && !formData.personalRecordValue) {
        Alert.alert('Missing Information', 'Please enter at least one measurement');
        setLoading(false);
        return;
      }
      
      // In a real app, you would save the data to a service or API
      // await progressService.addProgressData(formData);
      
      // Show success message
      Alert.alert('Success', 'Progress data saved successfully');
      
      // Navigate back
      navigation.goBack();
    } catch (error) {
      console.error('Error saving progress data:', error);
      Alert.alert('Error', 'Failed to save progress data');
    } finally {
      setLoading(false);
    }
  };
  
  // Measurement options
  const measurementOptions = [
    'Chest', 'Waist', 'Hips', 'Arms', 'Thighs', 'Calves'
  ];
  
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <AppHeader
        title="Track Progress"
        leftIcon={<Ionicons name="arrow-back" size={24} color={colors.textInverse} />}
        onLeftPress={() => navigation.goBack()}
      />
      
      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Quickly record your progress metrics without logging a full workout
        </Text>
        
        {/* Body Metrics Card */}
        <Card style={styles.card}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Body Metrics</Text>
          
          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel, { color: colors.text }]}>
              Weight (kg)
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
              placeholder="Enter weight"
              placeholderTextColor={colors.textTertiary}
              value={formData.weight}
              onChangeText={(value) => handleChange('weight', value)}
              keyboardType="numeric"
            />
          </View>
          
          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel, { color: colors.text }]}>
              Body Fat %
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
              placeholder="Enter body fat percentage"
              placeholderTextColor={colors.textTertiary}
              value={formData.bodyFat}
              onChangeText={(value) => handleChange('bodyFat', value)}
              keyboardType="numeric"
            />
          </View>
        </Card>
        
        {/* Measurements Card */}
        <Card style={styles.card}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Body Measurements</Text>
          
          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel, { color: colors.text }]}>
              Measurement Type
            </Text>
            <View style={styles.optionsContainer}>
              {measurementOptions.map((option) => (
                <TouchableOpacity
                  key={option}
                  style={[
                    styles.optionButton,
                    { borderColor: colors.border },
                    formData.measurement === option && [
                      styles.optionSelected,
                      { backgroundColor: colors.primary }
                    ]
                  ]}
                  onPress={() => handleChange('measurement', option)}
                >
                  <Text
                    style={[
                      styles.optionText,
                      { color: colors.text },
                      formData.measurement === option && { color: colors.textInverse }
                    ]}
                  >
                    {option}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          
          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel, { color: colors.text }]}>
              Measurement (cm)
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
              placeholder="Enter measurement"
              placeholderTextColor={colors.textTertiary}
              value={formData.measurementValue}
              onChangeText={(value) => handleChange('measurementValue', value)}
              keyboardType="numeric"
            />
          </View>
        </Card>
        
        {/* Personal Record Card */}
        <Card style={styles.card}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Personal Record</Text>
          
          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel, { color: colors.text }]}>
              Exercise Name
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
              placeholder="Enter exercise name"
              placeholderTextColor={colors.textTertiary}
              value={formData.personalRecord}
              onChangeText={(value) => handleChange('personalRecord', value)}
            />
          </View>
          
          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel, { color: colors.text }]}>
              Record Value (kg or reps)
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
              placeholder="Enter record value"
              placeholderTextColor={colors.textTertiary}
              value={formData.personalRecordValue}
              onChangeText={(value) => handleChange('personalRecordValue', value)}
            />
          </View>
        </Card>
        
        {/* Save Button */}
        <Button
          title="Save Progress"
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
  subtitle: {
    fontSize: 14,
    marginBottom: 16,
    textAlign: 'center',
  },
  card: {
    marginBottom: 16,
    padding: 16,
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
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
  },
  optionButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    marginHorizontal: 4,
    marginBottom: 8,
  },
  optionSelected: {
    borderColor: 'transparent',
  },
  optionText: {
    fontSize: 14,
  },
  saveButton: {
    marginTop: 8,
    marginBottom: 24,
  },
});

export default QuickProgressScreen;
