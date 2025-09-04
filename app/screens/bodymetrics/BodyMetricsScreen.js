import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import AppHeader from '../../components/common/AppHeader';
import Card from '../../components/common/Card';
import { useTheme } from '../../context/ThemeContext';
import bodyMetricsService from '../../services/bodyMetricsService';

const BodyMetricsScreen = ({ navigation, route }) => {
  const { colors } = useTheme();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [currentWeek, setCurrentWeek] = useState(0);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [weekHasMetrics, setWeekHasMetrics] = useState(false);
  const [metrics, setMetrics] = useState({
    weight: '',
    bodyFat: '',
    measurements: {
      waist: '',
      chest: '',
      arms: '',
      thighs: ''
    }
  });
  const [latestMetrics, setLatestMetrics] = useState(null);
  const [weeksWithMetrics, setWeeksWithMetrics] = useState([]);
  const [chartData, setChartData] = useState({
    labels: [],
    datasets: [
      {
        data: [],
        color: (opacity = 1) => colors.primary,
        strokeWidth: 2
      },
      {
        data: [],
        color: (opacity = 1) => '#FF8C00', // Orange color for body fat
        strokeWidth: 2
      }
    ],
    legend: ["Weight (kg)", "Body Fat %"]
  });
  
  // Load data on mount and when route params change
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        
        // Check if a date was passed in the navigation params
        if (route.params?.selectedDate) {
          setSelectedDate(new Date(route.params.selectedDate));
        }
        
        // Get current week number
        const week = bodyMetricsService.getCurrentWeek();
        setCurrentWeek(week);
        
        // Get latest metrics
        const latest = await bodyMetricsService.getLatestMetrics();
        setLatestMetrics(latest);
        
        // Get weeks with metrics
        const weeks = await bodyMetricsService.getWeeksWithMetrics();
        setWeeksWithMetrics(weeks);
        
        // Check if current week has metrics
        const currentWeekKey = bodyMetricsService.getWeekKey();
        const hasMetrics = await bodyMetricsService.hasMetricsForWeek(currentWeekKey);
        setWeekHasMetrics(hasMetrics);
        
        // Prepare chart data
        await prepareChartData();
        
      } catch (error) {
        console.error('Error loading data:', error);
        Alert.alert('Error', 'Failed to load metrics data');
      } finally {
        setLoading(false);
      }
    };
    
    loadData();
  }, [route.params?.selectedDate]);
  
  // Check if selected week has metrics when date changes
  useEffect(() => {
    const checkSelectedWeek = async () => {
      const weekKey = bodyMetricsService.getWeekKey(selectedDate);
      const hasMetrics = await bodyMetricsService.hasMetricsForWeek(weekKey);
      setWeekHasMetrics(hasMetrics);
      
      // If week has metrics, load them
      if (hasMetrics) {
        const weekMetrics = await bodyMetricsService.getMetricsByWeekKey(weekKey);
        if (weekMetrics && weekMetrics.metrics) {
          setMetrics({
            weight: weekMetrics.metrics.weight.toString(),
            bodyFat: weekMetrics.metrics.bodyFat.toString(),
            measurements: {
              waist: weekMetrics.metrics.measurements.waist.toString(),
              chest: weekMetrics.metrics.measurements.chest ? weekMetrics.metrics.measurements.chest.toString() : '',
              arms: weekMetrics.metrics.measurements.arms ? weekMetrics.metrics.measurements.arms.toString() : '',
              thighs: weekMetrics.metrics.measurements.thighs ? weekMetrics.metrics.measurements.thighs.toString() : ''
            }
          });
        }
      } else {
        // Clear form if no metrics for this week
        setMetrics({
          weight: '',
          bodyFat: '',
          measurements: {
            waist: '',
            chest: '',
            arms: '',
            thighs: ''
          }
        });
      }
    };
    
    checkSelectedWeek();
  }, [selectedDate]);

  const prepareChartData = async () => {
    try {
      const allMetrics = await bodyMetricsService.getAllBodyMetrics();
      
      // Sort weeks chronologically
      const sortedWeeks = Object.keys(allMetrics)
        .sort((a, b) => {
          const [yearA, weekA] = a.split('-').map(Number);
          const [yearB, weekB] = b.split('-').map(Number);
          return (yearA - yearB) || (weekA - weekB);
        })
        .slice(-6); // Get last 6 weeks only
      
      // No data available
      if (sortedWeeks.length === 0) {
        setChartData({
          labels: [],
          datasets: [
            {
              data: [],
              color: (opacity = 1) => colors.primary,
              strokeWidth: 2
            },
            {
              data: [],
              color: (opacity = 1) => colors.chart.blue,
              strokeWidth: 2
            }
          ],
          legend: ["Weight", "Body Fat %"]
        });
        return;
      }
      
      // Create labels for the chart (week numbers)
      const labels = sortedWeeks.map(key => {
        const [year, week] = key.split('-');
        return `W${week}`;
      });
      
      // Extract weight data
      const weightData = sortedWeeks.map(key => 
        allMetrics[key]?.metrics?.weight || null
      );
      
      // Extract body fat data
      const bodyFatData = sortedWeeks.map(key => 
        allMetrics[key]?.metrics?.bodyFat || null
      );
      
      // Ensure we have at least one non-null value
      if (weightData.every(val => val === null) && bodyFatData.every(val => val === null)) {
        setChartData({
          labels: [],
          datasets: [
            {
              data: [],
              color: (opacity = 1) => colors.primary,
              strokeWidth: 2
            },
            {
              data: [],
              color: (opacity = 1) => colors.chart.blue,
              strokeWidth: 2
            }
          ],
          legend: ["Weight", "Body Fat %"]
        });
        return;
      }
      
      // Replace null values with appropriate values for the chart
      const cleanWeightData = weightData.map((val, index) => {
        if (val === null) {
          // Find the nearest non-null value
          let before = index - 1;
          let after = index + 1;
          
          while (before >= 0 && weightData[before] === null) {
            before--;
          }
          
          while (after < weightData.length && weightData[after] === null) {
            after++;
          }
          
          if (before >= 0 && after < weightData.length) {
            // Interpolate between before and after
            return (weightData[before] + weightData[after]) / 2;
          } else if (before >= 0) {
            return weightData[before];
          } else if (after < weightData.length) {
            return weightData[after];
          } else {
            return 0; // Fallback
          }
        }
        return val;
      });
      
      const cleanBodyFatData = bodyFatData.map((val, index) => {
        if (val === null) {
          // Find the nearest non-null value
          let before = index - 1;
          let after = index + 1;
          
          while (before >= 0 && bodyFatData[before] === null) {
            before--;
          }
          
          while (after < bodyFatData.length && bodyFatData[after] === null) {
            after++;
          }
          
          if (before >= 0 && after < bodyFatData.length) {
            // Interpolate between before and after
            return (bodyFatData[before] + bodyFatData[after]) / 2;
          } else if (before >= 0) {
            return bodyFatData[before];
          } else if (after < bodyFatData.length) {
            return bodyFatData[after];
          } else {
            return 0; // Fallback
          }
        }
        return val;
      });
      
      // Update chart data
      setChartData({
        labels,
        datasets: [
          {
            data: cleanWeightData,
            color: (opacity = 1) => colors.primary,
            strokeWidth: 2
          },
          {
            data: cleanBodyFatData,
            color: (opacity = 1) => '#FF8C00', // Orange color for body fat
            strokeWidth: 2
          }
        ],
        legend: ["Weight (kg)", "Body Fat %"]
      });
    } catch (error) {
      console.error('Error preparing chart data:', error);
    }
  };
  
  // Handle date change
  const handleDateChange = (event, date) => {
    setShowDatePicker(Platform.OS === 'ios' ? true : false);
    if (date) {
      setSelectedDate(date);
    }
  };
  
  // Handle input change
  const handleInputChange = (field, value) => {
    if (field === 'weight' || field === 'bodyFat') {
      setMetrics(prev => ({ ...prev, [field]: value }));
    } else {
      setMetrics(prev => ({
        ...prev,
        measurements: {
          ...prev.measurements,
          [field]: value
        }
      }));
    }
  };
  
  // Handle form submission
  const handleSubmit = async () => {
    // Validate inputs
    if (!metrics.weight || !metrics.bodyFat || !metrics.measurements.waist) {
      Alert.alert('Missing Information', 'Please enter at least weight, body fat, and waist measurements');
      return;
    }
    
    try {
      setSubmitting(true);
      
      // Get week key for selected date
      const weekKey = bodyMetricsService.getWeekKey(selectedDate);
      
      // Check if this week already has metrics
      const hasMetrics = await bodyMetricsService.hasMetricsForWeek(weekKey);
      
      if (hasMetrics) {
        // Ask for confirmation to overwrite
        Alert.alert(
          'Overwrite Metrics',
          'Metrics already exist for this week. Do you want to overwrite them?',
          [
            {
              text: 'Cancel',
              style: 'cancel',
              onPress: () => setSubmitting(false)
            },
            {
              text: 'Overwrite',
              style: 'destructive',
              onPress: async () => {
                await saveMetrics(weekKey, true);
              }
            }
          ]
        );
      } else {
        // Save metrics directly
        await saveMetrics(weekKey, false);
      }
    } catch (error) {
      console.error('Error submitting metrics:', error);
      Alert.alert('Error', 'Failed to save your metrics. Please try again.');
      setSubmitting(false);
    }
  };
  
  // Save metrics helper function
  const saveMetrics = async (weekKey, isUpdate) => {
    try {
      // Convert string inputs to numbers
      const metricsToSave = {
        weight: parseFloat(metrics.weight),
        bodyFat: parseFloat(metrics.bodyFat),
        measurements: {
          waist: parseFloat(metrics.measurements.waist),
          chest: metrics.measurements.chest ? parseFloat(metrics.measurements.chest) : null,
          arms: metrics.measurements.arms ? parseFloat(metrics.measurements.arms) : null,
          thighs: metrics.measurements.thighs ? parseFloat(metrics.measurements.thighs) : null
        }
      };
      
      // Save metrics for the selected week
      let success;
      if (isUpdate) {
        success = await bodyMetricsService.updateBodyMetricsForWeek(weekKey, metricsToSave);
      } else {
        success = await bodyMetricsService.saveBodyMetricsForWeek(weekKey, metricsToSave);
      }
      
      if (success) {
        // Get week number from key
        const [year, week] = weekKey.split('-').map(Number);
        
        Alert.alert('Success', `Your body metrics have been ${isUpdate ? 'updated' : 'recorded'} for Week ${week}, ${year}`);
        
        // Refresh data
        const latest = await bodyMetricsService.getLatestMetrics();
        setLatestMetrics(latest);
        
        // Update weeks with metrics
        const weeks = await bodyMetricsService.getWeeksWithMetrics();
        setWeeksWithMetrics(weeks);
        
        // Update week has metrics flag
        setWeekHasMetrics(true);
        
        // Update chart data
        await prepareChartData();
      } else {
        Alert.alert('Error', 'Failed to save your metrics. Please try again.');
      }
    } catch (error) {
      console.error('Error saving metrics:', error);
      Alert.alert('Error', 'Failed to save your metrics. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };
  
  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'short',
      month: 'short', 
      day: 'numeric'
    });
  };
  
  // Get week number and year for display
  const getWeekInfo = (date) => {
    const weekKey = bodyMetricsService.getWeekKey(date);
    const [year, week] = weekKey.split('-').map(Number);
    return { week, year };
  };
  
  // Render loading state
  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <AppHeader 
          title="Body Metrics"
          showLogo={true} 
          showBackButton={true}
          onBackPress={() => navigation.goBack()}
        />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Loading metrics data...</Text>
        </View>
      </View>
    );
  }
  
  // Get week info for selected date
  const selectedWeekInfo = getWeekInfo(selectedDate);
  
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <AppHeader 
        title="Body Metrics"
        showLogo={true} 
        showBackButton={true}
        onBackPress={() => navigation.goBack()}
      />
      
      <ScrollView 
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        
        {/* Weekly Status Card */}
        <Card style={[styles.weeklyCard, { backgroundColor: colors.surface }]}>
          <View style={styles.weeklyHeader}>
            <View>
              <Text style={[styles.weeklyTitle, { color: colors.text }]}>
                Week {selectedWeekInfo.week}, {selectedWeekInfo.year}
              </Text>
              <Text style={[styles.weeklySubtitle, { color: colors.textSecondary }]}>
                {formatDate(selectedDate)}
              </Text>
            </View>
            <TouchableOpacity
              style={[styles.calendarButton, { backgroundColor: colors.primary + '15' }]}
              onPress={() => navigation.navigate('BodyMetricsCalendar')}
            >
              <Ionicons name="calendar" size={20} color={colors.primary} />
              <Text style={[styles.calendarButtonText, { color: colors.primary }]}>Calendar</Text>
            </TouchableOpacity>
          </View>
          
          {/* Week Selector */}
          <View style={styles.weekSelector}>
            <Text style={[styles.selectorLabel, { color: colors.textSecondary }]}>Select Week</Text>
            <TouchableOpacity 
              style={[styles.datePickerButton, { 
                backgroundColor: colors.background,
                borderColor: colors.border
              }]}
              onPress={() => setShowDatePicker(true)}
            >
              <Text style={[styles.datePickerText, { color: colors.text }]}>
                {formatDate(selectedDate)}
              </Text>
              <Ionicons name="calendar-outline" size={20} color={colors.primary} />
            </TouchableOpacity>
            
            {showDatePicker && (
              <DateTimePicker
                value={selectedDate}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={handleDateChange}
                maximumDate={new Date()} // Can't select future dates
              />
            )}
          </View>
          
          {/* Week Status */}
          <View style={[
            styles.statusBox, 
            { 
              backgroundColor: weekHasMetrics 
                ? colors.success + '15' 
                : colors.primary + '15' 
            }
          ]}>
            <Ionicons 
              name={weekHasMetrics ? "checkmark-circle" : "information-circle"} 
              size={20} 
              color={weekHasMetrics ? colors.success : colors.primary} 
              style={styles.statusIcon} 
            />
            <Text style={[
              styles.statusText, 
              { 
                color: weekHasMetrics ? colors.success : colors.primary
              }
            ]}>
              {weekHasMetrics 
                ? 'Metrics have been recorded for this week' 
                : 'No metrics recorded for this week yet'}
            </Text>
          </View>
        </Card>
        
        {/* Input Form */}
        <Card style={[styles.formCard, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            {weekHasMetrics ? 'Update Metrics' : 'Record Metrics'} for Week {selectedWeekInfo.week}
          </Text>
          
          <View style={styles.formSection}>
            <Text style={[styles.formSectionTitle, { color: colors.text }]}>Basic Measurements</Text>
            
            <View style={styles.inputRow}>
              <View style={styles.inputContainer}>
                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Weight (kg) *</Text>
                <TextInput
                  style={[styles.input, { 
                    backgroundColor: colors.background,
                    color: colors.text,
                    borderColor: colors.border
                  }]}
                  placeholder="0.0"
                  placeholderTextColor={colors.textTertiary}
                  keyboardType="numeric"
                  value={metrics.weight}
                  onChangeText={(value) => handleInputChange('weight', value)}
                />
              </View>
              
              <View style={styles.inputContainer}>
                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Body Fat (%) *</Text>
                <TextInput
                  style={[styles.input, { 
                    backgroundColor: colors.background,
                    color: colors.text,
                    borderColor: colors.border
                  }]}
                  placeholder="0.0"
                  placeholderTextColor={colors.textTertiary}
                  keyboardType="numeric"
                  value={metrics.bodyFat}
                  onChangeText={(value) => handleInputChange('bodyFat', value)}
                />
              </View>
            </View>
          </View>
          
          <View style={styles.formSection}>
            <Text style={[styles.formSectionTitle, { color: colors.text }]}>Body Measurements</Text>
            
            <View style={styles.inputRow}>
              <View style={styles.inputContainer}>
                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Waist (cm) *</Text>
                <TextInput
                  style={[styles.input, { 
                    backgroundColor: colors.background,
                    color: colors.text,
                    borderColor: colors.border
                  }]}
                  placeholder="0.0"
                  placeholderTextColor={colors.textTertiary}
                  keyboardType="numeric"
                  value={metrics.measurements.waist}
                  onChangeText={(value) => handleInputChange('waist', value)}
                />
              </View>
              
              <View style={styles.inputContainer}>
                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Chest (cm)</Text>
                <TextInput
                  style={[styles.input, { 
                    backgroundColor: colors.background,
                    color: colors.text,
                    borderColor: colors.border
                  }]}
                  placeholder="0.0"
                  placeholderTextColor={colors.textTertiary}
                  keyboardType="numeric"
                  value={metrics.measurements.chest}
                  onChangeText={(value) => handleInputChange('chest', value)}
                />
              </View>
            </View>
            
            <View style={styles.inputRow}>
              <View style={styles.inputContainer}>
                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Arms (cm)</Text>
                <TextInput
                  style={[styles.input, { 
                    backgroundColor: colors.background,
                    color: colors.text,
                    borderColor: colors.border
                  }]}
                  placeholder="0.0"
                  placeholderTextColor={colors.textTertiary}
                  keyboardType="numeric"
                  value={metrics.measurements.arms}
                  onChangeText={(value) => handleInputChange('arms', value)}
                />
              </View>
              
              <View style={styles.inputContainer}>
                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Thighs (cm)</Text>
                <TextInput
                  style={[styles.input, { 
                    backgroundColor: colors.background,
                    color: colors.text,
                    borderColor: colors.border
                  }]}
                  placeholder="0.0"
                  placeholderTextColor={colors.textTertiary}
                  keyboardType="numeric"
                  value={metrics.measurements.thighs}
                  onChangeText={(value) => handleInputChange('thighs', value)}
                />
              </View>
            </View>
          </View>
          
          <Text style={[styles.requiredText, { color: colors.textSecondary }]}>* Required fields</Text>
          
          <TouchableOpacity
            style={[
              styles.submitButton, 
              { backgroundColor: colors.primary }
            ]}
            onPress={handleSubmit}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator size="small" color={colors.textInverse} />
            ) : (
              <>
                <Ionicons 
                  name="save-outline" 
                  size={20} 
                  color={colors.textInverse} 
                  style={styles.submitIcon} 
                />
                <Text style={[styles.submitText, { color: colors.textInverse }]}>
                  {weekHasMetrics ? 'Update Metrics' : 'Save Metrics'}
                </Text>
              </>
            )}
          </TouchableOpacity>
        </Card>

        {/* Recorded Weeks */}
        {weeksWithMetrics.length > 0 && (
          <Card style={[styles.weeksCard, { backgroundColor: colors.surface }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Recorded Weeks</Text>
            
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.weeksScrollContent}
            >
              {weeksWithMetrics
                .sort((a, b) => {
                  // Sort by year and week in descending order (newest first)
                  if (a.year !== b.year) return b.year - a.year;
                  return b.week - a.week;
                })
                .map((weekData, index) => (
                <TouchableOpacity
                  key={weekData.weekKey}
                  style={[
                    styles.weekItem,
                    { 
                      backgroundColor: bodyMetricsService.getWeekKey(selectedDate) === weekData.weekKey 
                        ? colors.primary + '20' 
                        : colors.background
                    }
                  ]}
                  onPress={() => {
                    // Calculate a date in this week
                    const year = weekData.year;
                    const weekNumber = weekData.week;
                    const simple = new Date(year, 0, 1 + (weekNumber - 1) * 7);
                    setSelectedDate(simple);
                  }}
                >
                  <Text style={[styles.weekItemText, { color: colors.text }]}>
                    Week {weekData.week}, {weekData.year}
                  </Text>
                  <Ionicons 
                    name="chevron-forward" 
                    size={16} 
                    color={colors.textSecondary} 
                  />
                </TouchableOpacity>
              ))}
            </ScrollView>
          </Card>
        )}

        {/* Progress Chart */}
        <Card style={[styles.chartCard, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Progress Trends</Text>
          <View style={styles.chartContainer}>
            {chartData.labels.length > 0 ? (
              <LineChart
                data={chartData}
                width={Dimensions.get('window').width - 64}
                height={220}
                chartConfig={{
                  backgroundColor: colors.surface,
                  backgroundGradientFrom: colors.surface,
                  backgroundGradientTo: colors.surface,
                  decimalPlaces: 1,
                  color: (opacity = 1) => colors.text,
                  labelColor: (opacity = 1) => colors.textSecondary,
                  style: {
                    borderRadius: 16
                  },
                  propsForDots: {
                    r: "5",
                    strokeWidth: "2",
                    stroke: colors.surface
                  }
                }}
                bezier
                style={{
                  marginVertical: 8,
                  borderRadius: 16
                }}
                fromZero={false}
                yAxisSuffix=""
                yAxisInterval={1}
                segments={4}
                legend={chartData.legend}
                formatYLabel={(value) => {
                  return parseFloat(value).toFixed(1);
                }}
              />
            ) : (
              <View style={styles.noDataContainer}>
                <Text style={[styles.noDataText, { color: colors.textSecondary }]}>
                  Not enough data to display chart
                </Text>
              </View>
            )}
          </View>
        </Card>

        {/* Latest Metrics Card */}
        {latestMetrics && (
          <Card style={[styles.metricsCard, { backgroundColor: colors.surface }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Latest Recorded Metrics</Text>
            <Text style={[styles.dateText, { color: colors.textSecondary }]}>
              {formatDate(latestMetrics.date)}
            </Text>
            
            <View style={styles.metricRow}>
              <View style={styles.metricItem}>
                <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Weight</Text>
                <View style={styles.metricValueContainer}>
                  <Text style={[styles.metricValue, { color: colors.text }]}>
                    {latestMetrics.metrics.weight}
                  </Text>
                  <Text style={[styles.metricUnit, { color: colors.textSecondary }]}>kg</Text>
                </View>
              </View>
              
              <View style={styles.metricItem}>
                <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Body Fat</Text>
                <View style={styles.metricValueContainer}>
                  <Text style={[styles.metricValue, { color: colors.text }]}>
                    {latestMetrics.metrics.bodyFat}
                  </Text>
                  <Text style={[styles.metricUnit, { color: colors.textSecondary }]}>%</Text>
                </View>
              </View>
            </View>
            
            <View style={styles.metricRow}>
              <View style={styles.metricItem}>
                <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Waist</Text>
                <View style={styles.metricValueContainer}>
                  <Text style={[styles.metricValue, { color: colors.text }]}>
                    {latestMetrics.metrics.measurements.waist}
                  </Text>
                  <Text style={[styles.metricUnit, { color: colors.textSecondary }]}>cm</Text>
                </View>
              </View>
              
              <View style={styles.metricItem}>
                <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Chest</Text>
                <View style={styles.metricValueContainer}>
                  <Text style={[styles.metricValue, { color: colors.text }]}>
                    {latestMetrics.metrics.measurements.chest || '-'}
                  </Text>
                  <Text style={[styles.metricUnit, { color: colors.textSecondary }]}>cm</Text>
                </View>
              </View>
            </View>
          </Card>
        )}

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
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  weeklyCard: {
    marginBottom: 16,
    padding: 16,
    borderRadius: 16,
  },
  weeklyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  weeklyTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  weeklySubtitle: {
    fontSize: 14,
  },
  calendarButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  calendarButtonText: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 4,
  },
  weekSelector: {
    marginBottom: 16,
  },
  selectorLabel: {
    fontSize: 14,
    marginBottom: 8,
  },
  datePickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderWidth: 1,
    borderRadius: 8,
  },
  datePickerText: {
    fontSize: 16,
  },
  statusBox: {
    flexDirection: 'row',
    padding: 12,
    borderRadius: 8,
  },
  statusIcon: {
    marginRight: 8,
    marginTop: 2,
  },
  statusText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  metricsCard: {
    marginBottom: 16,
    padding: 16,
    borderRadius: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  chartCard: {
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
  },
  chartContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  noDataContainer: {
    height: 220,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  noDataText: {
    fontSize: 16,
  },
  dateText: {
    fontSize: 14,
    marginBottom: 16,
  },
  metricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  metricItem: {
    width: '48%',
  },
  metricLabel: {
    fontSize: 14,
    marginBottom: 4,
  },
  metricValueContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  metricValue: {
    fontSize: 24,
    fontWeight: '600',
  },
  metricUnit: {
    fontSize: 14,
    marginLeft: 4,
  },
  formCard: {
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
  },
  formSection: {
    marginBottom: 16,
  },
  formSectionTitle: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 12,
  },
  inputRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  inputContainer: {
    width: '48%',
  },
  inputLabel: {
    fontSize: 14,
    marginBottom: 4,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 16,
  },
  requiredText: {
    fontSize: 12,
    marginBottom: 16,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
  },
  submitIcon: {
    marginRight: 8,
  },
  submitText: {
    fontSize: 16,
    fontWeight: '600',
  },
  weeksCard: {
    padding: 16,
    borderRadius: 16,
  },
  weeksScrollContent: {
    paddingTop: 8,
    paddingBottom: 4,
  },
  weekItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginRight: 12,
    marginBottom: 8,
    minWidth: 150,
  },
  weekItemText: {
    fontSize: 16,
  }
});

export default BodyMetricsScreen;
