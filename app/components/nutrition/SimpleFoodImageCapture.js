import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Image, 
  Alert 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

/**
 * A simplified component for capturing food images via gallery
 * This version doesn't use Camera to avoid permission issues
 * 
 * @param {Object} props
 * @param {Function} props.onImageCaptured - Callback when image is selected
 * @param {string} [props.existingImage] - Optional existing image URI
 * @param {Object} props.colors - Theme colors passed from parent
 */
const SimpleFoodImageCapture = ({ onImageCaptured, existingImage, colors }) => {
  const [image, setImage] = useState(null);
  
  // Set image from props if available
  useEffect(() => {
    if (existingImage) {
      setImage(existingImage);
    }
  }, [existingImage]);

  // Pick an image from gallery
  const pickImage = async () => {
    try {
      // Request permission
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Gallery access is needed to select food photos',
          [{ text: 'OK' }]
        );
        return;
      }

      // Launch image picker
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      // Handle result
      if (!result.canceled && result.assets && result.assets.length > 0) {
        setImage(result.assets[0].uri);
        if (onImageCaptured) {
          onImageCaptured(result.assets[0].uri);
        }
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to select image from gallery');
    }
  };

  // Handle removing the image
  const removeImage = () => {
    setImage(null);
    if (onImageCaptured) {
      onImageCaptured(null);
    }
  };

  return (
    <View style={styles.container}>
      {image ? (
        <View style={styles.imagePreviewContainer}>
          <Image source={{ uri: image }} style={styles.imagePreview} />
          <TouchableOpacity 
            style={[styles.removeButton, { backgroundColor: (colors?.error || '#FF0000') + '80' }]}
            onPress={removeImage}
          >
            <Ionicons name="close" size={16} color="white" />
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.buttonContainer}>
          <TouchableOpacity 
            style={[styles.button, { backgroundColor: colors?.primary || '#007AFF' }]}
            onPress={pickImage}
          >
            <Ionicons name="images" size={24} color="white" />
            <Text style={styles.buttonText}>Select Photo</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 16,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  buttonText: {
    color: 'white',
    fontWeight: '500',
    marginLeft: 8,
  },
  imagePreviewContainer: {
    position: 'relative',
    height: 200,
    borderRadius: 12,
    overflow: 'hidden',
    marginVertical: 16,
  },
  imagePreview: {
    width: '100%',
    height: '100%',
  },
  removeButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default SimpleFoodImageCapture;
