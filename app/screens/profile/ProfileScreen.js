import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import AppHeader from '../../components/common/AppHeader';
import Card from '../../components/common/Card';
import { useTheme } from '../../context/ThemeContext';
import userService from '../../services/userService';

const ProfileScreen = ({ navigation }) => {
  const { colors, isDarkMode, toggleTheme } = useTheme();
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Load user profile data
  useEffect(() => {
    loadUserProfile();
  }, []);
  
  // Reload profile when screen is focused
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadUserProfile();
    });
    
    return unsubscribe;
  }, [navigation]);
  
  // Load user profile from API
  const loadUserProfile = async () => {
    console.log('[ProfileScreen] Starting loadUserProfile function');
    
    try {
      setLoading(true);
      console.log('[ProfileScreen] Set loading state to true');
      
      try {
        console.log('[ProfileScreen] Attempting to fetch user profile from API');
        const profile = await userService.getUserProfile();
        
        if (!profile) {
          console.error('[ProfileScreen] Profile data is null or undefined');
          Alert.alert('Error', 'Failed to load profile data from server');
          setLoading(false);
          return;
        }
        
        console.log('[ProfileScreen] Profile data received:', Object.keys(profile));
        
        // Transform API response to match the expected structure in the UI
        console.log('[ProfileScreen] Transforming profile data for UI');
        const transformedProfile = {
          name: profile.name || '',
          email: profile.email || '',
          profileImage: profile.profilePicture || '',
          joinDate: new Date(profile.createdAt || Date.now()).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          }),
          bodyMetrics: {
            height: profile.physicalProfile?.height || 0,
            weight: profile.physicalProfile?.currentWeight || 0,
            bmi: profile.physicalProfile?.bmi || 0,
            bodyFat: profile.physicalProfile?.bodyFat || 0
          },
          goals: {
            primary: profile.goals?.primary || '',
            secondary: profile.goals?.secondary || ''
          },
          preferences: {
            units: profile.preferences?.units || 'metric',
            notifications: profile.preferences?.notifications?.workout || false,
            darkMode: isDarkMode,
            privacyMode: profile.preferences?.privacyMode || false
          },
          stats: {
            workouts: profile.stats?.totalWorkouts || 0,
            calories: profile.stats?.totalCalories || 0,
            hours: profile.stats?.totalHours || 0
          }
        };
        
        console.log('[ProfileScreen] Setting transformed profile to state');
        setUserProfile(transformedProfile);
        console.log('[ProfileScreen] Profile data set successfully');
      } catch (error) {
        console.error('[ProfileScreen] Error loading user profile from API:', error);
        console.error('[ProfileScreen] Error name:', error.name);
        console.error('[ProfileScreen] Error message:', error.message);
        console.error('[ProfileScreen] Error stack:', error.stack);
        
        Alert.alert(
          'Connection Error', 
          'Could not connect to the server. Please check your connection and try again.',
          [{ text: 'OK' }]
        );
      }
    } finally {
      console.log('[ProfileScreen] Setting loading state to false');
      setLoading(false);
    }
  };
  
  // Update userProfile.preferences.darkMode when isDarkMode changes
  useEffect(() => {
    if (userProfile) {
      setUserProfile(prevProfile => ({
        ...prevProfile,
        preferences: {
          ...prevProfile.preferences,
          darkMode: isDarkMode
        }
      }));
      
      // Save the dark mode preference
      userService.updatePreferences({ darkMode: isDarkMode });
    }
  }, [isDarkMode]);
  
  const toggleSwitch = async (preference) => {
    if (preference === 'darkMode') {
      toggleTheme();
    } else {
      const updatedPreferences = {
        ...userProfile.preferences,
        [preference]: !userProfile.preferences[preference]
      };
      
      setUserProfile({
        ...userProfile,
        preferences: updatedPreferences
      });
      
      // Save the updated preference
      await userService.updatePreferences({ 
        [preference]: !userProfile.preferences[preference] 
      });
    }
  };
  
  const handleUnitChange = async (unit) => {
    const updatedPreferences = {
      ...userProfile.preferences,
      units: unit
    };
    
    setUserProfile({
      ...userProfile,
      preferences: updatedPreferences
    });
    
    // Save the updated preference
    await userService.updatePreferences({ units: unit });
  };
  
  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel'
        },
        {
          text: 'Logout',
          onPress: async () => {
            try {
              // Clear login state
              await AsyncStorage.setItem('isLoggedIn', 'false');
              console.log('[ProfileScreen] Logged out');
              
              // Update global auth state if available
              if (global.setIsAuthenticated) {
                global.setIsAuthenticated(false);
              }
              
              // Let the AppNavigator handle navigation based on auth state
              // instead of trying to navigate directly to "Auth"
            } catch (error) {
              console.error('[ProfileScreen] Error during logout:', error);
              Alert.alert('Error', 'Failed to logout. Please try again.');
            }
          },
          style: 'destructive'
        }
      ]
    );
  };
  
  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.text }]}>Loading profile...</Text>
      </View>
    );
  }
  
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <AppHeader 
        title="Profile"
        showLogo={true} 
        rightIcon={
          <TouchableOpacity onPress={() => navigation.navigate('EditProfile')}>
            <Ionicons name="create-outline" size={24} color={colors.text} />
          </TouchableOpacity>
        }
      />
      
      <ScrollView 
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Card */}
        <Card style={styles.profileCard}>
          <View style={styles.profileHeader}>
            <Image 
              source={{ uri: userProfile.profileImage }} 
              style={styles.profileImage}
            />
            <View style={styles.profileInfo}>
              <Text style={[styles.profileName, { color: colors.text }]}>{userProfile.name}</Text>
              <Text style={[styles.profileEmail, { color: colors.textSecondary }]}>{userProfile.email}</Text>
              <Text style={[styles.profileJoinDate, { color: colors.textLight }]}>Member since {userProfile.joinDate}</Text>
            </View>
          </View>
          
          <View style={[styles.statsContainer, { borderTopColor: colors.border }]}>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: colors.primary }]}>{userProfile.stats.workouts}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Workouts</Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: colors.primary }]}>{userProfile.stats.calories}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Calories</Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: colors.primary }]}>{userProfile.stats.hours}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Hours</Text>
            </View>
          </View>
        </Card>
        
        {/* Goals Card */}
        <Card style={styles.goalsCard}>
          <View style={styles.cardHeader}>
            <View style={styles.cardTitleContainer}>
              <Ionicons name="flag-outline" size={22} color={colors.primary} style={styles.cardIcon} />
              <Text style={[styles.cardTitle, { color: colors.text }]}>Fitness Goals</Text>
            </View>
          </View>
          
          <View style={styles.goalItem}>
            <Text style={[styles.goalLabel, { color: colors.text }]}>Primary Goal</Text>
            <View style={[styles.goalBadge, { backgroundColor: colors.primary }]}>
              <Text style={styles.goalText}>{userProfile.goals.primary}</Text>
            </View>
          </View>
          
          <View style={styles.goalItem}>
            <Text style={[styles.goalLabel, { color: colors.text }]}>Secondary Goal</Text>
            <View style={[styles.goalBadge, { backgroundColor: colors.chart.teal }]}>
              <Text style={styles.goalText}>{userProfile.goals.secondary}</Text>
            </View>
          </View>
        </Card>
        
        {/* Body Metrics Card */}
        <Card style={styles.metricsCard}>
          <View style={styles.cardHeader}>
            <View style={styles.cardTitleContainer}>
              <Ionicons name="body-outline" size={22} color={colors.primary} style={styles.cardIcon} />
              <Text style={[styles.cardTitle, { color: colors.text }]}>Body Metrics</Text>
            </View>
          </View>
          
          <View style={styles.metricsGrid}>
            <View style={styles.metricItem}>
              <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Height</Text>
              <Text style={[styles.metricValue, { color: colors.text }]}>{userProfile.bodyMetrics.height} cm</Text>
            </View>
            
            <View style={styles.metricItem}>
              <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Weight</Text>
              <Text style={[styles.metricValue, { color: colors.text }]}>{userProfile.bodyMetrics.weight} kg</Text>
            </View>
            
            <View style={styles.metricItem}>
              <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>BMI</Text>
              <Text style={[styles.metricValue, { color: colors.text }]}>{userProfile.bodyMetrics.bmi}</Text>
            </View>
            
            <View style={styles.metricItem}>
              <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Body Fat</Text>
              <Text style={[styles.metricValue, { color: colors.text }]}>{userProfile.bodyMetrics.bodyFat}%</Text>
            </View>
          </View>
        </Card>
        
        {/* Preferences Card */}
        <Card style={styles.preferencesCard}>
          <View style={styles.cardHeader}>
            <View style={styles.cardTitleContainer}>
              <Ionicons name="options-outline" size={22} color={colors.primary} style={styles.cardIcon} />
              <Text style={[styles.cardTitle, { color: colors.text }]}>Preferences</Text>
            </View>
          </View>
          
          <View style={styles.preferenceItem}>
            <View style={styles.preferenceInfo}>
              <Ionicons name="notifications-outline" size={22} color={colors.text} style={styles.preferenceIcon} />
              <Text style={[styles.preferenceText, { color: colors.text }]}>Notifications</Text>
            </View>
            <Switch
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={colors.surface}
              ios_backgroundColor={colors.border}
              onValueChange={() => toggleSwitch('notifications')}
              value={userProfile.preferences.notifications}
            />
          </View>
          
          <View style={styles.preferenceItem}>
            <View style={styles.preferenceInfo}>
              <Ionicons name="moon-outline" size={22} color={colors.text} style={styles.preferenceIcon} />
              <Text style={[styles.preferenceText, { color: colors.text }]}>Dark Mode</Text>
            </View>
            <Switch
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={colors.surface}
              ios_backgroundColor={colors.border}
              onValueChange={() => toggleSwitch('darkMode')}
              value={userProfile.preferences.darkMode}
            />
          </View>
          
          <View style={styles.preferenceItem}>
            <View style={styles.preferenceInfo}>
              <Ionicons name="lock-closed-outline" size={22} color={colors.text} style={styles.preferenceIcon} />
              <Text style={[styles.preferenceText, { color: colors.text }]}>Privacy Mode</Text>
            </View>
            <Switch
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={colors.surface}
              ios_backgroundColor={colors.border}
              onValueChange={() => toggleSwitch('privacyMode')}
              value={userProfile.preferences.privacyMode}
            />
          </View>
          
          <View style={styles.preferenceItem}>
            <View style={styles.preferenceInfo}>
              <Ionicons name="speedometer-outline" size={22} color={colors.text} style={styles.preferenceIcon} />
              <Text style={[styles.preferenceText, { color: colors.text }]}>Units</Text>
            </View>
            <View style={styles.unitSelector}>
              <TouchableOpacity 
                style={[
                  styles.unitOption, 
                  userProfile.preferences.units === 'metric' && [styles.unitOptionSelected, { backgroundColor: colors.primary }]
                ]}
                onPress={() => handleUnitChange('metric')}
              >
                <Text 
                  style={[
                    styles.unitText,
                    { color: userProfile.preferences.units === 'metric' ? colors.textInverse : colors.text }
                  ]}
                >
                  Metric
                </Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[
                  styles.unitOption, 
                  userProfile.preferences.units === 'imperial' && [styles.unitOptionSelected, { backgroundColor: colors.primary }]
                ]}
                onPress={() => handleUnitChange('imperial')}
              >
                <Text 
                  style={[
                    styles.unitText,
                    { color: userProfile.preferences.units === 'imperial' ? colors.textInverse : colors.text }
                  ]}
                >
                  Imperial
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Card>
        
        {/* Support & Help */}
        <Card style={styles.supportCard}>
          <View style={styles.cardHeader}>
            <View style={styles.cardTitleContainer}>
              <Ionicons name="help-circle-outline" size={22} color={colors.primary} style={styles.cardIcon} />
              <Text style={[styles.cardTitle, { color: colors.text }]}>Support & Help</Text>
            </View>
          </View>
          
          <TouchableOpacity style={styles.supportItem}>
            <View style={styles.supportInfo}>
              <Ionicons name="document-text-outline" size={22} color={colors.text} style={styles.supportIcon} />
              <Text style={[styles.supportText, { color: colors.text }]}>Help Center</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.supportItem}>
            <View style={styles.supportInfo}>
              <Ionicons name="mail-outline" size={22} color={colors.text} style={styles.supportIcon} />
              <Text style={[styles.supportText, { color: colors.text }]}>Contact Support</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.supportItem}>
            <View style={styles.supportInfo}>
              <Ionicons name="shield-checkmark-outline" size={22} color={colors.text} style={styles.supportIcon} />
              <Text style={[styles.supportText, { color: colors.text }]}>Privacy Policy</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.supportItem}>
            <View style={styles.supportInfo}>
              <Ionicons name="document-outline" size={22} color={colors.text} style={styles.supportIcon} />
              <Text style={[styles.supportText, { color: colors.text }]}>Terms of Service</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        </Card>
        
        {/* Logout Button */}
        <TouchableOpacity 
          style={[styles.logoutButton, { 
            backgroundColor: isDarkMode ? colors.accent : colors.surface, 
            borderColor: isDarkMode ? 'transparent' : colors.danger 
          }]}
          onPress={handleLogout}
        >
          <Ionicons 
            name="log-out-outline" 
            size={20} 
            color={isDarkMode ? colors.textInverse : colors.danger} 
          />
          <Text style={[styles.logoutText, { 
            color: isDarkMode ? colors.textInverse : colors.danger 
          }]}>Logout</Text>
        </TouchableOpacity>
        
        <Text style={[styles.versionText, { color: colors.textLight }]}>AiCentra Fitness v1.0.0</Text>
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
  profileCard: {
    marginBottom: 16,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  profileImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginRight: 16,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 14,
    marginBottom: 4,
  },
  profileJoinDate: {
    fontSize: 12,
  },
  statsContainer: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingTop: 16,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
  },
  statDivider: {
    width: 1,
    height: 40,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardIcon: {
    marginRight: 8,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  editText: {
    fontSize: 14,
    fontWeight: '500',
  },
  goalsCard: {
    marginBottom: 16,
  },
  goalItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  goalLabel: {
    fontSize: 16,
  },
  goalBadge: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
  },
  goalText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  metricsCard: {
    marginBottom: 16,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -8,
  },
  metricItem: {
    width: '50%',
    paddingHorizontal: 8,
    marginBottom: 16,
  },
  metricLabel: {
    fontSize: 14,
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 18,
    fontWeight: '600',
  },
  preferencesCard: {
    marginBottom: 16,
  },
  preferenceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  preferenceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  preferenceIcon: {
    marginRight: 12,
  },
  preferenceText: {
    fontSize: 16,
  },
  unitSelector: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#E1E5EB',
    borderRadius: 8,
    overflow: 'hidden',
  },
  unitOption: {
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  unitOptionSelected: {
    backgroundColor: '#3D5AFE',
  },
  unitText: {
    fontSize: 14,
  },
  supportCard: {
    marginBottom: 16,
  },
  supportItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  supportInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  supportIcon: {
    marginRight: 12,
  },
  supportText: {
    fontSize: 16,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  versionText: {
    textAlign: 'center',
    fontSize: 12,
  },
});

export default ProfileScreen;
