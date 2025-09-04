import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Card from '../common/Card';

const DeviceStatusCard = ({ devices, onPress, colors, onSync, isSyncing }) => {
  const connectedCount = devices?.filter(d => d.connected)?.length || 0;
  
  return (
    <Card style={styles.card}>
      <TouchableOpacity style={styles.container} onPress={onPress}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>Connected Devices</Text>
          <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
        </View>
        
        {connectedCount > 0 ? (
          <>
            <View style={styles.devicesContainer}>
              {devices
                .filter(device => device.connected)
                .map(device => (
                  <View key={device.id} style={styles.deviceItem}>
                    <View style={[styles.deviceIcon, { backgroundColor: colors.primary + '20' }]}>
                      <Ionicons name={device.icon} size={18} color={colors.primary} />
                    </View>
                    <View style={styles.deviceInfo}>
                      <Text style={[styles.deviceName, { color: colors.text }]}>{device.name}</Text>
                      <Text style={[styles.syncStatus, { color: colors.textSecondary }]}>
                        Last sync: {formatLastSync(device.lastSync)}
                      </Text>
                    </View>
                    <View style={[styles.batteryIndicator, { borderColor: getBatteryColor(device.batteryLevel, colors) }]}>
                      <Text style={[styles.batteryText, { color: getBatteryColor(device.batteryLevel, colors) }]}>
                        {device.batteryLevel}%
                      </Text>
                    </View>
                  </View>
                ))}
            </View>
            
            <TouchableOpacity 
              style={[styles.syncAllButton, { backgroundColor: colors.primary + '10' }]}
              onPress={onSync}
              disabled={isSyncing}
            >
              {isSyncing ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                <>
                  <Ionicons name="sync" size={16} color={colors.primary} />
                  <Text style={[styles.syncAllText, { color: colors.primary }]}>Sync All Devices</Text>
                </>
              )}
            </TouchableOpacity>
          </>
        ) : (
          <View style={styles.emptyContainer}>
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              No devices connected
            </Text>
            <Text style={[styles.connectText, { color: colors.primary }]}>
              Connect a device
            </Text>
          </View>
        )}
      </TouchableOpacity>
    </Card>
  );
};

// Helper function to format last sync time
const formatLastSync = (date) => {
  if (!date) return 'Never';
  
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / (1000 * 60));
  
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  
  return 'Over 24h ago';
};

// Helper function to get battery color based on level
const getBatteryColor = (level, colors) => {
  if (level > 50) return colors.success;
  if (level > 20) return colors.warning;
  return colors.error;
};

const styles = StyleSheet.create({
  card: {
    marginBottom: 16,
  },
  container: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
  },
  devicesContainer: {
    marginBottom: 16,
  },
  deviceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  deviceIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  deviceInfo: {
    flex: 1,
  },
  deviceName: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 2,
  },
  syncStatus: {
    fontSize: 12,
  },
  batteryIndicator: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  batteryText: {
    fontSize: 12,
    fontWeight: '500',
  },
  syncAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
  },
  syncAllText: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  emptyText: {
    fontSize: 14,
    marginBottom: 8,
  },
  connectText: {
    fontSize: 14,
    fontWeight: '500',
  },
});

export default DeviceStatusCard;
