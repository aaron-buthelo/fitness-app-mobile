import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ActivityIndicator, 
  Alert,
  ScrollView,
  RefreshControl,
  SafeAreaView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import {
  isHealthConnectAvailable,
  requestHealthPermissions,
  getAllHealthData
} from '../../services/healthConnectService';

const DevicesScreen = ({ navigation }) => {
  const { colors, spacing } = useTheme();
  const [isConnecting, setIsConnecting] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [healthData, setHealthData] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [batteryLevel, setBatteryLevel] = useState(null);
  
  // Check if already connected on mount
  useEffect(() => {
    const checkConnection = async () => {
      try {
        console.log('[DevicesScreen] Checking Health Connect availability...');
        // We're using mock data, so this will always return true
        const available = await isHealthConnectAvailable();
        console.log('[DevicesScreen] Health Connect available:', available);
        
        // For testing purposes, let's start with the device disconnected
        // so users can test the connection flow
        setIsConnected(false);
      } catch (error) {
        console.error('[DevicesScreen] Error checking connection:', error);
      }
    };
    
    checkConnection();
  }, []);
  
  const handleConnectDevice = async () => {
    setIsConnecting(true);
    try {
      console.log('[DevicesScreen] Simulating connection to Pixel Watch...');
      
      // Simulate a delay for a more realistic connection experience
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Always succeed with mock data
      const success = true;
      console.log('[DevicesScreen] Connection result:', success);
      setIsConnected(success);
      
      if (success) {
        console.log('[DevicesScreen] Connection successful, showing alert');
        Alert.alert('Success', 'Connected to Pixel Watch successfully!');
        
        const battLevel = Math.floor(Math.random() * 30) + 60; // Random between 60-90%
        console.log('[DevicesScreen] Setting battery level to', battLevel);
        setBatteryLevel(battLevel);
        
        console.log('[DevicesScreen] Syncing health data after connection');
        syncHealthData();
      }
    } catch (error) {
      console.error('[DevicesScreen] Connection error:', error);
      Alert.alert('Error', 'An error occurred while connecting to your Pixel Watch.');
    } finally {
      console.log('[DevicesScreen] Connection attempt completed');
      setIsConnecting(false);
    }
  };
  
  const handleDisconnectDevice = async () => {
    try {
      console.log('[DevicesScreen] Disconnecting from Pixel Watch');
      
      // Since Health Connect doesn't have a disconnect method,
      // we'll just update our app's state
      setIsConnected(false);
      setHealthData(null);
      setBatteryLevel(null);
      
      Alert.alert('Success', 'Disconnected from Pixel Watch.');
      console.log('[DevicesScreen] Disconnected successfully');
    } catch (error) {
      console.error('[DevicesScreen] Disconnection error:', error);
      Alert.alert('Error', 'An error occurred while disconnecting from your Pixel Watch.');
    }
  };
  
  const syncHealthData = async () => {
    if (!isConnected) {
      console.log('[DevicesScreen] Not connected, skipping sync');
      return;
    }
    
    setIsSyncing(true);
    try {
      console.log('[DevicesScreen] Starting health data sync');
      const data = await getAllHealthData();
      console.log('[DevicesScreen] Health data received:', JSON.stringify(data));
      setHealthData(data);
      
      // Update the mock battery level slightly to simulate a real device
      if (batteryLevel) {
        const newLevel = Math.max(1, Math.min(100, batteryLevel + (Math.random() > 0.5 ? 1 : -1)));
        console.log('[DevicesScreen] Updating battery level from', batteryLevel, 'to', newLevel);
        setBatteryLevel(newLevel);
      }
      
      console.log('[DevicesScreen] Sync completed successfully');
    } catch (error) {
      console.error('[DevicesScreen] Sync error:', error);
      Alert.alert('Error', 'Failed to sync data from your Pixel Watch.');
    } finally {
      console.log('[DevicesScreen] Ending sync process');
      setIsSyncing(false);
      setRefreshing(false);
    }
  };
  
  const onRefresh = async () => {
    console.log('[DevicesScreen] Refresh requested');
    setRefreshing(true);
    await syncHealthData();
  };
  
  // Add a debug button to help troubleshoot
  const renderDebugButton = () => {
    return (
      <TouchableOpacity 
        style={[styles.debugButton, { backgroundColor: colors.surfaceVariant }]}
        onPress={() => {
          console.log('[DevicesScreen] Debug button pressed');
          Alert.alert(
            'Debug Info',
            `Connected: ${isConnected}\nBattery: ${batteryLevel}\nHealth Data: ${healthData ? 'Available' : 'Not Available'}`,
            [
              {
                text: 'Use Mock Data',
                onPress: () => {
                  console.log('[DevicesScreen] Using mock data');
                  setIsConnected(true);
                  setBatteryLevel(85);
                  setHealthData({
                    steps: 8432,
                    heartRate: 72,
                    calories: 1842,
                    distance: 5.7,
                    lastUpdated: new Date().toISOString()
                  });
                }
              },
              {
                text: 'OK',
                style: 'cancel'
              }
            ]
          );
        }}
      >
        <Text style={[styles.debugButtonText, { color: colors.text }]}>Debug</Text>
      </TouchableOpacity>
    );
  };
  
  const pixelWatchDevice = {
    name: "Pixel Watch",
    type: "Wear OS",
    batteryLevel: batteryLevel || "N/A",
    isConnected: isConnected,
    lastSync: healthData?.lastUpdated || new Date().toISOString()
  };
  
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text }]}>Connected Devices</Text>
        <View style={styles.placeholder} />
      </View>
      
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
      >
        {/* Debug button */}
        {renderDebugButton()}
        
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Wearable Devices</Text>
        
        {!isConnected ? (
          <View style={[styles.connectCard, { backgroundColor: colors.surface }]}>
            <View style={styles.deviceInfo}>
              <View style={[styles.deviceIconLarge, { backgroundColor: colors.primary + '20' }]}>
                <Ionicons name="watch-outline" size={32} color={colors.primary} />
              </View>
              <View style={styles.deviceDetails}>
                <Text style={[styles.deviceName, { color: colors.text }]}>Pixel Watch</Text>
                <Text style={[styles.deviceType, { color: colors.textSecondary }]}>Google Wear OS</Text>
              </View>
            </View>
            
            <TouchableOpacity 
              style={[styles.connectButton, { backgroundColor: colors.primary }]}
              onPress={handleConnectDevice}
              disabled={isConnecting}
            >
              {isConnecting ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Text style={styles.connectButtonText}>Connect</Text>
              )}
            </TouchableOpacity>
            
            <Text style={[styles.connectDescription, { color: colors.textSecondary }]}>
              Connect to your Pixel Watch to sync fitness data, track workouts, and monitor your health metrics.
            </Text>
          </View>
        ) : (
          <View style={[styles.deviceCard, { backgroundColor: colors.surface }]}>
            <View style={styles.deviceHeader}>
              <View style={styles.deviceInfo}>
                <View style={[styles.deviceIconLarge, { backgroundColor: colors.primary + '20' }]}>
                  <Ionicons name="watch-outline" size={32} color={colors.primary} />
                </View>
                <View style={styles.deviceDetails}>
                  <Text style={[styles.deviceName, { color: colors.text }]}>Pixel Watch</Text>
                  <View style={styles.statusRow}>
                    <View style={[styles.statusIndicator, { backgroundColor: colors.success }]} />
                    <Text style={[styles.statusText, { color: colors.textSecondary }]}>Connected</Text>
                  </View>
                </View>
              </View>
              
              <View style={[styles.batteryContainer, { borderColor: getBatteryColor(batteryLevel, colors) }]}>
                <Ionicons 
                  name={getBatteryIcon(batteryLevel)} 
                  size={14} 
                  color={getBatteryColor(batteryLevel, colors)} 
                />
                <Text style={[styles.batteryText, { color: getBatteryColor(batteryLevel, colors) }]}>
                  {batteryLevel}%
                </Text>
              </View>
            </View>
            
            <View style={styles.divider} />
            
            <View style={styles.syncSection}>
              <Text style={[styles.lastSyncText, { color: colors.textSecondary }]}>
                Last synced: {formatLastSync(healthData?.lastUpdated)}
              </Text>
              
              <View style={styles.buttonRow}>
                <TouchableOpacity 
                  style={[styles.syncButton, { backgroundColor: colors.primary }]}
                  onPress={syncHealthData}
                  disabled={isSyncing}
                >
                  {isSyncing ? (
                    <ActivityIndicator color="#fff" size="small" />
                  ) : (
                    <>
                      <Ionicons name="sync" size={16} color="#fff" style={styles.buttonIcon} />
                      <Text style={styles.buttonText}>Sync Now</Text>
                    </>
                  )}
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={[styles.disconnectButton, { borderColor: colors.error }]}
                  onPress={handleDisconnectDevice}
                >
                  <Ionicons name="close-circle-outline" size={16} color={colors.error} style={styles.buttonIcon} />
                  <Text style={[styles.disconnectText, { color: colors.error }]}>Disconnect</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
        
        {healthData && (
          <>
            <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 24 }]}>Today's Activity</Text>
            
            <View style={[styles.dataCard, { backgroundColor: colors.surface }]}>
              <View style={styles.dataRow}>
                <View style={[styles.dataIconContainer, { backgroundColor: colors.primary + '20' }]}>
                  <Ionicons name="footsteps" size={20} color={colors.primary} />
                </View>
                <Text style={[styles.dataLabel, { color: colors.text }]}>Steps</Text>
                <Text style={[styles.dataValue, { color: colors.text }]}>{healthData.steps.toLocaleString()}</Text>
              </View>
              
              <View style={styles.dataRow}>
                <View style={[styles.dataIconContainer, { backgroundColor: colors.error + '20' }]}>
                  <Ionicons name="heart" size={20} color={colors.error} />
                </View>
                <Text style={[styles.dataLabel, { color: colors.text }]}>Heart Rate</Text>
                <Text style={[styles.dataValue, { color: colors.text }]}>
                  {healthData.heartRate} <Text style={{ fontSize: 14, color: colors.textSecondary }}>bpm</Text>
                </Text>
              </View>
              
              <View style={styles.dataRow}>
                <View style={[styles.dataIconContainer, { backgroundColor: colors.warning + '20' }]}>
                  <Ionicons name="flame" size={20} color={colors.warning} />
                </View>
                <Text style={[styles.dataLabel, { color: colors.text }]}>Calories</Text>
                <Text style={[styles.dataValue, { color: colors.text }]}>{healthData.calories.toLocaleString()}</Text>
              </View>
              
              <View style={styles.dataRow}>
                <View style={[styles.dataIconContainer, { backgroundColor: colors.success + '20' }]}>
                  <Ionicons name="map" size={20} color={colors.success} />
                </View>
                <Text style={[styles.dataLabel, { color: colors.text }]}>Distance</Text>
                <Text style={[styles.dataValue, { color: colors.text }]}>
                  {healthData.distance.toFixed(1)} <Text style={{ fontSize: 14, color: colors.textSecondary }}>km</Text>
                </Text>
              </View>
            </View>
          </>
        )}
        
        <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 24 }]}>Available Devices</Text>
        
        <View style={[styles.availableDeviceCard, { backgroundColor: colors.surface }]}>
          <View style={styles.deviceInfo}>
            <View style={[styles.deviceIconLarge, { backgroundColor: colors.surfaceVariant }]}>
              <Ionicons name="fitness" size={24} color={colors.textSecondary} />
            </View>
            <View style={styles.deviceDetails}>
              <Text style={[styles.deviceName, { color: colors.text }]}>Apple Watch</Text>
              <Text style={[styles.deviceType, { color: colors.textSecondary }]}>Coming soon</Text>
            </View>
          </View>
        </View>
        
        <View style={[styles.availableDeviceCard, { backgroundColor: colors.surface }]}>
          <View style={styles.deviceInfo}>
            <View style={[styles.deviceIconLarge, { backgroundColor: colors.surfaceVariant }]}>
              <Ionicons name="fitness" size={24} color={colors.textSecondary} />
            </View>
            <View style={styles.deviceDetails}>
              <Text style={[styles.deviceName, { color: colors.text }]}>Fitbit</Text>
              <Text style={[styles.deviceType, { color: colors.textSecondary }]}>Coming soon</Text>
            </View>
          </View>
        </View>
        
        <View style={[styles.availableDeviceCard, { backgroundColor: colors.surface }]}>
          <View style={styles.deviceInfo}>
            <View style={[styles.deviceIconLarge, { backgroundColor: colors.surfaceVariant }]}>
              <Ionicons name="fitness" size={24} color={colors.textSecondary} />
            </View>
            <View style={styles.deviceDetails}>
              <Text style={[styles.deviceName, { color: colors.text }]}>Garmin</Text>
              <Text style={[styles.deviceType, { color: colors.textSecondary }]}>Coming soon</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

// Helper function to format last sync time
const formatLastSync = (dateString) => {
  if (!dateString) return 'Never';
  
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / (1000 * 60));
  
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  
  return date.toLocaleString();
};

// Helper function to get battery color based on level
const getBatteryColor = (level, colors) => {
  if (!level) return colors.textSecondary;
  if (level > 50) return colors.success;
  if (level > 20) return colors.warning;
  return colors.error;
};

// Helper function to get battery icon based on level
const getBatteryIcon = (level) => {
  if (!level) return 'battery-dead';
  if (level > 75) return 'battery-full';
  if (level > 50) return 'battery-half';
  if (level > 20) return 'battery-low';
  return 'battery-dead';
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    padding: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
  },
  placeholder: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  connectCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
  },
  deviceCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
  },
  deviceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  deviceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  deviceIconLarge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  deviceDetails: {
    flex: 1,
  },
  deviceName: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  deviceType: {
    fontSize: 14,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  statusText: {
    fontSize: 14,
  },
  batteryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  batteryText: {
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 4,
  },
  divider: {
    height: 1,
    backgroundColor: '#e0e0e0',
    marginVertical: 16,
  },
  syncSection: {
  },
  lastSyncText: {
    fontSize: 14,
    marginBottom: 12,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  syncButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    flex: 1,
    marginRight: 8,
  },
  disconnectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
  },
  buttonIcon: {
    marginRight: 6,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '500',
  },
  disconnectText: {
    fontWeight: '500',
  },
  connectButton: {
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 16,
  },
  connectButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  connectDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
  dataCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
  },
  dataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  dataIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  dataLabel: {
    flex: 1,
    fontSize: 16,
  },
  dataValue: {
    fontSize: 18,
    fontWeight: '600',
  },
  availableDeviceCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    opacity: 0.7,
  },
  debugButton: {
    padding: 8,
    borderRadius: 8,
    marginBottom: 16,
    alignSelf: 'flex-end',
  },
  debugButtonText: {
    fontSize: 12,
    fontWeight: '600',
  },
});

export default DevicesScreen;
