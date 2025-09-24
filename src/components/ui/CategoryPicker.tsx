import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
  StyleSheet,
  ViewStyle,
  Platform,
} from 'react-native';
import { ExpenseCategory } from '../../types/expense';
import { colors, typography, spacing, borderRadius, shadows, layout } from '../../theme/tokens';
import { categoryColors, categoryLabels } from '../../theme/tokens';
import { Icon, categoryIcons } from './Icon';

interface CategoryPickerProps {
  selectedCategory?: ExpenseCategory;
  onSelect: (category: ExpenseCategory) => void;
  label?: string;
  error?: string;
  containerStyle?: ViewStyle;
}

const categories = Object.values(ExpenseCategory);

export const CategoryPicker: React.FC<CategoryPickerProps> = ({
  selectedCategory,
  onSelect,
  label,
  error,
  containerStyle,
}) => {
  const [isVisible, setIsVisible] = useState(false);

  const getCategoryIcon = (category: ExpenseCategory) => {
    return categoryIcons[category] || 'other';
  };

  const handleSelect = (category: ExpenseCategory) => {
    onSelect(category);
    setIsVisible(false);
  };

  const renderCategoryItem = ({ item }: { item: ExpenseCategory }) => (
    <TouchableOpacity
      style={[
        styles.categoryItem,
        selectedCategory === item && styles.selectedCategoryItem,
      ]}
      onPress={() => handleSelect(item)}
    >
      <View style={styles.categoryContent}>
        <View style={[
          styles.categoryBadge,
          { backgroundColor: `${categoryColors[item]}20` }
        ]}>
          <Icon 
            name={getCategoryIcon(item)} 
            size={20} 
            color={categoryColors[item]}
          />
        </View>
        <Text style={[
          styles.categoryLabel,
          selectedCategory === item && styles.selectedCategoryLabel,
        ]}>
          {categoryLabels[item]}
        </Text>
      </View>
      {selectedCategory === item && (
        <Icon name="check" size={18} color={colors.primary} />
      )}
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, containerStyle]}>
      {label && (
        <Text style={[styles.label, error && styles.labelError]}>
          {label}
        </Text>
      )}
      
      <TouchableOpacity
        style={[
          styles.picker,
          error && styles.pickerError,
        ]}
        onPress={() => setIsVisible(true)}
      >
        {selectedCategory ? (
          <View style={styles.selectedContent}>
            <View style={[
              styles.selectedBadge,
              { backgroundColor: `${categoryColors[selectedCategory]}20` }
            ]}>
              <Icon 
                name={getCategoryIcon(selectedCategory)} 
                size={16} 
                color={categoryColors[selectedCategory]}
              />
            </View>
            <Text style={styles.selectedText}>
              {categoryLabels[selectedCategory]}
            </Text>
          </View>
        ) : (
          <Text style={styles.placeholder}>Select category</Text>
        )}
        <Icon name="dropdown" size={16} color={colors.neutral400} />
      </TouchableOpacity>
      
      {error && <Text style={styles.errorText}>{error}</Text>}

      <Modal
        visible={isVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setIsVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Category</Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setIsVisible(false)}
              >
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>
            
            <FlatList
              data={categories}
              renderItem={renderCategoryItem}
              keyExtractor={(item) => item}
              style={styles.categoryList}
              showsVerticalScrollIndicator={false}
            />
          </View>
        </View>
      </Modal>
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
  
  picker: {
    height: 48,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.neutral300,
    backgroundColor: colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  
  pickerError: {
    borderColor: colors.error,
  },
  
  selectedContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  
  selectedBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  
  selectedIcon: {
    fontSize: 12,
  },
  
  selectedText: {
    fontSize: typography.body.fontSize,
    color: colors.neutral800,
    fontWeight: typography.fontWeight.medium,
  },
  
  placeholder: {
    fontSize: typography.body.fontSize,
    color: colors.neutral400,
    flex: 1,
  },
  
  arrow: {
    fontSize: 12,
    color: colors.neutral400,
  },
  
  errorText: {
    fontSize: typography.bodySmall.fontSize,
    color: colors.error,
    marginTop: spacing.xs,
    marginLeft: spacing.xs,
  },
  
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  
  modalContent: {
    backgroundColor: colors.white,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    paddingTop: spacing.lg,
    maxHeight: '70%',
  },
  
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral200,
  },
  
  modalTitle: {
    fontSize: typography.h3.fontSize,
    fontWeight: typography.h3.fontWeight,
    color: colors.neutral800,
  },
  
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.neutral100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  closeButtonText: {
    fontSize: 16,
    color: colors.neutral600,
  },
  
  categoryList: {
    paddingHorizontal: spacing.lg,
  },
  
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral100,
  },
  
  selectedCategoryItem: {
    backgroundColor: colors.primaryLight,
  },
  
  categoryContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  
  categoryBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  
  categoryIcon: {
    fontSize: 16,
  },
  
  categoryLabel: {
    fontSize: typography.body.fontSize,
    color: colors.neutral800,
    fontWeight: typography.fontWeight.regular,
  },
  
  selectedCategoryLabel: {
    fontWeight: typography.fontWeight.medium,
    color: colors.primary,
  },
  
  checkmark: {
    fontSize: 18,
    color: colors.primary,
    fontWeight: typography.fontWeight.bold,
  },
});
