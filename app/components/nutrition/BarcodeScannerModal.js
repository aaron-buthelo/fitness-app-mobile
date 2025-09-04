import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Alert,
  ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Camera } from 'expo-camera';
import { useTheme } from '../../context/ThemeContext';
import foodRecognitionService from '../../services/foodRecognitionService';

// Default colors for fallback
const defaultColors = {
  background: '#FFFFFF',
  text: '#000000',
  textSecondary: '#666666',
  primary: '#2563EB',
  surface: '#F8FAFC',
  border: '#E2E8F0',
  textInverse: '#FFFFFF'
};

const BarcodeScannerModal = (props) => {
  // Safe access to props
  const visible = props && props.visible === true;
  const onClose = props && typeof props.onClose === 'function' ? props.onClose : () => {};
  const onFoodDetected = props && typeof props.onFoodDetected === 'function' ? props.onFoodDetected : () => {};
  
  // Component state
  const [hasPermission, setHasPermission] = useState(null);
  const [scanned, setScanned] = useState(false);
  const [loading, setLoading] = useState(false);
  const [colors, setColors] = useState(defaultColors);
  const [themeLoaded, setThemeLoaded] = useState(false);
  
  // Load theme safely
  useEffect(() => {
    try {
      const theme = useTheme();
      if (theme && theme.colors) {
        setColors(theme.colors);
      }
      setThemeLoaded(true);
    } catch (error) {
      console.error('Error loading theme:', error);
      setThemeLoaded(true); // Continue with default values
    }
  }, []);
  
  // Request camera permissions
  useEffect(() => {
    let isMounted = true;
    
    const getPermissions = async () => {
      try {
        if (visible) {
          const { status } = await Camera.requestCameraPermissionsAsync();
          if (isMounted) {
            setHasPermission(status === 'granted');
          }
        }
      } catch (error) {
        console.error('Error requesting camera permissions:', error);
        if (isMounted) {
          setHasPermission(false);
        }
      }
    };
    
    getPermissions();
    
    return () => {
      isMounted = false;
    };
  }, [visible]);
  
  // Reset scanned state when modal is opened
  useEffect(() => {
    if (visible) {
      setScanned(false);
      setLoading(false);
    }
  }, [visible]);
  
  const handleBarCodeScanned = async ({ type, data }) => {
    if (scanned || loading || !data) return;
    
    setScanned(true);
    setLoading(true);
    
    try {
      // Get nutrition data from barcode
      const nutritionData = await foodRecognitionService.getNutritionByBarcode(data);
      
      if (nutritionData) {
        onFoodDetected(nutritionData);
        onClose();
      } else {
        Alert.alert(
          'Product Not Found',
          'We couldn\'t find nutrition information for this product. Would you like to try again?',
          [
            {
              text: 'Try Again',
              onPress: () => {
                setScanned(false);
                setLoading(false);
              },
            },
            {
              text: 'Cancel',
              onPress: onClose,
              style: 'cancel',
            },
          ]
        );
      }
    } catch (error) {
      console.error('Error processing barcode:', error);
      Alert.alert(
        'Error',
        'Failed to process barcode. Please try again.',
        [{ text: 'OK', onPress: () => setScanned(false) }]
      );
    } finally {
      setLoading(false);
    }
  };
  
  // Don't render anything if not visible or theme not loaded
  if (!visible || !themeLoaded) {
    return null;
  }
  
  // Render loading state while checking permissions
  if (hasPermission === null) {
    return (
      <Modal
        visible={true}
        animationType="slide"
        transparent={false}
        onRequestClose={onClose}
      >
        <View style={[styles.container, { backgroundColor: colors.background }]}>
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={[styles.permissionText, { color: colors.textSecondary }]}>
              Requesting camera permission...
            </Text>
          </View>
        </View>
      </Modal>
    );
  }
  
  // Render permission denied state
  if (hasPermission === false) {
    return (
      <Modal
        visible={true}
        animationType="slide"
        transparent={false}
        onRequestClose={onClose}
      >
        <View style={[styles.container, { backgroundColor: colors.background }]}>
          <View style={styles.header}>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Ionicons name="close" size={24} color={colors.text} />
            </TouchableOpacity>
          </View>
          
          <View style={styles.centerContainer}>
            <Ionicons name="camera-off" size={64} color={colors.textSecondary} />
            <Text style={[styles.permissionText, { color: colors.textSecondary }]}>
              Camera permission is required to scan barcodes.
            </Text>
            <TouchableOpacity
              style={[styles.permissionButton, { backgroundColor: colors.primary }]}
              onPress={onClose}
            >
              <Text style={[styles.permissionButtonText, { color: colors.textInverse }]}>
                Close
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  }
  
  // Main scanner view
  return (
    <Modal
      visible={true}
      animationType="slide"
      transparent={false}
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {hasPermission === true && (
          <Camera
            style={StyleSheet.absoluteFillObject}
            onBarCodeScanned={scanned ? undefined : handleBarCodeScanned}
            barCodeScannerSettings={{
              barCodeTypes: ['qr', 'upc-e', 'upc-a', 'ean-8', 'ean-13'],
            }}
          />
        )}
        
        <View style={styles.overlay}>
          <View style={styles.header}>
            <TouchableOpacity
              style={[styles.closeButton, { backgroundColor: colors.background + 'CC' }]}
              onPress={onClose}
            >
              <Ionicons name="close" size={24} color={colors.text} />
            </TouchableOpacity>
          </View>
          
          <View style={styles.scanArea}>
            <View style={styles.scanFrame}>
              {loading && (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="large" color="#FFFFFF" />
                  <Text style={styles.loadingText}>Processing barcode...</Text>
                </View>
              )}
            </View>
          </View>
          
          <View style={styles.footer}>
            <View style={[styles.instructionContainer, { backgroundColor: colors.background + 'CC' }]}>
              <Text style={[styles.instructionText, { color: colors.text }]}>
                Scan a food product barcode
              </Text>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    padding: 16,
    paddingTop: 40,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanArea: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanFrame: {
    width: 250,
    height: 250,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  loadingText: {
    color: '#FFFFFF',
    marginTop: 8,
    fontSize: 14,
  },
  footer: {
    alignItems: 'center',
    paddingBottom: 40,
  },
  instructionContainer: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 24,
  },
  instructionText: {
    fontSize: 16,
    fontWeight: '600',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  permissionText: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 24,
  },
  permissionButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  permissionButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});

export default BarcodeScannerModal;
