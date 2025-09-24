import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Alert,
  Modal,
  FlatList,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Icon, categoryIcons } from '../components/ui/Icon';
import { 
  ReceiptLineItem, 
  LineItemAllocation, 
  JobAllocationSummary,
  SplitExpenseRequest 
} from '../types/receipt';
import { Job } from '../types/expense';
import { colors, typography, spacing, borderRadius, shadows, layout } from '../theme/tokens';
import { categoryColors, categoryLabels } from '../theme/tokens';
import expenseService from '../services/expenseService';

interface RouteParams {
  imageUri: string;
  lineItems: ReceiptLineItem[];
  vendor: string;
  total: number;
  originalText: string;
}

export const LineItemSplittingScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { imageUri, lineItems: initialLineItems, vendor, total, originalText } = route.params as RouteParams;
  
  const [lineItems, setLineItems] = useState<ReceiptLineItem[]>(initialLineItems);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [selectedItem, setSelectedItem] = useState<ReceiptLineItem | null>(null);
  const [showJobSelector, setShowJobSelector] = useState(false);
  const [showAllocationModal, setShowAllocationModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadJobs();
  }, []);

  const loadJobs = async () => {
    try {
      const jobsList = await expenseService.getJobs();
      setJobs(jobsList.filter(job => job.status === 'active'));
    } catch (error) {
      console.error('Failed to load jobs:', error);
    }
  };

  const handleItemPress = (item: ReceiptLineItem) => {
    setSelectedItem(item);
    setShowAllocationModal(true);
  };

  const handleAddAllocation = (jobId: string, allocationType: 'percentage' | 'quantity' | 'amount', value: number) => {
    if (!selectedItem) return;

    const job = jobs.find(j => j.id === jobId);
    if (!job) return;

    const calculatedAmount = calculateAllocationAmount(selectedItem, allocationType, value);
    
    const newAllocation: LineItemAllocation = {
      jobId,
      jobName: job.name,
      allocationType,
      value,
      calculatedAmount
    };

    setLineItems(prev => prev.map(item => 
      item.id === selectedItem.id 
        ? { 
            ...item, 
            allocations: [...(item.allocations || []), newAllocation],
            isAllocated: true
          }
        : item
    ));

    setShowAllocationModal(false);
    setSelectedItem(null);
  };

  const calculateAllocationAmount = (item: ReceiptLineItem, type: 'percentage' | 'quantity' | 'amount', value: number): number => {
    switch (type) {
      case 'percentage':
        return (item.totalPrice * value) / 100;
      case 'quantity':
        if (item.quantity && item.unitPrice) {
          return item.unitPrice * value;
        }
        return (item.totalPrice * value) / (item.quantity || 1);
      case 'amount':
        return value;
      default:
        return 0;
    }
  };

  const removeAllocation = (itemId: string, allocationIndex: number) => {
    setLineItems(prev => prev.map(item => {
      if (item.id === itemId) {
        const newAllocations = [...(item.allocations || [])];
        newAllocations.splice(allocationIndex, 1);
        return {
          ...item,
          allocations: newAllocations,
          isAllocated: newAllocations.length > 0
        };
      }
      return item;
    }));
  };

  const getTotalAllocated = (item: ReceiptLineItem): number => {
    return (item.allocations || []).reduce((sum, allocation) => sum + allocation.calculatedAmount, 0);
  };

  const getRemainingAmount = (item: ReceiptLineItem): number => {
    return item.totalPrice - getTotalAllocated(item);
  };

  const getJobAllocationSummary = (): JobAllocationSummary[] => {
    const jobMap = new Map<string, JobAllocationSummary>();

    lineItems.forEach(item => {
      (item.allocations || []).forEach(allocation => {
        const existing = jobMap.get(allocation.jobId);
        if (existing) {
          existing.totalAmount += allocation.calculatedAmount;
          existing.itemCount += 1;
          existing.items.push({
            description: item.description,
            amount: allocation.calculatedAmount,
            allocationType: allocation.allocationType,
            allocationValue: allocation.value
          });
        } else {
          jobMap.set(allocation.jobId, {
            jobId: allocation.jobId,
            jobName: allocation.jobName,
            totalAmount: allocation.calculatedAmount,
            itemCount: 1,
            items: [{
              description: item.description,
              amount: allocation.calculatedAmount,
              allocationType: allocation.allocationType,
              allocationValue: allocation.value
            }]
          });
        }
      });
    });

    return Array.from(jobMap.values());
  };

  const handleSaveSplitExpense = async () => {
    const allocatedItems = lineItems.filter(item => item.isAllocated);
    
    if (allocatedItems.length === 0) {
      Alert.alert('No Allocations', 'Please allocate at least one line item to a job.');
      return;
    }

    // Check if all items are fully allocated
    const unfullyAllocated = lineItems.filter(item => {
      const remaining = getRemainingAmount(item);
      return remaining > 0.01; // Allow for small rounding differences
    });

    if (unfullyAllocated.length > 0) {
      Alert.alert(
        'Incomplete Allocation',
        `${unfullyAllocated.length} item(s) are not fully allocated. Continue anyway?`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Continue', onPress: () => processSplitExpense() }
        ]
      );
      return;
    }

    processSplitExpense();
  };

  const processSplitExpense = async () => {
    setIsLoading(true);
    
    try {
      const request: SplitExpenseRequest = {
        receiptId: 'receipt-' + Date.now(),
        lineItems,
        totalAllocations: getJobAllocationSummary(),
        notes: `Split expense from ${vendor} receipt`
      };

      // In production, this would create multiple expenses across jobs
      console.log('Split Expense Request:', request);
      
      // Simulate creating expenses for each job
      const jobAllocations = getJobAllocationSummary();
      for (const allocation of jobAllocations) {
        // Create expense for each job
        await expenseService.createExpense({
          vendor,
          amount: allocation.totalAmount,
          category: 'materials', // Could be determined from line items
          jobId: allocation.jobId,
          date: new Date(),
          notes: `Split from receipt: ${allocation.itemCount} items`
        });
      }

      Alert.alert(
        'Success',
        `Created ${jobAllocations.length} expenses across ${jobAllocations.length} jobs!`,
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to create split expenses. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const renderLineItem = ({ item }: { item: ReceiptLineItem }) => {
    const totalAllocated = getTotalAllocated(item);
    const remaining = getRemainingAmount(item);
    const isFullyAllocated = remaining < 0.01;

    return (
      <TouchableOpacity
        style={[
          styles.lineItemCard,
          isFullyAllocated && styles.fullyAllocatedCard
        ]}
        onPress={() => handleItemPress(item)}
      >
        <View style={styles.itemHeader}>
          <View style={styles.itemInfo}>
            <Text style={styles.itemDescription}>{item.description}</Text>
            <View style={styles.itemDetails}>
              {item.quantity && item.quantity > 1 && (
                <Text style={styles.itemQuantity}>Qty: {item.quantity}</Text>
              )}
              <Text style={styles.itemPrice}>{formatCurrency(item.totalPrice)}</Text>
            </View>
          </View>
          
          <View style={[
            styles.categoryBadge,
            { backgroundColor: `${categoryColors[item.category || 'other']}20` }
          ]}>
            <Icon 
              name={categoryIcons[item.category || 'other']} 
              size={12} 
              color={categoryColors[item.category || 'other']}
            />
          </View>
        </View>

        {/* Allocations */}
        {(item.allocations || []).length > 0 && (
          <View style={styles.allocationsSection}>
            {item.allocations!.map((allocation, index) => (
              <View key={index} style={styles.allocationRow}>
                <View style={styles.allocationInfo}>
                  <Text style={styles.jobName}>{allocation.jobName}</Text>
                  <Text style={styles.allocationType}>
                    {allocation.allocationType === 'percentage' && `${allocation.value}%`}
                    {allocation.allocationType === 'quantity' && `${allocation.value} units`}
                    {allocation.allocationType === 'amount' && formatCurrency(allocation.value)}
                  </Text>
                </View>
                <View style={styles.allocationAmount}>
                  <Text style={styles.allocationAmountText}>
                    {formatCurrency(allocation.calculatedAmount)}
                  </Text>
                  <TouchableOpacity
                    onPress={() => removeAllocation(item.id, index)}
                    style={styles.removeButton}
                  >
                    <Icon name="close" size={12} color={colors.error} />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Status */}
        <View style={styles.itemStatus}>
          <Text style={[
            styles.statusText,
            { color: isFullyAllocated ? colors.success : colors.warning }
          ]}>
            {isFullyAllocated ? 'Fully Allocated' : `${formatCurrency(remaining)} remaining`}
          </Text>
          <Icon 
            name={isFullyAllocated ? 'check' : 'warning'} 
            size={16} 
            color={isFullyAllocated ? colors.success : colors.warning}
          />
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="back" size={20} color={colors.primary} />
          <Text style={styles.backButtonText}>Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Split Line Items</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Summary */}
      <View style={styles.summary}>
        <Text style={styles.summaryTitle}>{vendor} Receipt</Text>
        <Text style={styles.summarySubtitle}>
          {lineItems.length} items • {formatCurrency(total)} total
        </Text>
        
        <View style={styles.allocationSummary}>
          {getJobAllocationSummary().map(summary => (
            <View key={summary.jobId} style={styles.jobSummaryRow}>
              <Text style={styles.jobSummaryName}>{summary.jobName}</Text>
              <Text style={styles.jobSummaryAmount}>{formatCurrency(summary.totalAmount)}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Line Items */}
      <FlatList
        data={lineItems}
        renderItem={renderLineItem}
        keyExtractor={(item) => item.id}
        style={styles.itemsList}
        contentContainerStyle={styles.itemsListContent}
        showsVerticalScrollIndicator={false}
      />

      {/* Bottom Actions */}
      <View style={styles.footer}>
        <Button
          title="Cancel"
          variant="secondary"
          onPress={() => navigation.goBack()}
          style={styles.cancelButton}
        />
        <Button
          title="Create Expenses"
          onPress={handleSaveSplitExpense}
          loading={isLoading}
          icon="check"
          style={styles.saveButton}
        />
      </View>

      {/* Allocation Modal - We'll implement this next */}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral50,
  },
  
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral200,
  },
  
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingRight: spacing.md,
  },
  
  backButtonText: {
    fontSize: typography.body.fontSize,
    color: colors.primary,
    fontWeight: typography.fontWeight.medium,
    marginLeft: spacing.xs,
  },
  
  title: {
    fontSize: typography.h3.fontSize,
    fontWeight: typography.h3.fontWeight,
    color: colors.neutral800,
  },
  
  placeholder: {
    width: 60,
  },
  
  summary: {
    backgroundColor: colors.white,
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral200,
  },
  
  summaryTitle: {
    fontSize: typography.h4.fontSize,
    fontWeight: typography.h4.fontWeight,
    color: colors.neutral800,
    marginBottom: spacing.xs,
  },
  
  summarySubtitle: {
    fontSize: typography.bodySmall.fontSize,
    color: colors.neutral600,
    marginBottom: spacing.md,
  },
  
  allocationSummary: {
    gap: spacing.sm,
  },
  
  jobSummaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  
  jobSummaryName: {
    fontSize: typography.bodySmall.fontSize,
    color: colors.neutral700,
    flex: 1,
  },
  
  jobSummaryAmount: {
    fontSize: typography.bodySmall.fontSize,
    fontWeight: typography.fontWeight.semibold,
    color: colors.primary,
  },
  
  itemsList: {
    flex: 1,
  },
  
  itemsListContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  
  lineItemCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    ...shadows.sm,
    borderWidth: 1,
    borderColor: colors.neutral200,
  },
  
  fullyAllocatedCard: {
    borderColor: colors.success,
    backgroundColor: `${colors.success}05`,
  },
  
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  
  itemInfo: {
    flex: 1,
    marginRight: spacing.md,
  },
  
  itemDescription: {
    fontSize: typography.body.fontSize,
    fontWeight: typography.fontWeight.medium,
    color: colors.neutral800,
    marginBottom: spacing.xs,
  },
  
  itemDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  
  itemQuantity: {
    fontSize: typography.bodySmall.fontSize,
    color: colors.neutral600,
  },
  
  itemPrice: {
    fontSize: typography.body.fontSize,
    fontWeight: typography.fontWeight.semibold,
    color: colors.primary,
  },
  
  categoryBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  allocationsSection: {
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.neutral100,
  },
  
  allocationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  
  allocationInfo: {
    flex: 1,
  },
  
  jobName: {
    fontSize: typography.bodySmall.fontSize,
    fontWeight: typography.fontWeight.medium,
    color: colors.neutral700,
  },
  
  allocationType: {
    fontSize: typography.bodySmall.fontSize,
    color: colors.neutral500,
  },
  
  allocationAmount: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  
  allocationAmountText: {
    fontSize: typography.bodySmall.fontSize,
    fontWeight: typography.fontWeight.semibold,
    color: colors.primary,
  },
  
  removeButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.error + '20',
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  itemStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.neutral100,
  },
  
  statusText: {
    fontSize: typography.bodySmall.fontSize,
    fontWeight: typography.fontWeight.medium,
  },
  
  footer: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.neutral200,
    gap: spacing.md,
  },
  
  cancelButton: {
    flex: 1,
  },
  
  saveButton: {
    flex: 2,
  },
});



