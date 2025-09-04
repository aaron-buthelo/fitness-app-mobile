import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import AppHeader from '../../components/common/AppHeader';
import Card from '../../components/common/Card';
import DeviceStatusCard from '../../components/devices/DeviceStatusCard';
import NotificationIcon from '../../components/notifications/NotificationIcon';
import { useTheme } from '../../context/ThemeContext';
import {
  fetchBodyMetricsData,
  fetchWorkoutProgressData
} from '../../services/chartDataService';
import { fetchDashboardData } from '../../services/dashboardService';

const DashboardScreen = ({ navigation }) => {
  const { colors, typography, spacing } = useTheme();
  const [loading, setLoading] = useState(true);
  const [workoutData, setWorkoutData] = useState(null);
  const [metricsData, setMetricsData] = useState(null);
  const [dashboardData, setDashboardData] = useState(null);
  const [connectedDevices, setConnectedDevices] = useState([
    {
      id: '1',
      name: 'Apple Watch',
      type: 'smartwatch',
      icon: 'watch-outline',
      connected: true,
      batteryLevel: 72,
      lastSync: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
    }
  ]);
  
  // Animation for AI Coach icon
  const pulseAnim = useRef(new Animated.Value(1)).current;
  
  // Setup pulse animation
  useEffect(() => {
    const pulsate = Animated.sequence([
      Animated.timing(pulseAnim, {
        toValue: 1.1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(pulseAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      })
    ]);
    
    Animated.loop(pulsate).start();
    
    return () => {
      pulseAnim.setValue(1);
    };
  }, []);
  
  // Fetch data on component mount
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        
        // In a real app, you would use the actual user ID
        const userId = 'current-user';
        
        // Check if Health Connect is available
        let isHealthConnectAvailable = false;
        try {
          const { isHealthConnectAvailable: checkAvailability } = require('../../services/healthConnectService');
          isHealthConnectAvailable = await checkAvailability();
          console.log('[DashboardScreen] Health Connect available:', isHealthConnectAvailable);
          
          // Update connected devices if Health Connect is available
          if (isHealthConnectAvailable) {
            setConnectedDevices([
              {
                id: 'pixel-watch-1',
                name: 'Pixel Watch',
                type: 'Wear OS',
                icon: 'watch-outline',
                connected: false, // Start disconnected so user can test connection flow
                batteryLevel: 72, // Mock battery level
                lastSync: new Date(), // Current time as last sync
              }
            ]);
          }
        } catch (error) {
          console.error('[DashboardScreen] Error checking Health Connect:', error);
        }
        
        // Fetch data in parallel
        const [workoutProgressData, bodyMetricsData, dashboard] = await Promise.all([
          fetchWorkoutProgressData(userId),
          fetchBodyMetricsData(userId),
          fetchDashboardData(userId)
        ]);
        
        setWorkoutData(workoutProgressData);
        setMetricsData(bodyMetricsData);
        setDashboardData(dashboard);
      } catch (error) {
        console.error('[DashboardScreen] Error loading dashboard data:', error);
        // In a real app, you would show an error message to the user
      } finally {
        setLoading(false);
      }
    };
    
    loadData();
  }, []);
  
  // Render loading state
  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <AppHeader title="Dashboard" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Loading your fitness data...
          </Text>
        </View>
      </View>
    );
  }
  
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <AppHeader 
        title="AiCentra Fitness" 
        rightIcon={<NotificationIcon />}
      />
      
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Welcome Section */}
        <Card style={styles.welcomeCard}>
          <View style={styles.welcomeHeader}>
            <View>
              <Text style={[styles.welcomeText, { color: colors.text }]}>
                Welcome back, {dashboardData?.user?.firstName || 'User'}!
              </Text>
              <Text style={[styles.dateText, { color: colors.textSecondary }]}>
                {new Date().toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </Text>
            </View>
            <TouchableOpacity 
              style={[styles.profileButton, { backgroundColor: colors.primary }]}
              onPress={() => navigation.navigate('Profile')}
            >
              <Ionicons name="person" size={20} color={colors.textInverse} />
            </TouchableOpacity>
          </View>
          
          <View style={styles.statsHeader}>
            <Text style={[styles.statsTitle, { color: colors.text }]}>This Week's Stats</Text>
            <Text style={[styles.statsSubtitle, { color: colors.textSecondary }]}>Last 7 days</Text>
          </View>
          
          <View style={styles.statsContainer}>
            <View style={[styles.statItem, { backgroundColor: colors.surfaceVariant }]}>
              <Ionicons name="flame" size={24} color={colors.primary} />
              <Text style={[styles.statValue, { color: colors.text }]}>{dashboardData?.stats?.calories || 0}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Calories</Text>
            </View>
            
            <View style={[styles.statItem, { backgroundColor: colors.surfaceVariant }]}>
              <Ionicons name="barbell" size={24} color={colors.accent} />
              <Text style={[styles.statValue, { color: colors.text }]}>{dashboardData?.stats?.workouts || 0}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Workouts</Text>
            </View>
            
            <View style={[styles.statItem, { backgroundColor: colors.surfaceVariant }]}>
              <Ionicons name="time" size={24} color={colors.success} />
              <Text style={[styles.statValue, { color: colors.text }]}>{dashboardData?.stats?.activeTime || 0}h</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Active Time</Text>
            </View>
          </View>
        </Card>
        
        {/* Insight of the Day Card */}
        <Card style={styles.insightCard}>
          <View style={styles.insightHeader}>
            <Ionicons name="bulb-outline" size={20} color={colors.primary} />
            <Text style={[styles.insightTitle, { color: colors.text }]}>Today's Insight</Text>
          </View>
          <Text style={[styles.insightText, { color: colors.textSecondary }]}>
            {dashboardData?.insight?.text || 'No insights available today.'}
          </Text>
          <TouchableOpacity style={styles.insightActionButton}>
            <Text style={[styles.insightActionText, { color: colors.primary }]}>
              {dashboardData?.insight?.actionText || 'View Details'}
            </Text>
          </TouchableOpacity>
        </Card>
        
        {/* Quick Actions */}
        <View style={styles.actionsContainer}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Quick Actions</Text>
          <ScrollView 
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.actionsScrollContent}
          >
            <TouchableOpacity 
              style={styles.actionButtonCircle}
              onPress={() => navigation.navigate('AddWorkout')}
            >
              <View style={styles.actionIconCircle}>
                <LinearGradient
                  colors={['#4CAF50', '#8BC34A']}
                  style={{
                    width: '100%',
                    height: '100%',
                    justifyContent: 'center',
                    alignItems: 'center',
                    borderRadius: 26,
                  }}
                >
                  <Ionicons name="barbell-outline" size={22} color="#FFFFFF" />
                </LinearGradient>
              </View>
              <Text style={[styles.actionTextCircle, { color: colors.text }]}>Log Workout</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.actionButtonCircle}
              onPress={() => navigation.navigate('AddMeal')}
            >
              <View style={styles.actionIconCircle}>
                <LinearGradient
                  colors={['#FF9800', '#FF5722']}
                  style={{
                    width: '100%',
                    height: '100%',
                    justifyContent: 'center',
                    alignItems: 'center',
                    borderRadius: 26,
                  }}
                >
                  <Ionicons name="restaurant" size={22} color="#FFFFFF" />
                </LinearGradient>
              </View>
              <Text style={[styles.actionTextCircle, { color: colors.text }]}>Log Meal</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.actionButtonCircle}
              onPress={() => navigation.navigate('Devices')}
            >
              <View style={styles.actionIconCircle}>
                <LinearGradient
                  colors={['#2196F3', '#03A9F4']}
                  style={{
                    width: '100%',
                    height: '100%',
                    justifyContent: 'center',
                    alignItems: 'center',
                    borderRadius: 26,
                  }}
                >
                  <Ionicons name="watch-outline" size={22} color="#FFFFFF" />
                </LinearGradient>
              </View>
              <Text style={[styles.actionTextCircle, { color: colors.text }]}>Devices</Text>
            </TouchableOpacity>
          
            <TouchableOpacity 
              style={styles.actionButtonCircle}
              onPress={() => navigation.navigate('Progress')}
            >
              <View style={styles.actionIconCircle}>
                <LinearGradient
                  colors={['#9C27B0', '#673AB7']}
                  style={{
                    width: '100%',
                    height: '100%',
                    justifyContent: 'center',
                    alignItems: 'center',
                    borderRadius: 26,
                  }}
                >
                  <Ionicons name="analytics" size={22} color="#FFFFFF" />
                </LinearGradient>
              </View>
              <Text style={[styles.actionTextCircle, { color: colors.text }]}>Progress</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.actionButtonCircle}
              onPress={() => navigation.navigate('BodyMetrics')}
            >
              <View style={styles.actionIconCircle}>
                <LinearGradient
                  colors={['#009688', '#4CAF50']}
                  style={{
                    width: '100%',
                    height: '100%',
                    justifyContent: 'center',
                    alignItems: 'center',
                    borderRadius: 26,
                  }}
                >
                  <Ionicons name="body-outline" size={22} color="#FFFFFF" />
                </LinearGradient>
              </View>
              <Text style={[styles.actionTextCircle, { color: colors.text }]}>Body Metrics</Text>
            </TouchableOpacity>


            <TouchableOpacity 
              style={styles.actionButtonCircle}
              onPress={() => navigation.navigate('MuscleGroups')}
            >
              <View style={styles.actionIconCircle}>
                <LinearGradient
                  colors={['#009688', '#4CAF50']}
                  style={{
                    width: '100%',
                    height: '100%',
                    justifyContent: 'center',
                    alignItems: 'center',
                    borderRadius: 26,
                  }}
                >
                  <Ionicons name="fitness-outline" size={22} color="#FFFFFF" />
                </LinearGradient>
              </View>
              <Text style={[styles.actionTextCircle, { color: colors.text }]}>Exercises</Text>
            </TouchableOpacity>

          
            <TouchableOpacity 
              style={styles.actionButtonCircle}
              onPress={() => navigation.navigate('AICoach')}
            >
              <Animated.View 
                style={[
                  styles.actionIconCircle, 
                  { 
                    transform: [{ scale: pulseAnim }],
                    overflow: 'hidden',
                    padding: 0
                  }
                ]}
              >
                <LinearGradient
                  colors={['#4A00E0', '#8E2DE2']}
                  style={{
                    width: '100%',
                    height: '100%',
                    justifyContent: 'center',
                    alignItems: 'center'
                  }}
                >
                  <Ionicons name="flash" size={22} color="#FFFFFF" />
                </LinearGradient>
              </Animated.View>
              <Text style={[styles.actionTextCircle, { color: colors.text }]}>AI Coach</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.actionButtonCircle}
              onPress={() => navigation.navigate('Predictions')}
            >
              <Animated.View 
                style={[
                  styles.actionIconCircle, 
                  { 
                    transform: [{ scale: pulseAnim }],
                    overflow: 'hidden',
                    padding: 0
                  }
                ]}
              >
                <LinearGradient
                  colors={['#4A00E0', '#8E2DE2']}
                  style={{
                    width: '100%',
                    height: '100%',
                    justifyContent: 'center',
                    alignItems: 'center'
                  }}
                >
                  <Ionicons name="flash" size={22} color="#FFFFFF" />
                </LinearGradient>
              </Animated.View>
              <Text style={[styles.actionTextCircle, { color: colors.text }]}>Predictions</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.actionButtonCircle}
              onPress={() => navigation.navigate('Predictions')}
            >
              <View style={styles.actionIconCircle}>
                <LinearGradient
                  colors={['#FF5722', '#FF9800']}
                  style={{
                    width: '100%',
                    height: '100%',
                    justifyContent: 'center',
                    alignItems: 'center',
                    borderRadius: 26,
                  }}
                >
                  <Ionicons name="calendar" size={22} color="#FFFFFF" />
                </LinearGradient>
              </View>
              <Text style={[styles.actionTextCircle, { color: colors.text }]}>Workout Plans</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
        
        {/* Connected Devices */}
        <DeviceStatusCard 
          devices={connectedDevices}
          onPress={() => navigation.navigate('Devices')}
          colors={colors}
          onSync={async () => {
            try {
              // If Health Connect is connected, sync data
              if (connectedDevices.some(d => d.connected)) {
                const { getAllHealthData } = require('../../services/healthConnectService');
                await getAllHealthData();
                
                // Update last sync time
                setConnectedDevices(prevDevices => 
                  prevDevices.map(device => ({
                    ...device,
                    lastSync: new Date()
                  }))
                );
                
                // Show success message
                Alert.alert('Success', 'Device data synced successfully!');
              }
            } catch (error) {
              console.error('[DashboardScreen] Error syncing device data:', error);
              Alert.alert('Error', 'Failed to sync device data.');
            }
          }}
          isSyncing={false}
        />
        
        {/* Upcoming Workouts */}
        {/* <View style={styles.upcomingContainer}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Upcoming Workouts</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Workouts')}>
              <Text style={[styles.seeAllText, { color: colors.primary }]}>See All</Text>
            </TouchableOpacity>
          </View>
          
          <Card style={styles.workoutCard}>
            <View style={styles.workoutHeader}>
              <View style={[styles.workoutBadge, { backgroundColor: colors.primary }]}>
                <Ionicons name="barbell" size={16} color={colors.textInverse} />
              </View>
              <Text style={[styles.workoutTitle, { color: colors.text }]}>Upper Body Strength</Text>
              <TouchableOpacity>
                <Ionicons name="ellipsis-vertical" size={20} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
            
            <View style={styles.workoutDetails}>
              <View style={styles.workoutDetail}>
                <Ionicons name="calendar-outline" size={16} color={colors.textSecondary} />
                <Text style={[styles.workoutDetailText, { color: colors.textSecondary }]}>Today, 5:30 PM</Text>
              </View>
              
              <View style={styles.workoutDetail}>
                <Ionicons name="time-outline" size={16} color={colors.textSecondary} />
                <Text style={[styles.workoutDetailText, { color: colors.textSecondary }]}>45 min</Text>
              </View>
            </View>
            
            <TouchableOpacity 
              style={[styles.startButton, { backgroundColor: colors.primary }]}
              onPress={() => alert('Starting workout...')}
            >
              <Text style={[styles.startButtonText, { color: colors.textInverse }]}>Start Workout</Text>
            </TouchableOpacity>
          </Card>
        </View> */}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingTop: 4,  // Further reduced top padding
    paddingBottom: 32,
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
  notificationBadge: {
    position: 'relative',
  },
  welcomeCard: {
    marginBottom: 16,
    marginTop: 0,  // Ensure no top margin
  },
  welcomeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  welcomeText: {
    fontSize: 20,
    fontWeight: '700',
  },
  dateText: {
    fontSize: 14,
    marginTop: 4,
  },
  profileButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsHeader: {
    marginBottom: 12,
  },
  statsTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  statsSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    marginHorizontal: 4,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    marginTop: 4,
  },
  insightCard: {
    marginBottom: 12,  // Reduced from 16
    padding: 16,
  },
  insightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  insightTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  insightText: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,  // Reduced from 12
  },
  insightActionButton: {
    alignSelf: 'flex-start',
  },
  insightActionText: {
    fontSize: 14,
    fontWeight: '500',
  },
  actionsContainer: {
    marginTop: 8,  // Reduced from 16
    marginBottom: 16,
  },
  actionsScrollContent: {
    paddingRight: 16,
    paddingBottom: 8,
    paddingLeft: 6,
    paddingTop: 4,
  },
  actionButtonCircle: {
    width: 90,
    marginRight: 16,
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  actionIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    overflow: 'hidden',
  },
  actionTextCircle: {
    fontSize: 11,
    fontWeight: '500',
    textAlign: 'center',
    marginTop: 2,
    lineHeight: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,  // Reduced from 16
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionButton: {
    width: '48%',
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
    flexDirection: 'row',  // Changed to row to place text beside icon
    alignItems: 'center',  // Center items vertically
  },
  actionIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,  // Added margin to the right instead of bottom
  },
  actionText: {
    fontSize: 14,
    fontWeight: '500',
    flex: 1,  // Allow text to take remaining space
  },
  upcomingContainer: {
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '500',
  },
  workoutCard: {
    marginBottom: 16,
  },
  workoutHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  workoutBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  workoutTitle: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },
  workoutDetails: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  workoutDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  workoutDetailText: {
    fontSize: 14,
    marginLeft: 6,
  },
  startButton: {
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  startButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
});

export default DashboardScreen;
