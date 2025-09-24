import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { Button } from '../components/ui/Button';
import { ExpenseCard } from '../components/ExpenseCard';
import { Expense, Job } from '../types/expense';
import { colors, typography, spacing, layout } from '../theme/tokens';
import expenseService from '../services/expenseService';

interface RouteParams {
  jobId: string;
}

export const JobExpensesScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { jobId } = route.params as RouteParams;
  
  const [job, setJob] = useState<Job | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadData = async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      
      const [jobData, expensesData] = await Promise.all([
        expenseService.getJobById(jobId),
        expenseService.getExpensesByJob(jobId),
      ]);
      
      setJob(jobData);
      setExpenses(expensesData.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ));
    } catch (error) {
      console.error('Failed to load job expenses:', error);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [jobId]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [jobId])
  );

  const handleRefresh = () => {
    loadData(true);
  };

  const handleAddExpense = () => {
    navigation.navigate('AddExpense' as never);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getTotalExpenses = () => {
    return expenses.reduce((sum, expense) => sum + expense.amount, 0);
  };

  const renderExpenseItem = ({ item }: { item: Expense }) => (
    <ExpenseCard
      expense={item}
      job={job}
      onPress={() => {
        // Navigate to expense detail screen when implemented
        console.log('Expense tapped:', item.id);
      }}
    />
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyIcon}>📊</Text>
      <Text style={styles.emptyTitle}>No expenses yet</Text>
      <Text style={styles.emptyMessage}>
        Start tracking expenses for this job to monitor profitability in real-time.
      </Text>
      <Button
        title="Add First Expense"
        onPress={handleAddExpense}
        style={styles.emptyButton}
      />
    </View>
  );

  const renderJobHeader = () => {
    if (!job) return null;

    const totalExpenses = getTotalExpenses();
    const profitMargin = job.profitMargin;
    const isPositiveMargin = profitMargin >= 0;

    return (
      <View style={styles.jobHeader}>
        <View style={styles.jobInfo}>
          <Text style={styles.jobName}>{job.name}</Text>
          <Text style={styles.jobAddress}>{job.address}</Text>
        </View>
        
        <View style={styles.jobMetrics}>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Budget</Text>
            <Text style={styles.metricValue}>
              {job.budgetedAmount ? formatCurrency(job.budgetedAmount) : 'N/A'}
            </Text>
          </View>
          
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Total Spent</Text>
            <Text style={styles.metricValue}>
              {formatCurrency(job.actualAmount)}
            </Text>
          </View>
          
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Expenses</Text>
            <Text style={[styles.metricValue, styles.expenseAmount]}>
              {formatCurrency(totalExpenses)}
            </Text>
          </View>
        </View>
        
        <View style={[
          styles.profitCard,
          { backgroundColor: isPositiveMargin ? colors.success + '10' : colors.error + '10' }
        ]}>
          <Text style={styles.profitLabel}>Profit Margin</Text>
          <Text style={[
            styles.profitValue,
            { color: isPositiveMargin ? colors.success : colors.error }
          ]}>
            {profitMargin.toFixed(1)}%
          </Text>
        </View>
      </View>
    );
  };

  if (isLoading && !isRefreshing) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading expenses...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        
        <Text style={styles.title}>Job Expenses</Text>
        
        <Button
          title="+ Add"
          size="small"
          onPress={handleAddExpense}
          style={styles.addButton}
        />
      </View>

      <FlatList
        data={expenses}
        renderItem={renderExpenseItem}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderJobHeader}
        ListEmptyComponent={renderEmptyState}
        contentContainerStyle={[
          styles.listContent,
          expenses.length === 0 && styles.emptyListContent
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      />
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
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.md,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral200,
  },
  
  backButton: {
    paddingVertical: spacing.sm,
    paddingRight: spacing.md,
  },
  
  backButtonText: {
    fontSize: typography.body.fontSize,
    color: colors.primary,
    fontWeight: typography.fontWeight.medium,
  },
  
  title: {
    fontSize: typography.h3.fontSize,
    fontWeight: typography.h3.fontWeight,
    color: colors.neutral800,
    flex: 1,
    textAlign: 'center',
  },
  
  addButton: {
    minWidth: 60,
  },
  
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  loadingText: {
    fontSize: typography.body.fontSize,
    color: colors.neutral500,
  },
  
  listContent: {
    padding: layout.screenPadding,
  },
  
  emptyListContent: {
    flexGrow: 1,
  },
  
  jobHeader: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  
  jobInfo: {
    marginBottom: spacing.lg,
  },
  
  jobName: {
    fontSize: typography.h2.fontSize,
    fontWeight: typography.h2.fontWeight,
    color: colors.neutral800,
    marginBottom: spacing.xs,
  },
  
  jobAddress: {
    fontSize: typography.body.fontSize,
    color: colors.neutral600,
  },
  
  jobMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  
  metricCard: {
    flex: 1,
    backgroundColor: colors.neutral50,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    alignItems: 'center',
  },
  
  metricLabel: {
    fontSize: typography.bodySmall.fontSize,
    color: colors.neutral500,
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  
  metricValue: {
    fontSize: typography.body.fontSize,
    fontWeight: typography.fontWeight.semibold,
    color: colors.neutral800,
    textAlign: 'center',
  },
  
  expenseAmount: {
    color: colors.primary,
  },
  
  profitCard: {
    borderRadius: borderRadius.md,
    padding: spacing.md,
    alignItems: 'center',
  },
  
  profitLabel: {
    fontSize: typography.body.fontSize,
    color: colors.neutral700,
    marginBottom: spacing.xs,
  },
  
  profitValue: {
    fontSize: typography.amountMedium.fontSize,
    fontWeight: typography.amountMedium.fontWeight,
    fontFamily: typography.amountMedium.fontFamily,
  },
  
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  
  emptyIcon: {
    fontSize: 64,
    marginBottom: spacing.lg,
  },
  
  emptyTitle: {
    fontSize: typography.h2.fontSize,
    fontWeight: typography.h2.fontWeight,
    color: colors.neutral800,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  
  emptyMessage: {
    fontSize: typography.body.fontSize,
    color: colors.neutral600,
    textAlign: 'center',
    lineHeight: typography.body.lineHeight,
    marginBottom: spacing.xl,
  },
  
  emptyButton: {
    minWidth: 200,
  },
});



