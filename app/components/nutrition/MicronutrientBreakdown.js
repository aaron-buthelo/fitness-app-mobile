import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import Card from '../common/Card';

const MicronutrientBreakdown = ({ nutritionData }) => {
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
        green: '#10B981',
        blue: '#3B82F6'
      },
      background: '#FFFFFF',
      border: '#E2E8F0'
    };
  }
  
  const [activeTab, setActiveTab] = useState('vitamins');
  
  // Check if nutritionData is valid
  if (!nutritionData || !nutritionData.micronutrients) {
    console.log('No micronutrient data available for breakdown');
    return null;
  }
  
  const vitamins = nutritionData.micronutrients.vitamins || [];
  const minerals = nutritionData.micronutrients.minerals || [];
  
  // Log the micronutrient data
  console.log(`Micronutrient breakdown - Vitamins: ${vitamins.length}, Minerals: ${minerals.length}`);
  
  // If no micronutrient data, don't render
  if (!vitamins.length && !minerals.length) {
    console.log('No vitamins or minerals data available');
    return null;
  }
  
  const tabs = [
    { id: 'vitamins', label: 'Vitamins' },
    { id: 'minerals', label: 'Minerals' }
  ];
  
  return (
    <Card style={styles.micronutrientCard}>
      <Text style={[styles.cardTitle, { color: colors.text }]}>Micronutrients</Text>
      
      {/* Tab navigation */}
      <View style={styles.tabContainer}>
        {tabs.map(tab => (
          <TouchableOpacity
            key={tab.id}
            style={[
              styles.tab,
              activeTab === tab.id && { 
                backgroundColor: colors.primary + '20',
                borderBottomColor: colors.primary,
                borderBottomWidth: 2
              }
            ]}
            onPress={() => setActiveTab(tab.id)}
          >
            <Text 
              style={[
                styles.tabText, 
                { color: activeTab === tab.id ? colors.primary : colors.textSecondary }
              ]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      
      {/* Content based on active tab */}
      <ScrollView style={styles.nutrientList}>
        {activeTab === 'vitamins' && vitamins.map((vitamin, index) => {
          // Log each vitamin being rendered
          console.log(`Rendering vitamin: ${vitamin.name} - ${vitamin.value} ${vitamin.unit} (${vitamin.percentDailyValue}% DV)`);
          
          return (
            <NutrientDetailItem 
              key={index}
              nutrient={vitamin}
              color={colors.chart.green}
              colors={colors}
            />
          );
        })}
        
        {activeTab === 'minerals' && minerals.map((mineral, index) => {
          // Log each mineral being rendered
          console.log(`Rendering mineral: ${mineral.name} - ${mineral.value} ${mineral.unit} (${mineral.percentDailyValue}% DV)`);
          
          return (
            <NutrientDetailItem 
              key={index}
              nutrient={mineral}
              color={colors.chart.blue}
              colors={colors}
            />
          );
        })}
        
        {activeTab === 'vitamins' && vitamins.length === 0 && (
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            No vitamin data available
          </Text>
        )}
        
        {activeTab === 'minerals' && minerals.length === 0 && (
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            No mineral data available
          </Text>
        )}
      </ScrollView>
    </Card>
  );
};

// Reusable component for individual nutrient items
const NutrientDetailItem = ({ nutrient, color, colors }) => {
  return (
    <View style={styles.nutrientItem}>
      <View style={styles.nutrientInfo}>
        <Text style={[styles.nutrientName, { color: colors.text }]}>{nutrient.name}</Text>
        <Text style={[styles.nutrientValue, { color: colors.textSecondary }]}>
          {nutrient.value.toFixed(1)} {nutrient.unit}
        </Text>
      </View>
      <View style={styles.percentageContainer}>
        <View 
          style={[
            styles.percentageBar, 
            { 
              backgroundColor: color + '20',
              width: '100%' 
            }
          ]}
        >
          <View 
            style={[
              styles.percentageFill, 
              { 
                backgroundColor: color,
                width: `${Math.min(nutrient.percentDailyValue, 100)}%` 
              }
            ]}
          />
        </View>
        <Text style={[styles.percentageText, { color: colors.textSecondary }]}>
          {nutrient.percentDailyValue.toFixed(0)}%
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  micronutrientCard: {
    marginTop: 16,
    padding: 16,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  tabContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  tab: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginRight: 8,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
  },
  nutrientList: {
    maxHeight: 300,
  },
  nutrientItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  nutrientInfo: {
    flex: 1,
  },
  nutrientName: {
    fontSize: 14,
  },
  nutrientValue: {
    fontSize: 12,
  },
  percentageContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '40%',
  },
  percentageBar: {
    height: 8,
    borderRadius: 4,
    flex: 1,
    marginRight: 8,
    overflow: 'hidden',
  },
  percentageFill: {
    height: '100%',
    borderRadius: 4,
  },
  percentageText: {
    fontSize: 12,
    width: 30,
    textAlign: 'right',
  },
  emptyText: {
    textAlign: 'center',
    padding: 20,
    fontStyle: 'italic'
  }
});

export default MicronutrientBreakdown;
