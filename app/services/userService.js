/**
 * User Service
 * 
 * Provides methods for managing user profile data, including fetching, saving,
 * and updating user information via API.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// API base URL - updated to use localhost for both platforms when using Expo
// This works with port forwarding for Android and directly for iOS
const API_BASE_URL = 'https://fitness-app-backend-lively-fire-1159.fly.dev/api';

// Fallback to the old configuration if needed
// const API_BASE_URL = Platform.OS === 'android' 
//   ? 'http://10.0.2.2:6000/api'  // Special IP for Android emulator to access host machine
//   : 'http://localhost:6000/api'; // For iOS simulator

const ONBOARDING_COMPLETED_KEY = 'onboarding_completed';

class UserService {
  /**
   * Check if onboarding has been completed
   * 
   * @returns {Promise<boolean>} Whether onboarding has been completed
   */
  async isOnboardingCompleted() {
    try {
      const value = await AsyncStorage.getItem(ONBOARDING_COMPLETED_KEY);
      return value === 'true';
    } catch (error) {
      console.error('Error checking onboarding status:', error);
      return false;
    }
  }
  
  /**
   * Mark onboarding as completed
   * 
   * @returns {Promise<boolean>} Success status
   */
  async completeOnboarding() {
    try {
      await AsyncStorage.setItem(ONBOARDING_COMPLETED_KEY, 'true');
      return true;
    } catch (error) {
      console.error('Error marking onboarding as completed:', error);
      return false;
    }
  }
  
  /**
   * Get the user profile data from API
   * 
   * @returns {Promise<Object|null>} User profile data or null if not found
   */
  async getUserProfile() {
    console.log(`[UserService] getUserProfile - Starting request to ${API_BASE_URL}/users/profile`);
    console.log(`[UserService] Platform: ${Platform.OS}, API URL: ${API_BASE_URL}`);
    
    try {
      // Create an AbortController to handle timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => {
        console.log('[UserService] Request timeout reached, aborting');
        controller.abort();
      }, 15000); // 15 second timeout
      
      console.log('[UserService] Preparing fetch request with headers');
      const headers = {
        'Content-Type': 'application/json',
        // Add authorization header if needed
        // 'Authorization': `Bearer ${token}`
      };
      console.log('[UserService] Request headers:', JSON.stringify(headers));
      
      console.log('[UserService] Initiating fetch request...');
      const response = await fetch(`${API_BASE_URL}/users/profile`, {
        method: 'GET',
        headers: headers,
        signal: controller.signal
      });
      
      // Clear the timeout since request completed
      clearTimeout(timeoutId);
      
      console.log(`[UserService] Fetch response received - Status: ${response.status}`);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error(`[UserService] API error response: ${errorText}`);
        throw new Error(`API error: ${response.status} - ${errorText}`);
      }
      
      console.log('[UserService] Response OK, parsing JSON...');
      const profileData = await response.json();
      console.log('[UserService] JSON parsed successfully');
      console.log('[UserService] Profile data keys:', Object.keys(profileData));
      return profileData;
    } catch (error) {
      if (error.name === 'AbortError') {
        console.error('[UserService] Request timed out after 15 seconds');
        throw new Error('Connection timed out. Please check your server and try again.');
      }
      
      console.error('[UserService] Error getting user profile from API:', error);
      console.error('[UserService] Error name:', error.name);
      console.error('[UserService] Error message:', error.message);
      console.error('[UserService] Error stack:', error.stack);
      throw error; // Re-throw the error to be handled by the caller
    }
  }
  
  /**
   * Save the user profile data to API
   * 
   * @param {Object} profileData - User profile data to save
   * @returns {Promise<Object|null>} Updated profile or null if failed
   */
  async saveUserProfile(profileData) {
    console.log(`[UserService] saveUserProfile - Starting request to ${API_BASE_URL}/users/profile`);
    
    try {
      // Create an AbortController to handle timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => {
        console.log('[UserService] Save request timeout reached, aborting');
        controller.abort();
      }, 15000); // 15 second timeout
      
      console.log('[UserService] Profile data to save:', JSON.stringify(profileData, null, 2));
      
      console.log('[UserService] Initiating PUT request...');
      const response = await fetch(`${API_BASE_URL}/users/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          // Add authorization header if needed
          // 'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(profileData),
        signal: controller.signal
      });
      
      // Clear the timeout since request completed
      clearTimeout(timeoutId);
      
      console.log(`[UserService] Save response received - Status: ${response.status}`);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error(`[UserService] API save error response: ${errorText}`);
        throw new Error(`API error: ${response.status} - ${errorText}`);
      }
      
      console.log('[UserService] Save response OK, parsing JSON...');
      const updatedProfile = await response.json();
      console.log('[UserService] Save JSON parsed successfully');
      return updatedProfile;
    } catch (error) {
      if (error.name === 'AbortError') {
        console.error('[UserService] Save request timed out after 15 seconds');
        throw new Error('Connection timed out. Please check your server and try again.');
      }
      
      console.error('[UserService] Error saving user profile to API:', error);
      console.error('[UserService] Error name:', error.name);
      console.error('[UserService] Error message:', error.message);
      console.error('[UserService] Error stack:', error.stack);
      throw error; // Re-throw the error to be handled by the caller
    }
  }
  
  /**
   * Update specific fields in the user profile
   * 
   * @param {Object} updates - Object containing fields to update
   * @returns {Promise<Object|null>} Updated user profile or null if failed
   */
  async updateUserProfile(updates) {
    console.log('[UserService] updateUserProfile - Starting with updates:', JSON.stringify(updates));
    
    try {
      console.log('[UserService] Getting current profile...');
      const currentProfile = await this.getUserProfile();
      
      if (!currentProfile) {
        console.error('[UserService] Failed to get current profile for update');
        throw new Error('Failed to get current profile');
      }
      
      console.log('[UserService] Current profile retrieved, merging with updates');
      const updatedProfile = { ...currentProfile, ...updates };
      console.log('[UserService] Merged profile, saving to API');
      
      return await this.saveUserProfile(updatedProfile);
    } catch (error) {
      console.error('[UserService] Error in updateUserProfile:', error);
      throw error;
    }
  }
  
  /**
   * Update user body metrics
   * 
   * @param {Object} metrics - Object containing body metrics to update
   * @returns {Promise<Object|null>} Updated profile or null if failed
   */
  async updateBodyMetrics(metrics) {
    console.log('[UserService] updateBodyMetrics - Starting with metrics:', JSON.stringify(metrics));
    
    try {
      console.log('[UserService] Getting current profile for metrics update...');
      const currentProfile = await this.getUserProfile();
      
      if (!currentProfile) {
        console.error('[UserService] Failed to get current profile for metrics update');
        throw new Error('Failed to get current profile');
      }
      
      // Calculate BMI if height and weight are provided
      let bmi = currentProfile.physicalProfile?.bmi || 0;
      if (metrics.height && metrics.weight) {
        // BMI = weight(kg) / (height(m))²
        const heightInMeters = metrics.height / 100;
        bmi = Math.round((metrics.weight / (heightInMeters * heightInMeters)) * 10) / 10;
        console.log(`[UserService] Calculated BMI: ${bmi}`);
      }
      
      const updatedPhysicalProfile = {
        ...(currentProfile.physicalProfile || {}),
        ...metrics,
        bmi
      };
      
      console.log('[UserService] Updated physical profile:', JSON.stringify(updatedPhysicalProfile));
      
      const updatedProfile = {
        ...currentProfile,
        physicalProfile: updatedPhysicalProfile
      };
      
      console.log('[UserService] Saving updated profile with new metrics');
      return await this.saveUserProfile(updatedProfile);
    } catch (error) {
      console.error('[UserService] Error updating body metrics:', error);
      throw error;
    }
  }
  
  /**
   * Update user goals
   * 
   * @param {Object} goals - Object containing goals to update
   * @returns {Promise<Object|null>} Updated profile or null if failed
   */
  async updateGoals(goals) {
    console.log('[UserService] updateGoals - Starting with goals:', JSON.stringify(goals));
    
    try {
      console.log('[UserService] Getting current profile for goals update...');
      const currentProfile = await this.getUserProfile();
      
      if (!currentProfile) {
        console.error('[UserService] Failed to get current profile for goals update');
        throw new Error('Failed to get current profile');
      }
      
      const updatedGoals = {
        ...(currentProfile.goals || {}),
        ...goals
      };
      
      console.log('[UserService] Updated goals:', JSON.stringify(updatedGoals));
      
      const updatedProfile = {
        ...currentProfile,
        goals: updatedGoals
      };
      
      console.log('[UserService] Saving updated profile with new goals');
      return await this.saveUserProfile(updatedProfile);
    } catch (error) {
      console.error('[UserService] Error updating goals:', error);
      throw error;
    }
  }
  
  /**
   * Update user preferences
   * 
   * @param {Object} preferences - Object containing preferences to update
   * @returns {Promise<Object|null>} Updated profile or null if failed
   */
  async updatePreferences(preferences) {
    console.log('[UserService] updatePreferences - Starting with preferences:', JSON.stringify(preferences));
    
    try {
      console.log('[UserService] Getting current profile for preferences update...');
      const currentProfile = await this.getUserProfile();
      
      if (!currentProfile) {
        console.error('[UserService] Failed to get current profile for preferences update');
        throw new Error('Failed to get current profile');
      }
      
      const updatedPreferences = {
        ...(currentProfile.preferences || {}),
        ...preferences
      };
      
      console.log('[UserService] Updated preferences:', JSON.stringify(updatedPreferences));
      
      const updatedProfile = {
        ...currentProfile,
        preferences: updatedPreferences
      };
      
      console.log('[UserService] Saving updated profile with new preferences');
      return await this.saveUserProfile(updatedProfile);
    } catch (error) {
      console.error('[UserService] Error updating preferences:', error);
      throw error;
    }
  }
}

export default new UserService();
