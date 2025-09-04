import React, { createContext, useState, useContext, useEffect } from 'react';

// Create the notification context
const NotificationContext = createContext();

// Sample notification data - in a real app, this would come from an API or local storage
const initialNotifications = [
  {
    id: '1',
    type: 'workout',
    title: 'Workout Reminder',
    message: 'Your scheduled Lower Body workout is in 30 minutes.',
    timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(), // 30 minutes ago
    read: false,
    data: {
      workoutId: '123',
      screen: 'WorkoutDetails'
    }
  },
  {
    id: '2',
    type: 'achievement',
    title: 'New Achievement!',
    message: 'Congratulations! You\'ve completed 5 workouts this week.',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours ago
    read: false,
    data: {
      achievementId: '456',
      screen: 'Achievements'
    }
  },
  {
    id: '3',
    type: 'progress',
    title: 'Progress Update',
    message: 'You\'re 80% toward your monthly goal. Keep it up!',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 1 day ago
    read: true,
    data: {
      screen: 'Progress'
    }
  },
  {
    id: '4',
    type: 'nutrition',
    title: 'Nutrition Reminder',
    message: 'Don\'t forget to log your lunch today.',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 25).toISOString(), // 25 hours ago
    read: true,
    data: {
      screen: 'Nutrition'
    }
  },
  {
    id: '5',
    type: 'social',
    title: 'New Comment',
    message: 'Aaron commented on your workout: "Great job!"',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(), // 2 days ago
    read: false,
    data: {
      commentId: '789',
      screen: 'Social'
    }
  },
  {
    id: '6',
    type: 'reminder',
    title: 'Weekly Check-in',
    message: 'Time to update your measurements and track your progress!',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(), // 5 days ago
    read: true,
    data: {
      screen: 'Measurements'
    }
  }
];

/**
 * NotificationProvider component
 * 
 * @param {Object} props
 * @param {React.ReactNode} props.children - Child components
 */
export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState(initialNotifications);
  const [unreadCount, setUnreadCount] = useState(0);
  
  // Calculate unread count whenever notifications change
  useEffect(() => {
    const count = notifications.filter(notification => !notification.read).length;
    setUnreadCount(count);
  }, [notifications]);
  
  /**
   * Add a new notification
   * 
   * @param {Object} notification - The notification to add
   */
  const addNotification = (notification) => {
    const newNotification = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      read: false,
      ...notification
    };
    
    setNotifications(prevNotifications => [newNotification, ...prevNotifications]);
  };
  
  /**
   * Mark a notification as read
   * 
   * @param {string} notificationId - The ID of the notification to mark as read
   */
  const markAsRead = (notificationId) => {
    setNotifications(prevNotifications => 
      prevNotifications.map(notification => 
        notification.id === notificationId 
          ? { ...notification, read: true } 
          : notification
      )
    );
  };
  
  /**
   * Mark all notifications as read
   */
  const markAllAsRead = () => {
    setNotifications(prevNotifications => 
      prevNotifications.map(notification => ({ ...notification, read: true }))
    );
  };
  
  /**
   * Remove a notification
   * 
   * @param {string} notificationId - The ID of the notification to remove
   */
  const removeNotification = (notificationId) => {
    setNotifications(prevNotifications => 
      prevNotifications.filter(notification => notification.id !== notificationId)
    );
  };
  
  /**
   * Clear all notifications
   */
  const clearAllNotifications = () => {
    setNotifications([]);
  };
  
  // Context value
  const value = {
    notifications,
    unreadCount,
    addNotification,
    markAsRead,
    markAllAsRead,
    removeNotification,
    clearAllNotifications
  };
  
  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

/**
 * Custom hook to use the notification context
 * 
 * @returns {Object} - Notification context value
 */
export const useNotifications = () => {
  const context = useContext(NotificationContext);
  
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  
  return context;
};

export default NotificationContext;
