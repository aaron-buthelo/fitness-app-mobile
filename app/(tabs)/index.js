import React from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import QuickActions from '../components/dashboard/QuickActions';

export default function Dashboard() {
  const { colors, spacing } = useTheme();
  const { logout } = useAuth();
  
  const handleLogout = async () => {
    await logout();
  };
  
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView>
        <View style={[styles.header, { paddingHorizontal: spacing[4], paddingTop: spacing[6] }]}>
          <Text style={[styles.greeting, { color: colors.text, fontSize: 24, fontWeight: '700' }]}>
            Welcome to AiCentra Fitness!
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary, fontSize: 16 }]}>
            Let's crush your fitness goals today
          </Text>
        </View>
        
        {/* Quick Actions */}
        <QuickActions />
        
        {/* Rest of dashboard content */}
        <View style={[styles.section, { padding: spacing[4] }]}>
          <Text style={[styles.sectionTitle, { 
            color: colors.text,
            fontSize: 18,
            fontWeight: '600',
            marginBottom: spacing[3]
          }]}>
            Today's Activity
          </Text>
          
          <View style={[styles.activityCard, { 
            backgroundColor: colors.surface,
            borderRadius: spacing[3],
            padding: spacing[4]
          }]}>
            <Text style={{ color: colors.text }}>
              Your upcoming workouts and activities will appear here.
            </Text>
          </View>
        </View>
        
        {/* Logout button */}
        <View style={{ padding: spacing[4], alignItems: 'center' }}>
          <TouchableOpacity
            style={[styles.logoutButton, { 
              backgroundColor: colors.surfaceVariant,
              borderRadius: 8,
              paddingVertical: 12,
              paddingHorizontal: 24,
            }]}
            onPress={handleLogout}
          >
            <Text style={[styles.logoutButtonText, { color: colors.text }]}>Log Out</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
  },
  greeting: {
  },
  subtitle: {
  },
  section: {
  },
  sectionTitle: {
  },
  activityCard: {
  },
  logoutButton: {
  },
  logoutButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
