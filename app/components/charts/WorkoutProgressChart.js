import React, { useState } from 'react';
import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { useTheme } from '../../context/ThemeContext';
import Card from '../common/Card';

/**
 * WorkoutProgressChart component to visualize workout progress over time
 * 
 * @param {Object} props
 * @param {Object} props.data - Data with week, month, and year views
 * @param {string} props.initialPeriod - Initial time period to display ('week', 'month', 'year')
 * @param {string} props.initialMetric - Initial metric to display ('volume', 'intensity', 'calories')
 */
const WorkoutProgressChart = ({ 
  data, 
  initialPeriod = 'week',
  initialMetric = 'volume'
}) => {
  const { colors, typography, spacing, borderRadius } = useTheme();
  const [period, setPeriod] = useState(initialPeriod);
  const [metric, setMetric] = useState(initialMetric);
  
  // Define metrics with their display properties
  const metrics = {
    volume: {
      label: 'Duration (min)',
      color: colors.primary,
      suffix: ' min'
    },
    intensity: {
      label: 'Intensity',
      color: colors.accent,
      suffix: '%'
    },
    calories: {
      label: 'Calories',
      color: colors.success,
      suffix: ' cal'
    }
  };
  
  // Get data for the current period
  const periodData = data?.[period] || { labels: [], volume: [], intensity: [], calories: [] };
  
  // Check if we have data to display
  const hasData = periodData[metric] && 
                 periodData[metric].length > 0 && 
                 periodData[metric].some(value => value > 0);
  
  // Format data for the chart library
  const formattedData = {
    labels: periodData.labels || [],
    datasets: [
      {
        data: hasData ? periodData[metric] : [0],
        color: () => metrics[metric].color,
        strokeWidth: 2
      }
    ],
    legend: [metrics[metric].label]
  };
  
  return (
    <Card style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Workout Progress</Text>
      </View>
      
      <View style={styles.controlsContainer}>
        {/* Period selector */}
        <View style={styles.periodSelector}>
          {['week', 'month', 'year'].map((p) => (
            <TouchableOpacity
              key={p}
              style={[
                styles.periodButton,
                { borderColor: colors.border },
                period === p && { 
                  backgroundColor: colors.primary,
                  borderColor: colors.primary
                }
              ]}
              onPress={() => setPeriod(p)}
            >
              <Text style={[
                styles.periodButtonText,
                { color: colors.text },
                period === p && { color: colors.textInverse }
              ]}>
                {p.charAt(0).toUpperCase() + p.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        
        {/* Metric selector */}
        <View style={styles.metricSelector}>
          {Object.keys(metrics).map((m) => (
            <TouchableOpacity
              key={m}
              style={[
                styles.metricButton,
                { borderColor: colors.border },
                metric === m && { 
                  backgroundColor: metrics[m].color,
                  borderColor: metrics[m].color
                }
              ]}
              onPress={() => setMetric(m)}
            >
              <Text style={[
                styles.metricButtonText,
                { color: colors.text },
                metric === m && { color: colors.textInverse }
              ]}>
                {metrics[m].label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
      
      {hasData ? (
        <LineChart
          data={formattedData}
          width={Dimensions.get('window').width - 40}
          height={220}
          chartConfig={{
            backgroundColor: colors.surface,
            backgroundGradientFrom: colors.surface,
            backgroundGradientTo: colors.surface,
            decimalPlaces: 0,
            color: (opacity = 1) => metrics[metric].color + opacity.toString(16).padStart(2, '0'),
            labelColor: (opacity = 1) => colors.textSecondary,
            style: {
              borderRadius: borderRadius.lg
            },
            propsForDots: {
              r: '5',
              strokeWidth: '2',
              stroke: colors.surface
            },
            propsForLabels: {
              fontSize: 12
            }
          }}
          bezier
          style={[styles.chart, { borderRadius: borderRadius.lg }]}
          withDots={true}
          withShadow={false}
          withInnerLines={false}
          withOuterLines={true}
          withVerticalLines={false}
          withHorizontalLines={true}
          withVerticalLabels={true}
          withHorizontalLabels={true}
          yAxisSuffix={metrics[metric].suffix}
          fromZero={true}
          yAxisInterval={1}
        />
      ) : (
        <View style={styles.noDataContainer}>
          <Text style={[styles.noDataText, { color: colors.textSecondary }]}>
            No workout data available for this period
          </Text>
        </View>
      )}
      
      <View style={styles.infoContainer}>
        <Text style={[styles.infoText, { color: colors.textSecondary }]}>
          {period === 'week' ? 'Current week' : 
           period === 'month' ? 'Current month' : 
           'Current year'}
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  controlsContainer: {
    marginBottom: 16,
  },
  periodSelector: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 12,
  },
  periodButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    marginHorizontal: 4,
  },
  periodButtonText: {
    fontSize: 12,
    fontWeight: '500',
  },
  metricSelector: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 8,
  },
  metricButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
  },
  metricButtonText: {
    fontSize: 12,
    fontWeight: '500',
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
    textAlign: 'center',
  },
  infoContainer: {
    marginTop: 16,
    alignItems: 'center',
  },
  infoText: {
    fontSize: 12,
    fontStyle: 'italic',
  }
});

export default WorkoutProgressChart;
