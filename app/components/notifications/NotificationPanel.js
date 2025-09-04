import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Modal, 
  TouchableOpacity, 
  FlatList,
  TouchableWithoutFeedback
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { useNavigation } from '@react-navigation/native';

/**
 * Get the appropriate icon for each notification type
 * 
 * @param {string} type - The notification type
 * @returns {string} - Ionicon name
 */
const getNotificationIcon = (type) => {
  switch (type) {
    case 'workout':
      return 'barbell-outline';
    case 'achievement':
      return 'trophy-outline';
    case 'progress':
      return 'trending-up-outline';
    case 'nutrition':
      return 'restaurant-outline';
    case 'social':
      return 'people-outline';
    case 'reminder':
      return 'alarm-outline';
    default:
      return 'notifications-outline';
  }
};

/**
 * Format the notification timestamp into a readable string
 * 
 * @param {Date} timestamp - The notification timestamp
 * @returns {string} - Formatted time string
 */
const formatNotificationTime = (timestamp) => {
  const now = new Date();
  const notificationDate = new Date(timestamp);
  
  // Check if it's today
  if (notificationDate.toDateString() === now.toDateString()) {
    const hours = notificationDate.getHours();
    const minutes = notificationDate.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const formattedHours = hours % 12 || 12;
    const formattedMinutes = minutes < 10 ? `0${minutes}` : minutes;
    return `Today at ${formattedHours}:${formattedMinutes} ${ampm}`;
  }
  
  // Check if it's yesterday
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (notificationDate.toDateString() === yesterday.toDateString()) {
    return 'Yesterday';
  }
  
  // Otherwise, return the date
  return notificationDate.toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric' 
  });
};

/**
 * Group notifications by date section
 * 
 * @param {Array} notifications - List of notifications
 * @returns {Object} - Grouped notifications
 */
const groupNotificationsByDate = (notifications) => {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const lastWeek = new Date(today);
  lastWeek.setDate(lastWeek.getDate() - 7);
  
  const groups = {
    today: [],
    yesterday: [],
    thisWeek: [],
    older: []
  };
  
  notifications.forEach(notification => {
    const notificationDate = new Date(notification.timestamp);
    
    if (notificationDate >= today) {
      groups.today.push(notification);
    } else if (notificationDate >= yesterday) {
      groups.yesterday.push(notification);
    } else if (notificationDate >= lastWeek) {
      groups.thisWeek.push(notification);
    } else {
      groups.older.push(notification);
    }
  });
  
  return groups;
};

/**
 * NotificationPanel component
 * 
 * @param {Object} props
 * @param {boolean} props.visible - Whether the panel is visible
 * @param {Function} props.onClose - Function to close the panel
 * @param {Array} props.notifications - List of notifications
 * @param {Function} props.onClearAll - Function to clear all notifications
 * @param {Function} props.onNotificationPress - Function to handle notification press
 * @param {Function} props.onMarkAsRead - Function to mark notification as read
 */
const NotificationPanel = ({ 
  visible, 
  onClose, 
  notifications = [],
  onClearAll,
  onNotificationPress,
  onMarkAsRead
}) => {
  const { colors } = useTheme();
  const navigation = useNavigation();
  
  // Group notifications by date
  const groupedNotifications = groupNotificationsByDate(notifications);
  
  // Create sections for FlatList
  const sections = [
    { title: 'Today', data: groupedNotifications.today },
    { title: 'Yesterday', data: groupedNotifications.yesterday },
    { title: 'This Week', data: groupedNotifications.thisWeek },
    { title: 'Older', data: groupedNotifications.older }
  ].filter(section => section.data.length > 0);
  
  // Flatten sections for FlatList
  const flattenedData = [];
  sections.forEach(section => {
    if (section.data.length > 0) {
      flattenedData.push({ id: `section-${section.title}`, isSection: true, title: section.title });
      section.data.forEach(item => {
        flattenedData.push({ ...item, isSection: false });
      });
    }
  });
  
  // Handle notification press
  const handleNotificationPress = (notification) => {
    if (!notification.read) {
      onMarkAsRead?.(notification.id);
    }
    onNotificationPress?.(notification);
    onClose();
  };
  
  // Handle swipe to mark as read
  const handleMarkAsRead = (notificationId) => {
    onMarkAsRead?.(notificationId);
  };
  
  // Navigate to notification settings
  const handleNavigateToSettings = () => {
    onClose();
    navigation.navigate('Settings', { screen: 'NotificationSettings' });
  };
  
  // Render a notification item
  const renderItem = ({ item }) => {
    if (item.isSection) {
      return (
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            {item.title}
          </Text>
        </View>
      );
    }
    
    return (
      <TouchableOpacity 
        style={[
          styles.notificationItem, 
          { 
            backgroundColor: item.read ? colors.surface : colors.surfaceVariant,
            borderLeftColor: item.read ? 'transparent' : colors.primary,
            borderLeftWidth: item.read ? 0 : 4
          }
        ]}
        onPress={() => handleNotificationPress(item)}
      >
        <View style={styles.notificationIcon}>
          <Ionicons 
            name={getNotificationIcon(item.type)} 
            size={24} 
            color={colors.primary} 
          />
        </View>
        <View style={styles.notificationContent}>
          <Text style={[
            styles.notificationTitle, 
            { 
              color: colors.text,
              fontWeight: item.read ? '400' : '600'
            }
          ]}>
            {item.title}
          </Text>
          <Text style={[styles.notificationMessage, { color: colors.textSecondary }]}>
            {item.message}
          </Text>
          <Text style={[styles.notificationTime, { color: colors.textTertiary }]}>
            {formatNotificationTime(item.timestamp)}
          </Text>
        </View>
        
        <TouchableOpacity 
          style={styles.moreButton}
          onPress={() => {}}
        >
          <Ionicons name="ellipsis-vertical" size={16} color={colors.textSecondary} />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };
  
  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.modalOverlay}>
          <TouchableWithoutFeedback>
            <View style={[styles.panel, { backgroundColor: colors.surface }]}>
              <View style={[styles.panelHeader, { borderBottomColor: colors.border }]}>
                <Text style={[styles.panelTitle, { color: colors.text }]}>Notifications</Text>
                <TouchableOpacity onPress={onClose}>
                  <Ionicons name="close" size={24} color={colors.text} />
                </TouchableOpacity>
              </View>
              
              <FlatList
                data={flattenedData}
                renderItem={renderItem}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.notificationList}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                  <View style={styles.emptyContainer}>
                    <Ionicons name="notifications-off-outline" size={48} color={colors.textTertiary} />
                    <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                      No notifications yet
                    </Text>
                    <Text style={[styles.emptySubtext, { color: colors.textTertiary }]}>
                      We'll notify you about workouts, achievements, and more
                    </Text>
                  </View>
                }
              />
              
              {notifications.length > 0 && (
                <View style={[styles.panelFooter, { borderTopColor: colors.border }]}>
                  <TouchableOpacity 
                    style={[styles.clearButton, { backgroundColor: colors.surfaceVariant }]}
                    onPress={onClearAll}
                  >
                    <Text style={[styles.clearButtonText, { color: colors.text }]}>Clear All</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={styles.settingsButton}
                    onPress={handleNavigateToSettings}
                  >
                    <Text style={[styles.settingsButtonText, { color: colors.primary }]}>Settings</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  panel: {
    height: '80%',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: 'hidden',
  },
  panelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  panelTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  notificationList: {
    paddingBottom: 16,
  },
  sectionHeader: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  notificationItem: {
    flexDirection: 'row',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.05)',
  },
  notificationIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  notificationContent: {
    flex: 1,
  },
  notificationTitle: {
    fontSize: 16,
    marginBottom: 4,
  },
  notificationMessage: {
    fontSize: 14,
    marginBottom: 4,
  },
  notificationTime: {
    fontSize: 12,
  },
  moreButton: {
    padding: 8,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    paddingTop: 80,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    textAlign: 'center',
    paddingHorizontal: 32,
  },
  panelFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderTopWidth: 1,
  },
  clearButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  clearButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  settingsButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  settingsButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
});

export default NotificationPanel;
