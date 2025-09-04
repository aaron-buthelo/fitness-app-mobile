import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useTheme } from '../../context/ThemeContext';
import AppHeader from '../../components/common/AppHeader';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import userService from '../../services/userService';

const EditProfileScreen = ({ navigation }) => {
  const { colors } = useTheme();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // Form state
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    phoneNumber: '',
    profileImage: '',
    bodyMetrics: {
      height: '',
      weight: '',
      bodyFat: ''
    },
    goals: {
      primary: '',
      secondary: ''
    }
  });
  
  // Load user profile data from API
  useEffect(() => {
    const loadProfile = async () => {
      try {
        const userData = await userService.getUserProfile();
        
        if (!userData) {
          Alert.alert('Error', 'Failed to load profile data from server');
          setLoading(false);
          return;
        }
        
        setProfile({
          name: userData.name || '',
          email: userData.email || '',
          profileImage: userData.profilePicture || '',
          phoneNumber: userData.phoneNumber || '',
          bodyMetrics: {
            height: userData.physicalProfile?.height?.toString() || '',
            weight: userData.physicalProfile?.currentWeight?.toString() || '',
            bodyFat: userData.physicalProfile?.bodyFat?.toString() || ''
          },
          goals: {
            primary: userData.goals?.primary || '',
            secondary: userData.goals?.secondary || ''
          }
        });
      } catch (error) {
        console.error('Error loading profile:', error);
        Alert.alert('Error', 'Failed to load profile data');
      } finally {
        setLoading(false);
      }
    };
    
    loadProfile();
  }, []);
  
  // Handle profile image selection
  const handleSelectImage = async () => {
    try {
      // Request permission
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'We need camera roll permission to change your profile picture');
        return;
      }
      
      // Launch image picker
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });
      
      if (!result.canceled && result.assets && result.assets.length > 0) {
        setProfile({
          ...profile,
          profileImage: result.assets[0].uri
        });
      }
    } catch (error) {
      console.error('Error selecting image:', error);
      Alert.alert('Error', 'Failed to select image');
    }
  };
  
  // Handle form input changes
  const handleChange = (field, value) => {
    if (field.includes('.')) {
      const [section, key] = field.split('.');
      setProfile({
        ...profile,
        [section]: {
          ...profile[section],
          [key]: value
        }
      });
    } else {
      setProfile({
        ...profile,
        [field]: value
      });
    }
  };
  
  // Handle form submission
  const handleSave = async () => {
    // Validate form
    if (!profile.name.trim()) {
      Alert.alert('Missing Information', 'Please enter your name');
      return;
    }
    
    if (!profile.email.trim()) {
      Alert.alert('Missing Information', 'Please enter your email');
      return;
    }
    
    try {
      setSaving(true);
      
      // Create the API payload
      const profileData = {
        name: profile.name,
        email: profile.email,
        phoneNumber: profile.phoneNumber || '',
        profilePicture: profile.profileImage,
        physicalProfile: {
          height: parseFloat(profile.bodyMetrics.height) || 0,
          currentWeight: parseFloat(profile.bodyMetrics.weight) || 0,
          bodyFat: parseFloat(profile.bodyMetrics.bodyFat) || 0
        },
        goals: {
          primary: profile.goals.primary,
          secondary: profile.goals.secondary
        }
      };
      
      // Send the updated profile to the API
      const updatedProfile = await userService.saveUserProfile(profileData);
      
      if (!updatedProfile) {
        throw new Error('Failed to update profile');
      }
      
      Alert.alert('Success', 'Profile updated successfully');
      navigation.goBack();
    } catch (error) {
      console.error('Error saving profile:', error);
      Alert.alert('Error', 'Failed to save profile changes');
    } finally {
      setSaving(false);
    }
  };
  
  // Goal options
  const goalOptions = [
    'Build Muscle',
    'Lose Weight',
    'Improve Endurance',
    'Increase Strength',
    'Enhance Flexibility',
    'Maintain Fitness',
    'Improve Health',
    'Reduce Stress'
  ];
  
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
        title="Edit Profile" 
        leftIcon={<Ionicons name="arrow-back" size={24} color={colors.textInverse} />}
        onLeftPress={() => navigation.goBack()}
      />
      
      <ScrollView 
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Image */}
        <View style={styles.imageContainer}>
          <Image 
            source={{ uri: profile.profileImage || 'https://randomuser.me/api/portraits/lego/1.jpg' }} 
            style={styles.profileImage}
          />
          <TouchableOpacity 
            style={[styles.changeImageButton, { backgroundColor: colors.primary }]}
            onPress={handleSelectImage}
          >
            <Ionicons name="camera" size={20} color={colors.textInverse} />
          </TouchableOpacity>
        </View>
        
        {/* Basic Info Card */}
        <Card style={styles.card}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Basic Information</Text>
          
          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel, { color: colors.text }]}>Name</Text>
            <TextInput
              style={[styles.input, { 
                backgroundColor: colors.surface, 
                borderColor: colors.border,
                color: colors.text
              }]}
              placeholder="Enter your name"
              placeholderTextColor={colors.textTertiary}
              value={profile.name}
              onChangeText={(value) => handleChange('name', value)}
            />
          </View>
          
          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel, { color: colors.text }]}>Email</Text>
            <TextInput
              style={[styles.input, { 
                backgroundColor: colors.surface, 
                borderColor: colors.border,
                color: colors.text
              }]}
              placeholder="Enter your email"
              placeholderTextColor={colors.textTertiary}
              value={profile.email}
              onChangeText={(value) => handleChange('email', value)}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>
        </Card>
        
        {/* Body Metrics Card */}
        <Card style={styles.card}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Body Metrics</Text>
          
          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel, { color: colors.text }]}>Height (cm)</Text>
            <TextInput
              style={[styles.input, { 
                backgroundColor: colors.surface, 
                borderColor: colors.border,
                color: colors.text
              }]}
              placeholder="Enter your height"
              placeholderTextColor={colors.textTertiary}
              value={profile.bodyMetrics.height}
              onChangeText={(value) => handleChange('bodyMetrics.height', value)}
              keyboardType="numeric"
            />
          </View>
          
          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel, { color: colors.text }]}>Phone Number</Text>
            <TextInput
              style={[styles.input, { 
                backgroundColor: colors.surface, 
                borderColor: colors.border,
                color: colors.text
              }]}
              placeholder="Enter your phone number"
              placeholderTextColor={colors.textTertiary}
              value={profile.phoneNumber}
              onChangeText={(value) => handleChange('phoneNumber', value)}
              keyboardType="phone-pad"
            />
          </View>
          
          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel, { color: colors.text }]}>Weight (kg)</Text>
            <TextInput
              style={[styles.input, { 
                backgroundColor: colors.surface, 
                borderColor: colors.border,
                color: colors.text
              }]}
              placeholder="Enter your weight"
              placeholderTextColor={colors.textTertiary}
              value={profile.bodyMetrics.weight}
              onChangeText={(value) => handleChange('bodyMetrics.weight', value)}
              keyboardType="numeric"
            />
          </View>
          
          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel, { color: colors.text }]}>Body Fat (%)</Text>
            <TextInput
              style={[styles.input, { 
                backgroundColor: colors.surface, 
                borderColor: colors.border,
                color: colors.text
              }]}
              placeholder="Enter your body fat percentage"
              placeholderTextColor={colors.textTertiary}
              value={profile.bodyMetrics.bodyFat}
              onChangeText={(value) => handleChange('bodyMetrics.bodyFat', value)}
              keyboardType="numeric"
            />
          </View>
        </Card>
        
        {/* Goals Card */}
        <Card style={styles.card}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Fitness Goals</Text>
          
          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel, { color: colors.text }]}>Primary Goal</Text>
            <View style={styles.goalOptions}>
              {goalOptions.map((goal) => (
                <TouchableOpacity
                  key={goal}
                  style={[
                    styles.goalOption,
                    { borderColor: colors.border },
                    profile.goals.primary === goal && [styles.goalOptionSelected, { backgroundColor: colors.primary }]
                  ]}
                  onPress={() => handleChange('goals.primary', goal)}
                >
                  <Text 
                    style={[
                      styles.goalText,
                      { color: profile.goals.primary === goal ? colors.textInverse : colors.text }
                    ]}
                  >
                    {goal}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          
          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel, { color: colors.text }]}>Secondary Goal</Text>
            <View style={styles.goalOptions}>
              {goalOptions.map((goal) => (
                <TouchableOpacity
                  key={goal}
                  style={[
                    styles.goalOption,
                    { borderColor: colors.border },
                    profile.goals.secondary === goal && [styles.goalOptionSelected, { backgroundColor: colors.chart.teal }]
                  ]}
                  onPress={() => handleChange('goals.secondary', goal)}
                >
                  <Text 
                    style={[
                      styles.goalText,
                      { color: profile.goals.secondary === goal ? colors.textInverse : colors.text }
                    ]}
                  >
                    {goal}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </Card>
        
        {/* Save Button */}
        <Button
          title="Save Changes"
          onPress={handleSave}
          gradient={true}
          style={styles.saveButton}
          loading={saving}
        />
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
  imageContainer: {
    alignItems: 'center',
    marginBottom: 24,
    position: 'relative',
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  changeImageButton: {
    position: 'absolute',
    bottom: 0,
    right: '35%',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  goalOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
  },
  goalOption: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    marginHorizontal: 4,
    marginBottom: 8,
  },
  goalOptionSelected: {
    borderColor: 'transparent',
  },
  goalText: {
    fontSize: 14,
  },
  saveButton: {
    marginTop: 8,
    marginBottom: 24,
  },
});

export default EditProfileScreen;
