import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Expense, Job } from '../types/expense';
import { colors, typography, spacing, borderRadius, shadows } from '../theme/tokens';
import { categoryColors, categoryLabels } from '../theme/tokens';
import { format } from 'date-fns';
import { Icon, categoryIcons } from './ui/Icon';

interface ExpenseCardProps {
  expense: Expense;
  job?: Job;
  onPress?: () => void;
  showJobName?: boolean;
}

export const ExpenseCard: React.FC<ExpenseCardProps> = ({
  expense,
  job,
  onPress,
  showJobName = false,
}) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const formatDate = (date: Date) => {
    return format(date, 'MMM dd, yyyy');
  };

  const getCategoryIcon = (category: string) => {
    return categoryIcons[category] || 'other';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'submitted':
        return colors.info;
      case 'approved':
        return colors.success;
      case 'rejected':
        return colors.error;
      default:
        return colors.neutral400;
    }
  };

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <View style={styles.vendorSection}>
          <Text style={styles.vendorName}>{expense.vendor}</Text>
          <Text style={styles.amount}>{formatCurrency(expense.amount)}</Text>
        </View>
        
        <View style={[
          styles.categoryBadge,
          { backgroundColor: `${categoryColors[expense.category]}20` }
        ]}>
          <Icon 
            name={getCategoryIcon(expense.category)} 
            size={12} 
            color={categoryColors[expense.category]}
            style={styles.categoryIcon}
          />
          <Text style={[
            styles.categoryText,
            { color: categoryColors[expense.category] }
          ]}>
            {categoryLabels[expense.category]}
          </Text>
        </View>
      </View>

      <View style={styles.details}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Date:</Text>
          <Text style={styles.detailValue}>{formatDate(expense.date)}</Text>
        </View>
        
        {showJobName && job && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Job:</Text>
            <Text style={styles.detailValue} numberOfLines={1}>
              {job.name}
            </Text>
          </View>
        )}

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Status:</Text>
          <View style={[
            styles.statusBadge,
            { backgroundColor: `${getStatusColor(expense.status)}20` }
          ]}>
            <Text style={[
              styles.statusText,
              { color: getStatusColor(expense.status) }
            ]}>
              {expense.status.toUpperCase()}
            </Text>
          </View>
        </View>
      </View>

      {expense.notes && (
        <View style={styles.notesSection}>
          <Text style={styles.notesLabel}>Notes:</Text>
          <Text style={styles.notesText} numberOfLines={2}>
            {expense.notes}
          </Text>
        </View>
      )}

      {expense.receiptImageUri && (
        <View style={styles.receiptIndicator}>
          <Icon name="attachment" size={14} color={colors.info} style={styles.receiptIcon} />
          <Text style={styles.receiptText}>Receipt attached</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    ...shadows.sm,
    borderWidth: 1,
    borderColor: colors.neutral200,
  },
  
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  
  vendorSection: {
    flex: 1,
    marginRight: spacing.md,
  },
  
  vendorName: {
    fontSize: typography.h4.fontSize,
    fontWeight: typography.h4.fontWeight,
    color: colors.neutral800,
    marginBottom: spacing.xs,
  },
  
  amount: {
    fontSize: typography.amountMedium.fontSize,
    fontWeight: typography.amountMedium.fontWeight,
    fontFamily: typography.amountMedium.fontFamily,
    color: colors.primary,
  },
  
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.lg,
    minWidth: 80,
  },
  
  categoryIcon: {
    marginRight: spacing.xs,
  },
  
  categoryText: {
    fontSize: typography.caption.fontSize,
    fontWeight: typography.caption.fontWeight,
    textTransform: 'uppercase',
  },
  
  details: {
    borderTopWidth: 1,
    borderTopColor: colors.neutral100,
    paddingTop: spacing.md,
    gap: spacing.sm,
  },
  
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  
  detailLabel: {
    fontSize: typography.bodySmall.fontSize,
    color: colors.neutral500,
    fontWeight: typography.fontWeight.medium,
  },
  
  detailValue: {
    fontSize: typography.bodySmall.fontSize,
    color: colors.neutral700,
    flex: 1,
    textAlign: 'right',
    marginLeft: spacing.md,
  },
  
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
  },
  
  statusText: {
    fontSize: typography.caption.fontSize,
    fontWeight: typography.fontWeight.medium,
  },
  
  notesSection: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.neutral100,
  },
  
  notesLabel: {
    fontSize: typography.bodySmall.fontSize,
    color: colors.neutral500,
    fontWeight: typography.fontWeight.medium,
    marginBottom: spacing.xs,
  },
  
  notesText: {
    fontSize: typography.bodySmall.fontSize,
    color: colors.neutral700,
    lineHeight: typography.bodySmall.lineHeight,
  },
  
  receiptIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.neutral100,
  },
  
  receiptIcon: {
    marginRight: spacing.xs,
  },
  
  receiptText: {
    fontSize: typography.bodySmall.fontSize,
    color: colors.info,
    fontWeight: typography.fontWeight.medium,
  },
});
