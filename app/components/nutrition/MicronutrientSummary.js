import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

const MicronutrientSummary = ({ nutritionData }) => {
  // Handle case where useTheme might fail
  let colors;
  try {
    const themeContext = useTheme();
    colors = themeContext.colors;
  } catch (error) {
    // Fallback colors if useTheme fails
    colors = {
      text: '#000000',
      textSecondary: '#666666',
      primary: '#2563EB',
      chart: {
        orange: '#F97316',
        blue: '#3B82F6',
        yellow: '#FBBF24',
        green: '#10B981',
        purple: '#8B5CF6',
        red: '#EF4444',
        teal: '#14B8A6',
        indigo: '#6366F1',
        pink: '#EC4899',
        lime: '#84CC16'
      }
    };
  }
  
  // Check if nutritionData is valid
  if (!nutritionData || !nutritionData.micronutrients || !nutritionData.micronutrients.keyMicronutrients) {
    console.log('No micronutrient data available for summary');
    return null;
  }
  
  const keyMicronutrients = nutritionData.micronutrients.keyMicronutrients;
  const micronutrientKeys = Object.keys(keyMicronutrients);
  
  if (micronutrientKeys.length === 0) {
    console.log('No key micronutrients found in data');
    return null;
  }
  
  console.log('Rendering micronutrient summary with keys:', micronutrientKeys);
  
  // Color mapping for different micronutrients - expanded to include more nutrients
  const nutrientColors = {
    'Iron': colors.chart.orange,
    'Calcium': colors.chart.blue,
    'Vitamin D': colors.chart.yellow,
    'Potassium': colors.chart.green,
    'Vitamin C': colors.chart.purple,
    'Vitamin A': colors.chart.red,
    'Vitamin E': colors.chart.teal,
    'Vitamin B-6': colors.chart.indigo,
    'Vitamin B-12': colors.chart.pink,
    'Folate': colors.chart.lime,
    'Magnesium': colors.primary,
    'Zinc': colors.chart.orange
  };
  
  return (
    <>
      <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 16 }]}>
        Key Micronutrients
      </Text>
      <View style={styles.micronutrientContainer}>
        {micronutrientKeys.map((key) => {
          const nutrient = keyMicronutrients[key];
          const color = nutrientColors[key] || colors.primary;
          
          // Log each micronutrient being rendered
          console.log(`Rendering ${key}: ${nutrient.value} ${nutrient.unit} (${nutrient.percentDailyValue}% DV)`);
          
          return (
            <View key={key} style={styles.micronutrientItem}>
              <Text style={[styles.micronutrientName, { color: colors.text }]}>
                {key}
              </Text>
              <View style={styles.micronutrientProgressContainer}>
                <View 
                  style={[
                    styles.micronutrientProgressBar, 
                    { backgroundColor: color + '30', width: '100%' }
                  ]}
                >
                  <View 
                    style={[
                      styles.micronutrientProgressFill, 
                      { 
                        backgroundColor: color,
                        width: `${Math.min(nutrient.percentDailyValue, 100)}%` 
                      }
                    ]}
                  />
                </View>
                <Text style={[styles.micronutrientValue, { color: colors.textSecondary }]}>
                  {nutrient.value.toFixed(1)} {nutrient.unit} ({nutrient.percentDailyValue.toFixed(0)}%)
                </Text>
              </View>
            </View>
          );
        })}
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  micronutrientContainer: {
    marginTop: 8,
  },
  micronutrientItem: {
    marginBottom: 12,
  },
  micronutrientName: {
    fontSize: 14,
    marginBottom: 4,
  },
  micronutrientProgressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  micronutrientProgressBar: {
    height: 8,
    borderRadius: 4,
    flex: 1,
    marginRight: 8,
    overflow: 'hidden',
  },
  micronutrientProgressFill: {
    height: '100%',
    borderRadius: 4,
  },
  micronutrientValue: {
    fontSize: 12,
    width: 80,
  }
});

export default MicronutrientSummary;
