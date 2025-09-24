export interface ExpenseInsights {
  totalExpenses: number;
  totalJobs: number;
  averageJobProfit: number;
  profitTrend: 'increasing' | 'decreasing' | 'stable';
  topExpenseCategories: CategoryInsight[];
  jobPerformance: JobPerformanceInsight[];
  spendingPatterns: SpendingPattern[];
  alerts: InsightAlert[];
  timeframe: InsightTimeframe;
}

export interface CategoryInsight {
  category: string;
  totalAmount: number;
  percentage: number;
  trend: 'up' | 'down' | 'stable';
  averagePerJob: number;
  jobCount: number;
}

export interface JobPerformanceInsight {
  jobId: string;
  jobName: string;
  totalExpenses: number;
  budgetedAmount: number;
  profitMargin: number;
  profitMarginTrend: 'improving' | 'declining' | 'stable';
  completionPercentage: number;
  projectedFinalCost: number;
  riskLevel: 'low' | 'medium' | 'high';
  keyMetrics: {
    materialsSpent: number;
    laborCosts: number;
    equipmentCosts: number;
    otherExpenses: number;
  };
}

export interface SpendingPattern {
  pattern: 'seasonal' | 'weekly' | 'vendor-specific' | 'category-spike' | 'budget-overrun';
  description: string;
  impact: 'positive' | 'negative' | 'neutral';
  confidence: number; // 0-100
  recommendation: string;
  affectedJobs: string[];
  timeDetected: Date;
}

export interface InsightAlert {
  id: string;
  type: 'budget_warning' | 'profit_decline' | 'unusual_spending' | 'vendor_price_change' | 'category_trend';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  message: string;
  jobId?: string;
  category?: string;
  vendor?: string;
  actionRequired: boolean;
  suggestedActions: string[];
  createdAt: Date;
  isRead: boolean;
}

export interface InsightTimeframe {
  period: 'week' | 'month' | 'quarter' | 'year' | 'custom';
  startDate: Date;
  endDate: Date;
  comparisonPeriod?: {
    startDate: Date;
    endDate: Date;
  };
}

export interface ProfitTrendData {
  date: Date;
  totalRevenue: number;
  totalExpenses: number;
  netProfit: number;
  profitMargin: number;
  jobsCompleted: number;
}

export interface VendorInsight {
  vendorName: string;
  totalSpent: number;
  transactionCount: number;
  averageTransactionSize: number;
  priceStability: 'stable' | 'increasing' | 'decreasing' | 'volatile';
  reliabilityScore: number; // 0-100
  recommendedActions: string[];
  topCategories: {
    category: string;
    amount: number;
    percentage: number;
  }[];
}

export interface BudgetForecast {
  jobId: string;
  currentSpent: number;
  projectedTotal: number;
  budgetedAmount: number;
  variancePercentage: number;
  projectedCompletionDate: Date;
  confidenceLevel: number;
  riskFactors: string[];
  recommendations: string[];
}

export interface ExpenseEfficiencyMetric {
  metric: 'cost_per_square_foot' | 'material_waste_ratio' | 'labor_efficiency' | 'equipment_utilization';
  value: number;
  unit: string;
  benchmark: number;
  performance: 'above_benchmark' | 'at_benchmark' | 'below_benchmark';
  trend: 'improving' | 'declining' | 'stable';
  impactOnProfit: number;
}

export interface SeasonalTrend {
  season: 'spring' | 'summer' | 'fall' | 'winter';
  averageExpenses: number;
  peakCategories: string[];
  profitabilityIndex: number;
  recommendedPreparations: string[];
}

export interface InsightsRequest {
  timeframe: InsightTimeframe;
  jobIds?: string[];
  categories?: string[];
  vendors?: string[];
  includeForecasts?: boolean;
  includeAlerts?: boolean;
  includeComparisons?: boolean;
}

export interface InsightsResponse {
  insights: ExpenseInsights;
  charts: ChartData[];
  summary: InsightSummary;
  generatedAt: Date;
}

export interface ChartData {
  id: string;
  type: 'line' | 'bar' | 'pie' | 'area' | 'scatter';
  title: string;
  data: any[]; // Chart-specific data format
  config: {
    xAxis?: string;
    yAxis?: string;
    colors?: string[];
    showLegend?: boolean;
    showGrid?: boolean;
  };
}

export interface InsightSummary {
  keyFindings: string[];
  actionItems: string[];
  riskAreas: string[];
  opportunities: string[];
  overallHealth: 'excellent' | 'good' | 'fair' | 'poor';
  healthScore: number; // 0-100
}



