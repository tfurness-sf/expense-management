import React, { useState } from 'react';
import {
  TextInput,
  View,
  Text,
  StyleSheet,
  TextInputProps,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { colors, typography, spacing, borderRadius } from '../../theme/tokens';

interface InputProps extends Omit<TextInputProps, 'style'> {
  label?: string;
  error?: string;
  helperText?: string;
  required?: boolean;
  containerStyle?: ViewStyle;
  inputStyle?: TextStyle;
  labelStyle?: TextStyle;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  helperText,
  required = false,
  containerStyle,
  inputStyle,
  labelStyle,
  onFocus,
  onBlur,
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);

  const handleFocus = (e: any) => {
    setIsFocused(true);
    onFocus?.(e);
  };

  const handleBlur = (e: any) => {
    setIsFocused(false);
    onBlur?.(e);
  };

  const getInputStyle = (): TextStyle => {
    const baseStyle = [styles.input];
    
    if (isFocused) {
      baseStyle.push(styles.inputFocused);
    }
    
    if (error) {
      baseStyle.push(styles.inputError);
    }
    
    if (props.editable === false) {
      baseStyle.push(styles.inputDisabled);
    }
    
    return StyleSheet.flatten([...baseStyle, inputStyle]);
  };

  const getLabelStyle = (): TextStyle => {
    const baseStyle = [styles.label];
    
    if (error) {
      baseStyle.push(styles.labelError);
    }
    
    return StyleSheet.flatten([...baseStyle, labelStyle]);
  };

  return (
    <View style={[styles.container, containerStyle]}>
      {label && (
        <Text style={getLabelStyle()}>
          {label}
          {required && <Text style={styles.required}> *</Text>}
        </Text>
      )}
      
      <TextInput
        {...props}
        style={getInputStyle()}
        onFocus={handleFocus}
        onBlur={handleBlur}
        placeholderTextColor={colors.neutral400}
      />
      
      {error && <Text style={styles.errorText}>{error}</Text>}
      {helperText && !error && <Text style={styles.helperText}>{helperText}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.md,
  },
  
  label: {
    fontSize: typography.bodySmall.fontSize,
    fontWeight: typography.fontWeight.medium,
    color: colors.neutral700,
    marginBottom: spacing.xs,
  },
  
  labelError: {
    color: colors.error,
  },
  
  required: {
    color: colors.error,
  },
  
  input: {
    height: 48,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.neutral300,
    backgroundColor: colors.white,
    fontSize: typography.body.fontSize,
    color: colors.neutral800,
    fontFamily: typography.fontFamily.primary,
  },
  
  inputFocused: {
    borderColor: colors.primary,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
  },
  
  inputError: {
    borderColor: colors.error,
    shadowColor: colors.error,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
  },
  
  inputDisabled: {
    backgroundColor: colors.neutral100,
    color: colors.neutral400,
  },
  
  errorText: {
    fontSize: typography.bodySmall.fontSize,
    color: colors.error,
    marginTop: spacing.xs,
    marginLeft: spacing.xs,
  },
  
  helperText: {
    fontSize: typography.bodySmall.fontSize,
    color: colors.neutral500,
    marginTop: spacing.xs,
    marginLeft: spacing.xs,
  },
});



