import React, { useState } from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import { BarChart } from 'react-native-chart-kit';
import { useTheme } from '../../context/ThemeContext';
import Card from '../common/Card';

/**
 * BodyMetricsChart component to visualize body metrics over time
 * 
 * @param {Object} props
 * @param {Object} props.data - Data from API with labels (week numbers), weight, bodyFat, and muscle arrays
 * @param {string} props.initialMetric - Initial metric to display ('weight', 'bodyFat', 'muscle')
 */
const BodyMetricsChart = ({ data, initialMetric = 'weight' }) => {
  const { colors, typography, spacing, borderRadius } = useTheme();
  const [activeMetric, setActiveMetric] = useState(initialMetric);
  
  // Define metrics with their display properties
  const metrics = {
    weight: {
      label: 'Weight (kg)',
      color: colors.primary,
      suffix: ' kg',
      decimals: 1
    },
    bodyFat: {
      label: 'Body Fat %',
      color: colors.accent,
      suffix: '%',
      decimals: 1
    },
    muscle: {
      label: 'Muscle Mass (kg)',
      color: colors.success,
      suffix: ' kg',
      decimals: 1
    }
  };
  
  // Use provided data or fallback to empty data structure
  const chartData = data || {
    labels: [],
    weight: [],
    bodyFat: [],
    muscle: []
  };
  
  // Format data for the chart library
  const formattedData = {
    labels: chartData.labels,
    datasets: [
      {
        data: chartData[activeMetric] || []
      }
    ]
  };
  
  // Calculate min and max values for better chart scaling
  const metricValues = chartData[activeMetric] || [];
  const minValue = metricValues.length > 0 ? Math.floor(Math.min(...metricValues) * 0.95) : 0;
  const maxValue = metricValues.length > 0 ? Math.ceil(Math.max(...metricValues) * 1.05) : 100;
  
  // Calculate change from first to last measurement
  const calculateChange = () => {
    if (metricValues.length < 2) return 0;
    return metricValues[metricValues.length - 1] - metricValues[0];
  };
  
  const change = calculateChange();
  
  // Determine if the change is positive or negative based on the metric
  // For weight and body fat, negative is good; for muscle, positive is good
  const isPositiveChange = activeMetric === 'muscle' ? change > 0 : change < 0;
  
  return (
    <Card style={styles.container}>
      <Text style={[styles.title, { color: colors.text }]}>Body Metrics</Text>
      
      <View style={styles.metricSelector}>
        {Object.keys(metrics).map(metric => (
          <TouchableOpacity
            key={metric}
            style={[
              styles.metricButton,
              { borderColor: colors.border },
              activeMetric === metric && { 
                backgroundColor: metrics[metric].color,
                borderColor: metrics[metric].color
              }
            ]}
            onPress={() => setActiveMetric(metric)}
          >
            <Text style={[
              styles.metricButtonText,
              { color: colors.text },
              activeMetric === metric && { color: colors.textInverse }
            ]}>
              {metrics[metric].label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      
      {metricValues.length > 0 ? (
        <View style={styles.chartContainer}>
          <BarChart
            data={formattedData}
            width={Dimensions.get('window').width - 40}
            height={220}
            yAxisLabel=""
            yAxisSuffix={metrics[activeMetric].suffix}
            chartConfig={{
              backgroundColor: colors.surface,
              backgroundGradientFrom: colors.surface,
              backgroundGradientTo: colors.surface,
              decimalPlaces: metrics[activeMetric].decimals,
              color: (opacity = 1) => metrics[activeMetric].color + opacity.toString(16).padStart(2, '0'),
              labelColor: (opacity = 1) => colors.textSecondary,
              style: {
                borderRadius: borderRadius.lg
              },
              barPercentage: 0.7,
              propsForLabels: {
                fontSize: 14,
                fontWeight: 'bold'
              }
            }}
            style={[styles.chart, { borderRadius: borderRadius.lg }]}
            showValuesOnTopOfBars={true}
            fromZero={false}
            withInnerLines={false}
            segments={4}
            yAxisInterval={1}
          />
        </View>
      ) : (
        <View style={styles.noDataContainer}>
          <Text style={[styles.noDataText, { color: colors.textSecondary }]}>
            No body metrics data available
          </Text>
        </View>
      )}
      
      <View style={styles.statsContainer}>
        <View style={[styles.statItem, { backgroundColor: colors.surfaceVariant }]}>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Current</Text>
          <Text style={[styles.statValue, { color: colors.text }]}>
            {metricValues.length > 0 ? 
              `${metricValues[metricValues.length - 1]}${metrics[activeMetric].suffix}` : 
              'N/A'}
          </Text>
        </View>
        
        <View style={[styles.statItem, { backgroundColor: colors.surfaceVariant }]}>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Change</Text>
          <Text style={[
            styles.statValue, 
            { 
              color: metricValues.length > 1 ? 
                (isPositiveChange ? colors.success : colors.error) : 
                colors.textSecondary 
            }
          ]}>
            {metricValues.length > 1 ? 
              `${change > 0 ? '+' : ''}${change.toFixed(metrics[activeMetric].decimals)}${metrics[activeMetric].suffix}` : 
              'N/A'}
          </Text>
        </View>
        
        <View style={[styles.statItem, { backgroundColor: colors.surfaceVariant }]}>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Goal</Text>
          <Text style={[styles.statValue, { color: colors.primary }]}>
            {activeMetric === 'weight' ? '70 kg' : 
             activeMetric === 'bodyFat' ? '15%' : 
             '60 kg'}
          </Text>
        </View>
      </View>
      
      <View style={styles.weekInfo}>
        <Text style={[styles.weekInfoText, { color: colors.textSecondary }]}>
          Showing most recent 6 measurements by week number
        </Text>
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 10,
    padding: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  metricSelector: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  metricButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
  },
  metricButtonText: {
    fontSize: 12,
    fontWeight: '500',
  },
  chartContainer: {
    alignItems: 'center',
    marginBottom: 10,
  },
  chart: {
    marginVertical: 8,
  },
  noDataContainer: {
    height: 220,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noDataText: {
    fontSize: 16,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    marginHorizontal: 4,
  },
  statLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  weekInfo: {
    marginTop: 16,
    alignItems: 'center',
  },
  weekInfoText: {
    fontSize: 12,
    fontStyle: 'italic',
  }
});

export default BodyMetricsChart;
