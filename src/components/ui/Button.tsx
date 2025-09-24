import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  View,
  Platform,
} from 'react-native';
import { colors, typography, spacing, layout } from '../../theme/tokens';
import { Icon, IconName } from './Icon';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'destructive' | 'ghost';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  loading?: boolean;
  icon?: IconName;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  icon,
  iconPosition = 'left',
  fullWidth = false,
  style,
  textStyle,
}) => {
  const getButtonStyle = (): ViewStyle => {
    const baseStyle = [styles.button, styles[`${variant}Button`], styles[`${size}Button`]];
    
    if (disabled || loading) {
      baseStyle.push(styles.disabledButton);
    }
    
    if (fullWidth) {
      baseStyle.push(styles.fullWidth);
    }
    
    return StyleSheet.flatten([...baseStyle, style]);
  };

  const getTextStyle = (): TextStyle => {
    const baseStyle = [styles.text, styles[`${variant}Text`], styles[`${size}Text`]];
    
    if (disabled || loading) {
      baseStyle.push(styles.disabledText);
    }
    
    return StyleSheet.flatten([...baseStyle, textStyle]);
  };

  const getIconColor = () => {
    if (disabled || loading) return colors.neutral500;
    switch (variant) {
      case 'primary':
      case 'destructive':
        return colors.white;
      case 'secondary':
        return colors.primary;
      case 'ghost':
        return colors.primary;
      default:
        return colors.primary;
    }
  };

  const renderContent = () => {
    if (loading) {
      return (
        <ActivityIndicator 
          color={variant === 'primary' || variant === 'destructive' ? colors.white : colors.primary} 
          size="small"
        />
      );
    }

    const iconElement = icon ? (
      <Icon 
        name={icon} 
        size={size === 'small' ? 16 : 20} 
        color={getIconColor()}
        style={iconPosition === 'left' ? { marginRight: 8 } : { marginLeft: 8 }}
      />
    ) : null;

    return (
      <View style={styles.content}>
        {icon && iconPosition === 'left' && iconElement}
        <Text style={getTextStyle()}>{title}</Text>
        {icon && iconPosition === 'right' && iconElement}
      </View>
    );
  };

  return (
    <TouchableOpacity
      style={getButtonStyle()}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: disabled || loading }}
    >
      {renderContent()}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: layout.recommendedTouchTarget,
    // iOS-style subtle shadow for depth
    ...Platform.select({
      ios: {
        shadowColor: colors.black,
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  fullWidth: {
    width: '100%',
  },
  
  // Variants
  primaryButton: {
    backgroundColor: colors.primary,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: colors.primary,
  },
  destructiveButton: {
    backgroundColor: colors.error,
  },
  ghostButton: {
    backgroundColor: 'transparent',
  },
  
  // Sizes
  smallButton: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  mediumButton: {
    minHeight: layout.recommendedTouchTarget,
    paddingHorizontal: spacing.lg,
    paddingVertical: 12,
  },
  largeButton: {
    minHeight: layout.largeTouchTarget,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
  },
  
  // Text styles
  text: {
    fontWeight: '600',
    textAlign: 'center',
  },
  primaryText: {
    color: colors.white,
    fontSize: typography.body.fontSize,
  },
  secondaryText: {
    color: colors.primary,
    fontSize: typography.body.fontSize,
  },
  destructiveText: {
    color: colors.white,
    fontSize: typography.body.fontSize,
  },
  ghostText: {
    color: colors.primary,
    fontSize: typography.body.fontSize,
  },
  
  // Size text
  smallText: {
    fontSize: typography.bodySmall.fontSize,
  },
  mediumText: {
    fontSize: typography.body.fontSize,
  },
  largeText: {
    fontSize: typography.bodyLarge.fontSize,
  },
  
  // Disabled states
  disabledButton: {
    backgroundColor: colors.neutral300,
    shadowOpacity: 0,
    elevation: 0,
    borderColor: colors.neutral300,
  },
  disabledText: {
    color: colors.neutral500,
  },
});
