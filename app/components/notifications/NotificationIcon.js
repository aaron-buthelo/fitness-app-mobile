import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useNotifications } from '../../context/NotificationContext';
import { useTheme } from '../../context/ThemeContext';
import NotificationPanel from './NotificationPanel';

/**
 * NotificationIcon component with badge and panel
 * 
 * @param {Object} props
 * @param {Function} props.onPress - Optional custom onPress handler
 */
const NotificationIcon = ({ onPress }) => {
  const { colors, isDarkMode } = useTheme();
  const { 
    notifications, 
    unreadCount, 
    markAsRead, 
    clearAllNotifications 
  } = useNotifications();
  const [panelVisible, setPanelVisible] = useState(false);
  
  // Handle notification icon press
  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      setPanelVisible(true);
    }
  };
  
  // Handle notification panel close
  const handleClosePanel = () => {
    setPanelVisible(false);
  };
  
  // Handle notification press
  const handleNotificationPress = (notification) => {
    // In a real app, you would navigate to the appropriate screen
    console.log('Notification pressed:', notification);
  };
  
  return (
    <>
      <TouchableOpacity onPress={handlePress}>
        <View style={styles.container}>
          <Ionicons name="notifications-outline" size={24} color={colors.primary} />
          {unreadCount > 0 && (
            <View style={[styles.badge, { backgroundColor: colors.accent }]}>
              <Text style={styles.badgeText}>
                {unreadCount > 9 ? '9+' : unreadCount}
              </Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
      
      <NotificationPanel
        visible={panelVisible}
        onClose={handleClosePanel}
        notifications={notifications}
        onClearAll={clearAllNotifications}
        onNotificationPress={handleNotificationPress}
        onMarkAsRead={markAsRead}
      />
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badge: {
    position: 'absolute',
    top: -5,
    right: -5,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
});

export default NotificationIcon;
