import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  RefreshControl,
  Dimensions,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Button } from '../components/ui/Button';
import { Icon } from '../components/ui/Icon';
import { 
  InsightsResponse, 
  ExpenseInsights, 
  InsightAlert,
  JobPerformanceInsight,
  CategoryInsight 
} from '../types/insights';
import { colors, typography, spacing, borderRadius, shadows, layout } from '../theme/tokens';
import analyticsService from '../services/analyticsService';

const { width: screenWidth } = Dimensions.get('window');

export const InsightsDashboardScreen: React.FC = () => {
  const navigation = useNavigation();
  const [insights, setInsights] = useState<InsightsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedTimeframe, setSelectedTimeframe] = useState<'week' | 'month' | 'quarter'>('month');

  useEffect(() => {
    loadInsights();
  }, [selectedTimeframe]);

  const loadInsights = async () => {
    try {
      setIsLoading(true);
      
      // For demo purposes, use mock data
      const response = analyticsService.getMockInsights();
      setInsights(response);
    } catch (error) {
      Alert.alert('Error', 'Failed to load insights. Please try again.');
      console.error('Failed to load insights:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadInsights();
    setIsRefreshing(false);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  const getHealthColor = (health: string) => {
    switch (health) {
      case 'excellent': return colors.success;
      case 'good': return colors.info;
      case 'fair': return colors.warning;
      case 'poor': return colors.error;
      default: return colors.neutral500;
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'low': return colors.success;
      case 'medium': return colors.warning;
      case 'high': return colors.error;
      default: return colors.neutral500;
    }
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Icon name="back" size={20} color={colors.primary} />
        <Text style={styles.backButtonText}>Back</Text>
      </TouchableOpacity>
      <Text style={styles.title}>Insights</Text>
      <TouchableOpacity
        style={styles.refreshButton}
        onPress={handleRefresh}
      >
        <Icon name="refresh" size={20} color={colors.primary} />
      </TouchableOpacity>
    </View>
  );

  const renderTimeframeSelector = () => (
    <View style={styles.timeframeSelector}>
      {(['week', 'month', 'quarter'] as const).map((timeframe) => (
        <TouchableOpacity
          key={timeframe}
          style={[
            styles.timeframeButton,
            selectedTimeframe === timeframe && styles.timeframeButtonActive
          ]}
          onPress={() => setSelectedTimeframe(timeframe)}
        >
          <Text style={[
            styles.timeframeButtonText,
            selectedTimeframe === timeframe && styles.timeframeButtonTextActive
          ]}>
            {timeframe.charAt(0).toUpperCase() + timeframe.slice(1)}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderOverviewCards = () => {
    if (!insights) return null;

    const { insights: data, summary } = insights;

    return (
      <View style={styles.overviewCards}>
        {/* Total Expenses Card */}
        <View style={[styles.overviewCard, { flex: 1 }]}>
          <View style={styles.cardHeader}>
            <Icon name="expense" size={20} color={colors.primary} />
            <Text style={styles.cardTitle}>Total Expenses</Text>
          </View>
          <Text style={styles.cardValue}>{formatCurrency(data.totalExpenses)}</Text>
          <Text style={styles.cardSubtitle}>{data.totalJobs} active jobs</Text>
        </View>

        {/* Average Profit Card */}
        <View style={[styles.overviewCard, { flex: 1, marginLeft: spacing.md }]}>
          <View style={styles.cardHeader}>
            <Icon name="profit" size={20} color={colors.success} />
            <Text style={styles.cardTitle}>Avg Profit</Text>
          </View>
          <Text style={[styles.cardValue, { color: colors.success }]}>
            {formatCurrency(data.averageJobProfit)}
          </Text>
          <View style={styles.trendIndicator}>
            <Icon 
              name={data.profitTrend === 'increasing' ? 'profit' : data.profitTrend === 'decreasing' ? 'warning' : 'info'} 
              size={12} 
              color={data.profitTrend === 'increasing' ? colors.success : data.profitTrend === 'decreasing' ? colors.error : colors.neutral500}
            />
            <Text style={[
              styles.trendText,
              { color: data.profitTrend === 'increasing' ? colors.success : data.profitTrend === 'decreasing' ? colors.error : colors.neutral500 }
            ]}>
              {data.profitTrend}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  const renderHealthScore = () => {
    if (!insights) return null;

    const { summary } = insights;
    const healthColor = getHealthColor(summary.overallHealth);

    return (
      <View style={styles.healthScoreCard}>
        <View style={styles.healthScoreHeader}>
          <Text style={styles.sectionTitle}>Business Health</Text>
          <View style={[styles.healthBadge, { backgroundColor: `${healthColor}20` }]}>
            <Text style={[styles.healthBadgeText, { color: healthColor }]}>
              {summary.overallHealth.toUpperCase()}
            </Text>
          </View>
        </View>
        
        <View style={styles.healthScoreContent}>
          <View style={styles.scoreCircle}>
            <Text style={[styles.scoreValue, { color: healthColor }]}>
              {summary.healthScore}
            </Text>
            <Text style={styles.scoreLabel}>Score</Text>
          </View>
          
          <View style={styles.healthMetrics}>
            <View style={styles.healthMetric}>
              <Text style={styles.metricLabel}>Key Findings</Text>
              <Text style={styles.metricValue}>{summary.keyFindings.length}</Text>
            </View>
            <View style={styles.healthMetric}>
              <Text style={styles.metricLabel}>Action Items</Text>
              <Text style={styles.metricValue}>{summary.actionItems.length}</Text>
            </View>
            <View style={styles.healthMetric}>
              <Text style={styles.metricLabel}>Risk Areas</Text>
              <Text style={[styles.metricValue, { color: colors.error }]}>
                {summary.riskAreas.length}
              </Text>
            </View>
          </View>
        </View>
      </View>
    );
  };

  const renderCategoryBreakdown = () => {
    if (!insights) return null;

    const categories = insights.insights.topExpenseCategories.slice(0, 4);

    return (
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Expense Categories</Text>
        
        <View style={styles.categoryList}>
          {categories.map((category, index) => (
            <View key={category.category} style={styles.categoryItem}>
              <View style={styles.categoryInfo}>
                <View style={[
                  styles.categoryIndicator,
                  { backgroundColor: getCategoryColor(category.category) }
                ]} />
                <Text style={styles.categoryName}>
                  {category.category.charAt(0).toUpperCase() + category.category.slice(1)}
                </Text>
              </View>
              
              <View style={styles.categoryStats}>
                <Text style={styles.categoryAmount}>
                  {formatCurrency(category.totalAmount)}
                </Text>
                <Text style={styles.categoryPercentage}>
                  {formatPercentage(category.percentage)}
                </Text>
              </View>
              
              <Icon 
                name={category.trend === 'up' ? 'profit' : category.trend === 'down' ? 'warning' : 'info'} 
                size={16} 
                color={category.trend === 'up' ? colors.success : category.trend === 'down' ? colors.error : colors.neutral500}
              />
            </View>
          ))}
        </View>
      </View>
    );
  };

  const renderJobPerformance = () => {
    if (!insights) return null;

    const topJobs = insights.insights.jobPerformance.slice(0, 3);

    return (
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Job Performance</Text>
        
        <View style={styles.jobList}>
          {topJobs.map((job) => (
            <TouchableOpacity key={job.jobId} style={styles.jobItem}>
              <View style={styles.jobHeader}>
                <View style={styles.jobInfo}>
                  <Text style={styles.jobName}>{job.jobName}</Text>
                  <Text style={styles.jobProgress}>
                    {job.completionPercentage.toFixed(0)}% complete
                  </Text>
                </View>
                
                <View style={[
                  styles.riskBadge,
                  { backgroundColor: `${getRiskColor(job.riskLevel)}20` }
                ]}>
                  <Text style={[
                    styles.riskBadgeText,
                    { color: getRiskColor(job.riskLevel) }
                  ]}>
                    {job.riskLevel.toUpperCase()}
                  </Text>
                </View>
              </View>
              
              <View style={styles.jobMetrics}>
                <View style={styles.jobMetric}>
                  <Text style={styles.metricLabel}>Spent</Text>
                  <Text style={styles.metricValue}>
                    {formatCurrency(job.totalExpenses)}
                  </Text>
                </View>
                <View style={styles.jobMetric}>
                  <Text style={styles.metricLabel}>Budget</Text>
                  <Text style={styles.metricValue}>
                    {formatCurrency(job.budgetedAmount)}
                  </Text>
                </View>
                <View style={styles.jobMetric}>
                  <Text style={styles.metricLabel}>Margin</Text>
                  <Text style={[
                    styles.metricValue,
                    { color: job.profitMargin > 15 ? colors.success : job.profitMargin > 5 ? colors.warning : colors.error }
                  ]}>
                    {formatPercentage(job.profitMargin)}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  };

  const renderAlerts = () => {
    if (!insights || insights.insights.alerts.length === 0) return null;

    const unreadAlerts = insights.insights.alerts.filter(alert => !alert.isRead);

    return (
      <View style={styles.sectionCard}>
        <View style={styles.alertsHeader}>
          <Text style={styles.sectionTitle}>Alerts</Text>
          <View style={styles.alertsBadge}>
            <Text style={styles.alertsBadgeText}>{unreadAlerts.length}</Text>
          </View>
        </View>
        
        <View style={styles.alertsList}>
          {unreadAlerts.slice(0, 3).map((alert) => (
            <TouchableOpacity key={alert.id} style={styles.alertItem}>
              <View style={styles.alertContent}>
                <View style={styles.alertHeader}>
                  <Icon 
                    name={alert.type === 'budget_warning' ? 'warning' : 'info'} 
                    size={16} 
                    color={alert.severity === 'high' ? colors.error : colors.warning}
                  />
                  <Text style={styles.alertTitle}>{alert.title}</Text>
                </View>
                <Text style={styles.alertMessage}>{alert.message}</Text>
              </View>
              
              <Icon name="more" size={16} color={colors.neutral400} />
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  };

  const getCategoryColor = (category: string): string => {
    const colors_map: Record<string, string> = {
      materials: colors.primary,
      labor: colors.success,
      equipment: colors.warning,
      permits: colors.info,
      fuel: colors.error,
      food: '#F59E0B',
      other: colors.neutral500
    };
    return colors_map[category] || colors.neutral500;
  };

  if (isLoading && !insights) {
    return (
      <SafeAreaView style={styles.container}>
        {renderHeader()}
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Analyzing expense data...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {renderHeader()}
      
      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            colors={[colors.primary]}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {renderTimeframeSelector()}
        {renderOverviewCards()}
        {renderHealthScore()}
        {renderCategoryBreakdown()}
        {renderJobPerformance()}
        {renderAlerts()}
        
        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <Button
            title="Export Report"
            variant="secondary"
            icon="attachment"
            onPress={() => Alert.alert('Export', 'Report export functionality would be implemented here')}
            style={styles.exportButton}
          />
          <Button
            title="View Details"
            icon="more"
            onPress={() => Alert.alert('Details', 'Detailed analytics view would open here')}
            style={styles.detailsButton}
          />
        </View>
      </ScrollView>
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
  
  refreshButton: {
    padding: spacing.sm,
  },
  
  content: {
    flex: 1,
  },
  
  contentContainer: {
    paddingBottom: spacing.xl,
  },
  
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  loadingText: {
    fontSize: typography.body.fontSize,
    color: colors.neutral600,
  },
  
  timeframeSelector: {
    flexDirection: 'row',
    marginHorizontal: spacing.lg,
    marginVertical: spacing.md,
    backgroundColor: colors.neutral100,
    borderRadius: borderRadius.lg,
    padding: spacing.xs,
  },
  
  timeframeButton: {
    flex: 1,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  
  timeframeButtonActive: {
    backgroundColor: colors.white,
    ...shadows.sm,
  },
  
  timeframeButtonText: {
    fontSize: typography.bodySmall.fontSize,
    fontWeight: typography.fontWeight.medium,
    color: colors.neutral600,
  },
  
  timeframeButtonTextActive: {
    color: colors.primary,
  },
  
  overviewCards: {
    flexDirection: 'row',
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  
  overviewCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    ...shadows.sm,
  },
  
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  
  cardTitle: {
    fontSize: typography.bodySmall.fontSize,
    fontWeight: typography.fontWeight.medium,
    color: colors.neutral600,
    marginLeft: spacing.sm,
  },
  
  cardValue: {
    fontSize: typography.h3.fontSize,
    fontWeight: typography.h3.fontWeight,
    color: colors.neutral800,
    marginBottom: spacing.xs,
  },
  
  cardSubtitle: {
    fontSize: typography.bodySmall.fontSize,
    color: colors.neutral500,
  },
  
  trendIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  trendText: {
    fontSize: typography.bodySmall.fontSize,
    fontWeight: typography.fontWeight.medium,
    marginLeft: spacing.xs,
    textTransform: 'capitalize',
  },
  
  sectionCard: {
    backgroundColor: colors.white,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    ...shadows.sm,
  },
  
  sectionTitle: {
    fontSize: typography.h4.fontSize,
    fontWeight: typography.h4.fontWeight,
    color: colors.neutral800,
    marginBottom: spacing.md,
  },
  
  healthScoreCard: {
    backgroundColor: colors.white,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    ...shadows.sm,
  },
  
  healthScoreHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  
  healthBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.md,
  },
  
  healthBadgeText: {
    fontSize: typography.bodySmall.fontSize,
    fontWeight: typography.fontWeight.semibold,
  },
  
  healthScoreContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  scoreCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.neutral50,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.lg,
  },
  
  scoreValue: {
    fontSize: typography.h2.fontSize,
    fontWeight: typography.h2.fontWeight,
  },
  
  scoreLabel: {
    fontSize: typography.bodySmall.fontSize,
    color: colors.neutral600,
  },
  
  healthMetrics: {
    flex: 1,
    gap: spacing.md,
  },
  
  healthMetric: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  
  metricLabel: {
    fontSize: typography.bodySmall.fontSize,
    color: colors.neutral600,
  },
  
  metricValue: {
    fontSize: typography.body.fontSize,
    fontWeight: typography.fontWeight.semibold,
    color: colors.neutral800,
  },
  
  categoryList: {
    gap: spacing.md,
  },
  
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  
  categoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  
  categoryIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: spacing.sm,
  },
  
  categoryName: {
    fontSize: typography.body.fontSize,
    color: colors.neutral700,
  },
  
  categoryStats: {
    alignItems: 'flex-end',
    marginRight: spacing.md,
  },
  
  categoryAmount: {
    fontSize: typography.body.fontSize,
    fontWeight: typography.fontWeight.semibold,
    color: colors.neutral800,
  },
  
  categoryPercentage: {
    fontSize: typography.bodySmall.fontSize,
    color: colors.neutral500,
  },
  
  jobList: {
    gap: spacing.md,
  },
  
  jobItem: {
    borderWidth: 1,
    borderColor: colors.neutral200,
    borderRadius: borderRadius.md,
    padding: spacing.md,
  },
  
  jobHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  
  jobInfo: {
    flex: 1,
  },
  
  jobName: {
    fontSize: typography.body.fontSize,
    fontWeight: typography.fontWeight.semibold,
    color: colors.neutral800,
    marginBottom: spacing.xs,
  },
  
  jobProgress: {
    fontSize: typography.bodySmall.fontSize,
    color: colors.neutral600,
  },
  
  riskBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  
  riskBadgeText: {
    fontSize: typography.bodySmall.fontSize,
    fontWeight: typography.fontWeight.semibold,
  },
  
  jobMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  
  jobMetric: {
    alignItems: 'center',
  },
  
  alertsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  
  alertsBadge: {
    backgroundColor: colors.error,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xs,
  },
  
  alertsBadgeText: {
    fontSize: typography.bodySmall.fontSize,
    fontWeight: typography.fontWeight.semibold,
    color: colors.white,
  },
  
  alertsList: {
    gap: spacing.sm,
  },
  
  alertItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral100,
  },
  
  alertContent: {
    flex: 1,
  },
  
  alertHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  
  alertTitle: {
    fontSize: typography.body.fontSize,
    fontWeight: typography.fontWeight.medium,
    color: colors.neutral800,
    marginLeft: spacing.sm,
  },
  
  alertMessage: {
    fontSize: typography.bodySmall.fontSize,
    color: colors.neutral600,
  },
  
  actionButtons: {
    flexDirection: 'row',
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
    gap: spacing.md,
  },
  
  exportButton: {
    flex: 1,
  },
  
  detailsButton: {
    flex: 1,
  },
});



