import React from 'react';
import { ViewStyle } from 'react-native';
import { 
  MaterialIcons, 
  MaterialCommunityIcons, 
  Ionicons,
  Feather,
  AntDesign 
} from '@expo/vector-icons';
import { colors } from '../../theme/tokens';

export type IconName = 
  // Navigation & Actions
  | 'add' | 'close' | 'back' | 'check' | 'edit' | 'delete' | 'more'
  // Categories
  | 'materials' | 'labor' | 'equipment' | 'permits' | 'fuel' | 'food' | 'other'
  // Camera & Receipt
  | 'camera' | 'receipt' | 'scan' | 'flash' | 'gallery'
  // Status & Feedback
  | 'success' | 'warning' | 'error' | 'info'
  // Business
  | 'job' | 'profit' | 'expense' | 'budget'
  // UI Elements
  | 'dropdown' | 'calendar' | 'attachment' | 'refresh';

interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
  style?: ViewStyle;
}

export const Icon: React.FC<IconProps> = ({ 
  name, 
  size = 24, 
  color = colors.neutral600,
  style 
}) => {
  const iconProps = { size, color, style };

  switch (name) {
    // Navigation & Actions
    case 'add':
      return <Ionicons name="add" {...iconProps} />;
    case 'close':
      return <Ionicons name="close" {...iconProps} />;
    case 'back':
      return <Ionicons name="chevron-back" {...iconProps} />;
    case 'check':
      return <Ionicons name="checkmark" {...iconProps} />;
    case 'edit':
      return <Feather name="edit-2" {...iconProps} />;
    case 'delete':
      return <Feather name="trash-2" {...iconProps} />;
    case 'more':
      return <Feather name="more-horizontal" {...iconProps} />;

    // Categories (professional construction icons)
    case 'materials':
      return <MaterialCommunityIcons name="hammer-screwdriver" {...iconProps} />;
    case 'labor':
      return <MaterialCommunityIcons name="account-hard-hat" {...iconProps} />;
    case 'equipment':
      return <MaterialCommunityIcons name="toolbox" {...iconProps} />;
    case 'permits':
      return <MaterialCommunityIcons name="file-document-outline" {...iconProps} />;
    case 'fuel':
      return <MaterialCommunityIcons name="gas-station" {...iconProps} />;
    case 'food':
      return <MaterialCommunityIcons name="food" {...iconProps} />;
    case 'other':
      return <MaterialCommunityIcons name="package-variant" {...iconProps} />;

    // Camera & Receipt
    case 'camera':
      return <Ionicons name="camera" {...iconProps} />;
    case 'receipt':
      return <MaterialCommunityIcons name="receipt" {...iconProps} />;
    case 'scan':
      return <MaterialCommunityIcons name="line-scan" {...iconProps} />;
    case 'flash':
      return <Ionicons name="flash" {...iconProps} />;
    case 'gallery':
      return <Ionicons name="images" {...iconProps} />;

    // Status & Feedback
    case 'success':
      return <Ionicons name="checkmark-circle" {...iconProps} />;
    case 'warning':
      return <Ionicons name="warning" {...iconProps} />;
    case 'error':
      return <Ionicons name="close-circle" {...iconProps} />;
    case 'info':
      return <Ionicons name="information-circle" {...iconProps} />;

    // Business
    case 'job':
      return <MaterialCommunityIcons name="home-roof" {...iconProps} />;
    case 'profit':
      return <MaterialCommunityIcons name="trending-up" {...iconProps} />;
    case 'expense':
      return <MaterialCommunityIcons name="cash-minus" {...iconProps} />;
    case 'budget':
      return <MaterialCommunityIcons name="calculator" {...iconProps} />;

    // UI Elements
    case 'dropdown':
      return <Ionicons name="chevron-down" {...iconProps} />;
    case 'calendar':
      return <Ionicons name="calendar" {...iconProps} />;
    case 'attachment':
      return <Ionicons name="attach" {...iconProps} />;
    case 'refresh':
      return <Ionicons name="refresh" {...iconProps} />;

    default:
      return <MaterialIcons name="help-outline" {...iconProps} />;
  }
};

// Category icon mapping for easy access
export const categoryIcons: Record<string, IconName> = {
  materials: 'materials',
  labor: 'labor',
  equipment: 'equipment',
  permits: 'permits',
  fuel: 'fuel',
  food: 'food',
  other: 'other',
};



