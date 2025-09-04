import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Image, 
  Alert 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

/**
 * Component for capturing food images either via camera or gallery
 * This is a simplified version that doesn't use hooks directly
 * 
 * @param {Object} props
 * @param {Function} props.onImageCaptured - Callback when image is captured or selected
 * @param {string} [props.existingImage] - Optional existing image URI
 * @param {Object} props.colors - Theme colors passed from parent
 */
class FoodImageCapture extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      image: props.existingImage || null,
    };
  }

  componentDidUpdate(prevProps) {
    // Update image if existingImage prop changes
    if (prevProps.existingImage !== this.props.existingImage && this.props.existingImage) {
      this.setState({ image: this.props.existingImage });
    }
  }

  // Request camera permissions and open camera
  requestCameraPermission = async () => {
    try {
      Alert.alert(
        'Camera Access',
        'This would open the camera in a real implementation',
        [{ text: 'OK' }]
      );
      // In a real implementation, we would check permissions and open camera
    } catch (error) {
      console.error('Error requesting camera permission:', error);
      Alert.alert('Error', 'Failed to request camera permission');
    }
  };

  // Pick an image from gallery
  pickImage = async () => {
    try {
      Alert.alert(
        'Gallery Access',
        'This would open the gallery in a real implementation',
        [{ text: 'OK' }]
      );
      // In a real implementation, we would check permissions and open gallery
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to select image from gallery');
    }
  };

  // Handle removing the image
  removeImage = () => {
    this.setState({ image: null });
    if (this.props.onImageCaptured) {
      this.props.onImageCaptured(null);
    }
  };

  render() {
    const { colors = {} } = this.props;
    const { image } = this.state;

    return (
      <View style={styles.container}>
        {image ? (
          <View style={styles.imagePreviewContainer}>
            <Image source={{ uri: image }} style={styles.imagePreview} />
            <TouchableOpacity 
              style={[styles.removeButton, { backgroundColor: (colors.error || '#FF0000') + '80' }]}
              onPress={this.removeImage}
            >
              <Ionicons name="close" size={16} color="white" />
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.buttonContainer}>
            <TouchableOpacity 
              style={[styles.button, { backgroundColor: colors.primary || '#007AFF' }]}
              onPress={this.requestCameraPermission}
            >
              <Ionicons name="camera" size={24} color="white" />
              <Text style={styles.buttonText}>Take Photo</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.button, { backgroundColor: colors.accent || '#5856D6' }]}
              onPress={this.pickImage}
            >
              <Ionicons name="images" size={24} color="white" />
              <Text style={styles.buttonText}>Gallery</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 16,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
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

export default FoodImageCapture;
