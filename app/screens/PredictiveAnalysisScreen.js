import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import AppHeader from '../components/common/AppHeader';
import Card from '../components/common/Card';
import { useTheme } from '../context/ThemeContext';

const PredictiveAnalysisScreen = ({ navigation }) => {
  const { colors } = useTheme();
  const [loading, setLoading] = useState(true);
  const [activeMetric, setActiveMetric] = useState('strength');
  const [timeframe, setTimeframe] = useState('month');
  
  // Mock data for predictions
  const [predictions, setPredictions] = useState({
    strength: {
      month: {
        labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6', 'Week 7', 'Week 8'],
        actual: [100, 105, 110, 112, null, null, null, null],
        predicted: [100, 105, 110, 112, 115, 118, 122, 125]
      },
      quarter: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        actual: [100, 110, 120, null, null, null],
        predicted: [100, 110, 120, 128, 135, 142]
      }
    },
    weight: {
      month: {
        labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6', 'Week 7', 'Week 8'],
        actual: [180, 178, 176, 175, null, null, null, null],
        predicted: [180, 178, 176, 175, 173, 172, 170, 169]
      },
      quarter: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        actual: [185, 180, 175, null, null, null],
        predicted: [185, 180, 175, 172, 169, 167]
      }
    },
    endurance: {
      month: {
        labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6', 'Week 7', 'Week 8'],
        actual: [20, 22, 25, 26, null, null, null, null],
        predicted: [20, 22, 25, 26, 28, 30, 31, 33]
      },
      quarter: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        actual: [18, 22, 26, null, null, null],
        predicted: [18, 22, 26, 29, 32, 35]
      }
    }
  });
  
  // Insights based on predictions
  const [insights, setInsights] = useState({
    strength: "Based on your consistent progress, you're on track to increase your bench press by 25% within 8 weeks. Consider adding one more strength session per week to accelerate gains.",
    weight: "Your current weight loss trajectory shows you'll reach your goal weight of 170 lbs by June. Increasing protein intake could help preserve muscle mass during this process.",
    endurance: "Your cardio capacity is improving steadily. At this rate, you'll be able to run 5K in under 25 minutes by the end of next month."
  });
  
  // Simulate loading data
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1500);
    
    return () => clearTimeout(timer);
  }, []);
  
  // Format data for chart
  const getChartData = () => {
    const data = predictions[activeMetric][timeframe];
    
    return {
      labels: data.labels,
      datasets: [
        {
          data: data.actual.map(val => val === null ? 0 : val),
          color: () => colors.primary,
          strokeWidth: 2,
          withDots: true
        },
        {
          data: data.predicted,
          color: () => colors.chart.teal + '80', // Semi-transparent
          strokeWidth: 2,
          withDots: false,
          withDashedLine: true
        }
      ],
      legend: ['Actual', 'Predicted']
    };
  };
  
  // Get min and max values for Y axis
  const getYAxisMinMax = () => {
    const data = predictions[activeMetric][timeframe];
    const allValues = [...data.actual.filter(val => val !== null), ...data.predicted];
    const min = Math.min(...allValues) * 0.9;
    const max = Math.max(...allValues) * 1.1;
    return { min, max };
  };
  
  // Get metric title
  const getMetricTitle = () => {
    switch (activeMetric) {
      case 'strength':
        return 'Strength Progress';
      case 'weight':
        return 'Weight Trajectory';
      case 'endurance':
        return 'Endurance Capacity';
      default:
        return 'Metric';
    }
  };
  
  // Get metric unit
  const getMetricUnit = () => {
    switch (activeMetric) {
      case 'strength':
        return 'lbs';
      case 'weight':
        return 'lbs';
      case 'endurance':
        return 'min';
      default:
        return '';
    }
  };
  
  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <AppHeader 
          title="Predictive Analysis" 
          leftIcon={<Ionicons name="arrow-back" size={24} color={colors.textInverse} />}
          onLeftPress={() => navigation.goBack()}
        />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.chart.teal} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Analyzing your data and generating predictions...
          </Text>
        </View>
      </View>
    );
  }
  
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <AppHeader 
        title="Predictive Analysis" 
        leftIcon={<Ionicons name="arrow-back" size={24} color={colors.textInverse} />}
        onLeftPress={() => navigation.goBack()}
      />
      
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* AI Banner */}
        <LinearGradient
          colors={['#00B4DB', '#0083B0']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.aiBanner}
        >
          <View style={styles.aiIconContainer}>
            <Ionicons name="trending-up" size={24} color="#FFFFFF" />
          </View>
          <View style={styles.aiTextContainer}>
            <Text style={styles.aiTitle}>AI-Powered Projections</Text>
            <Text style={styles.aiSubtitle}>
              Based on your workout history and progress patterns
            </Text>
          </View>
        </LinearGradient>
        
        {/* Metric Selector */}
        <View style={styles.selectorContainer}>
          <TouchableOpacity
            style={[
              styles.metricButton,
              activeMetric === 'strength' && [styles.activeMetricButton, { backgroundColor: colors.primary }]
            ]}
            onPress={() => setActiveMetric('strength')}
          >
            <Text style={[
              styles.metricButtonText,
              { color: colors.text },
              activeMetric === 'strength' && { color: colors.textInverse }
            ]}>
              Strength
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.metricButton,
              activeMetric === 'weight' && [styles.activeMetricButton, { backgroundColor: colors.primary }]
            ]}
            onPress={() => setActiveMetric('weight')}
          >
            <Text style={[
              styles.metricButtonText,
              { color: colors.text },
              activeMetric === 'weight' && { color: colors.textInverse }
            ]}>
              Weight
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.metricButton,
              activeMetric === 'endurance' && [styles.activeMetricButton, { backgroundColor: colors.primary }]
            ]}
            onPress={() => setActiveMetric('endurance')}
          >
            <Text style={[
              styles.metricButtonText,
              { color: colors.text },
              activeMetric === 'endurance' && { color: colors.textInverse }
            ]}>
              Endurance
            </Text>
          </TouchableOpacity>
        </View>
        
        {/* Timeframe Selector */}
        <View style={styles.timeframeContainer}>
          <TouchableOpacity
            style={[
              styles.timeframeButton,
              timeframe === 'month' && { borderBottomColor: colors.chart.teal, borderBottomWidth: 2 }
            ]}
            onPress={() => setTimeframe('month')}
          >
            <Text style={[
              styles.timeframeText,
              { color: colors.textSecondary },
              timeframe === 'month' && { color: colors.chart.teal }
            ]}>
              2 Months
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.timeframeButton,
              timeframe === 'quarter' && { borderBottomColor: colors.chart.teal, borderBottomWidth: 2 }
            ]}
            onPress={() => setTimeframe('quarter')}
          >
            <Text style={[
              styles.timeframeText,
              { color: colors.textSecondary },
              timeframe === 'quarter' && { color: colors.chart.teal }
            ]}>
              6 Months
            </Text>
          </TouchableOpacity>
        </View>
        
        {/* Prediction Chart */}
        <Card style={styles.chartCard}>
          <Text style={[styles.chartTitle, { color: colors.text }]}>
            {getMetricTitle()} Prediction
          </Text>
          
          <View style={styles.chartContainer}>
            <LineChart
              data={getChartData()}
              width={Dimensions.get('window').width - 64}
              height={220}
              chartConfig={{
                backgroundColor: colors.surface,
                backgroundGradientFrom: colors.surface,
                backgroundGradientTo: colors.surface,
                decimalPlaces: 0,
                color: (opacity = 1) => colors.text + opacity.toString(16).padStart(2, '0'),
                labelColor: (opacity = 1) => colors.textSecondary,
                style: {
                  borderRadius: 16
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
              style={styles.chart}
              withInnerLines={false}
              withOuterLines={true}
              withVerticalLines={false}
              withHorizontalLines={true}
              yAxisLabel=""
              yAxisSuffix={` ${getMetricUnit()}`}
              fromZero={false}
              yAxisMinValue={getYAxisMinMax().min}
              yAxisMaxValue={getYAxisMinMax().max}
            />
          </View>
          
          <View style={styles.legendContainer}>
            <View style={styles.legendItem}>
              <View style={[styles.legendColor, { backgroundColor: colors.primary }]} />
              <Text style={[styles.legendText, { color: colors.textSecondary }]}>Actual</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendColor, { backgroundColor: colors.chart.teal }]} />
              <Text style={[styles.legendText, { color: colors.textSecondary }]}>Predicted</Text>
            </View>
          </View>
        </Card>
        
        {/* AI Insight */}
        <Card style={styles.insightCard}>
          <View style={styles.insightHeader}>
            <Ionicons name="bulb-outline" size={20} color={colors.chart.teal} />
            <Text style={[styles.insightTitle, { color: colors.text }]}>AI Insight</Text>
          </View>
          <Text style={[styles.insightText, { color: colors.textSecondary }]}>
            {insights[activeMetric]}
          </Text>
        </Card>
        
        {/* Goal Projection */}
        <Card style={styles.goalCard}>
          <Text style={[styles.goalTitle, { color: colors.text }]}>Goal Projection</Text>
          
          <View style={styles.goalRow}>
            <View style={styles.goalInfo}>
              <Text style={[styles.goalLabel, { color: colors.textSecondary }]}>
                {activeMetric === 'strength' ? 'Bench Press 135 lbs' : 
                 activeMetric === 'weight' ? 'Reach 170 lbs' : 
                 'Run 5K in 25 min'}
              </Text>
              <Text style={[styles.goalDate, { color: colors.chart.teal }]}>
                {activeMetric === 'strength' ? 'June 15, 2025' : 
                 activeMetric === 'weight' ? 'July 3, 2025' : 
                 'May 22, 2025'}
              </Text>
            </View>
            <View style={[styles.goalProgress, { backgroundColor: colors.surfaceVariant }]}>
              <View 
                style={[
                  styles.goalProgressFill, 
                  { 
                    width: `${activeMetric === 'strength' ? 65 : 
                            activeMetric === 'weight' ? 70 : 
                            55}%`,
                    backgroundColor: colors.chart.teal
                  }
                ]} 
              />
            </View>
          </View>
        </Card>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    textAlign: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  aiBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  aiIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  aiTextContainer: {
    flex: 1,
  },
  aiTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  aiSubtitle: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 12,
    marginTop: 4,
  },
  selectorContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  metricButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: '#E1E5EB',
  },
  activeMetricButton: {
    borderColor: 'transparent',
  },
  metricButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  timeframeContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 16,
  },
  timeframeButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginHorizontal: 8,
  },
  timeframeText: {
    fontSize: 14,
    fontWeight: '500',
  },
  chartCard: {
    padding: 16,
    marginBottom: 16,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  chartContainer: {
    alignItems: 'center',
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  legendContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 16,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 12,
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 6,
  },
  legendText: {
    fontSize: 12,
  },
  insightCard: {
    padding: 16,
    marginBottom: 16,
  },
  insightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  insightTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  insightText: {
    fontSize: 14,
    lineHeight: 20,
  },
  goalCard: {
    padding: 16,
    marginBottom: 16,
  },
  goalTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  goalRow: {
    marginBottom: 12,
  },
  goalInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  goalLabel: {
    fontSize: 14,
  },
  goalDate: {
    fontSize: 14,
    fontWeight: '500',
  },
  goalProgress: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  goalProgressFill: {
    height: '100%',
    borderRadius: 4,
  }
});

export default PredictiveAnalysisScreen;
