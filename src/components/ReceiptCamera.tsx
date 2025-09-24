import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Modal,
  Dimensions,
  StatusBar,
  SafeAreaView,
  Platform,
} from 'react-native';
import { Camera, CameraType } from 'expo-camera';
import { colors, typography, spacing, borderRadius, layout } from '../theme/tokens';
import { Icon } from './ui/Icon';

interface ReceiptCameraProps {
  visible: boolean;
  onClose: () => void;
  onCapture: (imageUri: string) => void;
}

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export const ReceiptCamera: React.FC<ReceiptCameraProps> = ({
  visible,
  onClose,
  onCapture,
}) => {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const cameraRef = useRef<Camera>(null);

  React.useEffect(() => {
    if (visible) {
      requestCameraPermission();
    }
  }, [visible]);

  const requestCameraPermission = async () => {
    try {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === 'granted');
      
      if (status !== 'granted') {
        Alert.alert(
          'Camera Permission Required',
          'Please enable camera access to capture receipts.',
          [
            { text: 'Cancel', onPress: onClose },
            { 
              text: 'Settings', 
              onPress: () => {
                // In a real app, this would open device settings
                Alert.alert('Please enable camera permission in device settings');
              }
            }
          ]
        );
      }
    } catch (error) {
      console.error('Camera permission error:', error);
      setHasPermission(false);
    }
  };

  const captureReceipt = async () => {
    if (!cameraRef.current || isCapturing) return;
    
    try {
      setIsCapturing(true);
      
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
        base64: false,
        skipProcessing: false,
      });
      
      onCapture(photo.uri);
      onClose();
    } catch (error) {
      console.error('Failed to capture receipt:', error);
      Alert.alert(
        'Capture Failed',
        'Unable to capture receipt. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsCapturing(false);
    }
  };

  const renderCameraView = () => {
    if (hasPermission === null) {
      return (
        <View style={styles.centerContent}>
          <Text style={styles.messageText}>Requesting camera permission...</Text>
        </View>
      );
    }

    if (hasPermission === false) {
      return (
        <View style={styles.centerContent}>
          <Text style={styles.messageText}>Camera access denied</Text>
          <Text style={styles.subText}>
            Please enable camera permission in settings to capture receipts
          </Text>
        </View>
      );
    }

    return (
      <View style={styles.cameraContainer}>
        <Camera
          ref={cameraRef}
          style={styles.camera}
          type={CameraType.back}
          autoFocus="on"
        >
          {/* Camera Overlay */}
          <View style={styles.overlay}>
            {/* Header */}
            <SafeAreaView style={styles.header}>
              <TouchableOpacity 
                style={styles.closeButton} 
                onPress={onClose}
                accessibilityRole="button"
                accessibilityLabel="Close camera"
              >
                <Icon name="close" size={20} color={colors.white} />
              </TouchableOpacity>
              <Text style={styles.headerTitle}>Capture Receipt</Text>
              <View style={styles.placeholder} />
            </SafeAreaView>

            {/* Receipt Guide Frame */}
            <View style={styles.guideContainer}>
              <View style={styles.guideFrame}>
                <View style={[styles.corner, styles.topLeft]} />
                <View style={[styles.corner, styles.topRight]} />
                <View style={[styles.corner, styles.bottomLeft]} />
                <View style={[styles.corner, styles.bottomRight]} />
              </View>
              <Text style={styles.guideText}>
                Position receipt within the frame
              </Text>
              <Text style={styles.subGuideText}>
                Ensure all text is clearly visible
              </Text>
            </View>

            {/* Bottom Controls */}
            <View style={styles.controls}>
              <View style={styles.controlsRow}>
                <TouchableOpacity 
                  style={styles.galleryButton}
                  accessibilityRole="button"
                  accessibilityLabel="Open gallery"
                >
                  <Icon name="gallery" size={24} color={colors.white} />
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[styles.captureButton, isCapturing && styles.capturingButton]}
                  onPress={captureReceipt}
                  disabled={isCapturing}
                  accessibilityRole="button"
                  accessibilityLabel={isCapturing ? 'Processing' : 'Capture receipt'}
                >
                  <View style={styles.captureInner} />
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.flashButton}
                  accessibilityRole="button"
                  accessibilityLabel="Toggle flash"
                >
                  <Icon name="flash" size={24} color={colors.white} />
                </TouchableOpacity>
              </View>
              
              <Text style={styles.captureHint}>
                {isCapturing ? 'Processing...' : 'Tap to capture receipt'}
              </Text>
            </View>
          </View>
        </Camera>
      </View>
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onClose}
    >
      <StatusBar barStyle="light-content" backgroundColor="black" />
      {renderCameraView()}
    </Modal>
  );
};

const styles = StyleSheet.create({
  cameraContainer: {
    flex: 1,
    backgroundColor: colors.black,
  },
  
  camera: {
    flex: 1,
  },
  
  overlay: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
  },
  
  closeButton: {
    width: layout.recommendedTouchTarget,
    height: layout.recommendedTouchTarget,
    borderRadius: layout.recommendedTouchTarget / 2,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    // Ensure minimum touch target
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
  },
  
  headerTitle: {
    color: colors.white,
    fontSize: typography.h3.fontSize,
    fontWeight: typography.h3.fontWeight,
  },
  
  placeholder: {
    width: 40,
  },
  
  guideContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  
  guideFrame: {
    width: screenWidth * 0.8,
    height: screenWidth * 1.2, // Receipt aspect ratio
    position: 'relative',
  },
  
  corner: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderColor: colors.white,
    borderWidth: 3,
  },
  
  topLeft: {
    top: 0,
    left: 0,
    borderBottomWidth: 0,
    borderRightWidth: 0,
  },
  
  topRight: {
    top: 0,
    right: 0,
    borderBottomWidth: 0,
    borderLeftWidth: 0,
  },
  
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderTopWidth: 0,
    borderRightWidth: 0,
  },
  
  bottomRight: {
    bottom: 0,
    right: 0,
    borderTopWidth: 0,
    borderLeftWidth: 0,
  },
  
  guideText: {
    color: colors.white,
    fontSize: typography.body.fontSize,
    fontWeight: typography.fontWeight.medium,
    textAlign: 'center',
    marginTop: spacing.xl,
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  
  subGuideText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: typography.bodySmall.fontSize,
    textAlign: 'center',
    marginTop: spacing.xs,
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  
  controls: {
    paddingBottom: 50,
    alignItems: 'center',
  },
  
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: screenWidth * 0.8,
    marginBottom: spacing.lg,
  },
  
  galleryButton: {
    width: layout.largeTouchTarget,
    height: layout.largeTouchTarget,
    borderRadius: layout.largeTouchTarget / 2,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
  },
  
  captureButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  
  capturingButton: {
    opacity: 0.6,
  },
  
  captureInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.neutral300,
  },
  
  flashButton: {
    width: layout.largeTouchTarget,
    height: layout.largeTouchTarget,
    borderRadius: layout.largeTouchTarget / 2,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
  },
  
  captureHint: {
    color: colors.white,
    fontSize: typography.bodySmall.fontSize,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  
  centerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.black,
    paddingHorizontal: spacing.xl,
  },
  
  messageText: {
    color: colors.white,
    fontSize: typography.h3.fontSize,
    fontWeight: typography.h3.fontWeight,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  
  subText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: typography.body.fontSize,
    textAlign: 'center',
    lineHeight: typography.body.lineHeight,
  },
});
