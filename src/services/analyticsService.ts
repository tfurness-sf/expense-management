import { 
  ExpenseInsights, 
  CategoryInsight, 
  JobPerformanceInsight, 
  SpendingPattern, 
  InsightAlert, 
  ProfitTrendData,
  VendorInsight,
  BudgetForecast,
  InsightsRequest,
  InsightsResponse,
  ChartData,
  InsightSummary
} from '../types/insights';
import { Expense, Job } from '../types/expense';
import expenseService from './expenseService';

class AnalyticsService {
  async getInsights(request: InsightsRequest): Promise<InsightsResponse> {
    try {
      // In production, this would call backend analytics APIs
      const expenses = await expenseService.getExpenses();
      const jobs = await expenseService.getJobs();
      
      const insights = await this.generateInsights(expenses, jobs, request);
      const charts = await this.generateCharts(expenses, jobs, request);
      const summary = await this.generateSummary(insights);
      
      return {
        insights,
        charts,
        summary,
        generatedAt: new Date()
      };
    } catch (error) {
      console.error('Failed to generate insights:', error);
      throw new Error('Unable to generate insights. Please try again.');
    }
  }

  private async generateInsights(
    expenses: Expense[], 
    jobs: Job[], 
    request: InsightsRequest
  ): Promise<ExpenseInsights> {
    // Filter data based on timeframe and filters
    const filteredExpenses = this.filterExpenses(expenses, request);
    const filteredJobs = this.filterJobs(jobs, request);

    const totalExpenses = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    const totalJobs = filteredJobs.length;
    const averageJobProfit = this.calculateAverageJobProfit(filteredJobs);
    const profitTrend = this.calculateProfitTrend(filteredJobs);

    return {
      totalExpenses,
      totalJobs,
      averageJobProfit,
      profitTrend,
      topExpenseCategories: this.analyzeCategories(filteredExpenses),
      jobPerformance: this.analyzeJobPerformance(filteredJobs, filteredExpenses),
      spendingPatterns: this.detectSpendingPatterns(filteredExpenses),
      alerts: await this.generateAlerts(filteredExpenses, filteredJobs),
      timeframe: request.timeframe
    };
  }

  private filterExpenses(expenses: Expense[], request: InsightsRequest): Expense[] {
    return expenses.filter(expense => {
      // Filter by date range
      const expenseDate = expense.date;
      if (expenseDate < request.timeframe.startDate || expenseDate > request.timeframe.endDate) {
        return false;
      }

      // Filter by job IDs if specified
      if (request.jobIds && !request.jobIds.includes(expense.jobId)) {
        return false;
      }

      // Filter by categories if specified
      if (request.categories && !request.categories.includes(expense.category)) {
        return false;
      }

      // Filter by vendors if specified
      if (request.vendors && !request.vendors.includes(expense.vendor)) {
        return false;
      }

      return true;
    });
  }

  private filterJobs(jobs: Job[], request: InsightsRequest): Job[] {
    if (request.jobIds) {
      return jobs.filter(job => request.jobIds!.includes(job.id));
    }
    return jobs;
  }

  private calculateAverageJobProfit(jobs: Job[]): number {
    if (jobs.length === 0) return 0;
    const totalProfit = jobs.reduce((sum, job) => sum + (job.budget - job.totalExpenses), 0);
    return totalProfit / jobs.length;
  }

  private calculateProfitTrend(jobs: Job[]): 'increasing' | 'decreasing' | 'stable' {
    // Simplified trend calculation - in production would use more sophisticated analysis
    const recentJobs = jobs.slice(-5); // Last 5 jobs
    const olderJobs = jobs.slice(-10, -5); // Previous 5 jobs

    if (recentJobs.length === 0 || olderJobs.length === 0) return 'stable';

    const recentAvgProfit = this.calculateAverageJobProfit(recentJobs);
    const olderAvgProfit = this.calculateAverageJobProfit(olderJobs);

    const changePercent = ((recentAvgProfit - olderAvgProfit) / olderAvgProfit) * 100;

    if (changePercent > 5) return 'increasing';
    if (changePercent < -5) return 'decreasing';
    return 'stable';
  }

  private analyzeCategories(expenses: Expense[]): CategoryInsight[] {
    const categoryMap = new Map<string, { total: number; count: number; jobIds: Set<string> }>();

    expenses.forEach(expense => {
      const existing = categoryMap.get(expense.category);
      if (existing) {
        existing.total += expense.amount;
        existing.count += 1;
        existing.jobIds.add(expense.jobId);
      } else {
        categoryMap.set(expense.category, {
          total: expense.amount,
          count: 1,
          jobIds: new Set([expense.jobId])
        });
      }
    });

    const totalAmount = expenses.reduce((sum, exp) => sum + exp.amount, 0);

    return Array.from(categoryMap.entries())
      .map(([category, data]) => ({
        category,
        totalAmount: data.total,
        percentage: (data.total / totalAmount) * 100,
        trend: this.calculateCategoryTrend(category, expenses),
        averagePerJob: data.total / data.jobIds.size,
        jobCount: data.jobIds.size
      }))
      .sort((a, b) => b.totalAmount - a.totalAmount);
  }

  private calculateCategoryTrend(category: string, expenses: Expense[]): 'up' | 'down' | 'stable' {
    // Simplified trend calculation
    const categoryExpenses = expenses.filter(exp => exp.category === category);
    const midpoint = Math.floor(categoryExpenses.length / 2);
    
    if (midpoint === 0) return 'stable';

    const recentTotal = categoryExpenses.slice(midpoint).reduce((sum, exp) => sum + exp.amount, 0);
    const olderTotal = categoryExpenses.slice(0, midpoint).reduce((sum, exp) => sum + exp.amount, 0);

    if (recentTotal > olderTotal * 1.1) return 'up';
    if (recentTotal < olderTotal * 0.9) return 'down';
    return 'stable';
  }

  private analyzeJobPerformance(jobs: Job[], expenses: Expense[]): JobPerformanceInsight[] {
    return jobs.map(job => {
      const jobExpenses = expenses.filter(exp => exp.jobId === job.id);
      const totalExpenses = jobExpenses.reduce((sum, exp) => sum + exp.amount, 0);
      const profitMargin = ((job.budget - totalExpenses) / job.budget) * 100;
      
      // Calculate category breakdowns
      const materialsSpent = jobExpenses
        .filter(exp => exp.category === 'materials')
        .reduce((sum, exp) => sum + exp.amount, 0);
      
      const laborCosts = jobExpenses
        .filter(exp => exp.category === 'labor')
        .reduce((sum, exp) => sum + exp.amount, 0);
      
      const equipmentCosts = jobExpenses
        .filter(exp => exp.category === 'equipment')
        .reduce((sum, exp) => sum + exp.amount, 0);
      
      const otherExpenses = totalExpenses - materialsSpent - laborCosts - equipmentCosts;

      return {
        jobId: job.id,
        jobName: job.name,
        totalExpenses,
        budgetedAmount: job.budget,
        profitMargin,
        profitMarginTrend: this.calculateJobProfitTrend(job.id, expenses),
        completionPercentage: this.estimateCompletionPercentage(job, totalExpenses),
        projectedFinalCost: this.projectFinalCost(job, totalExpenses),
        riskLevel: this.assessJobRisk(job, totalExpenses, profitMargin),
        keyMetrics: {
          materialsSpent,
          laborCosts,
          equipmentCosts,
          otherExpenses
        }
      };
    });
  }

  private calculateJobProfitTrend(jobId: string, expenses: Expense[]): 'improving' | 'declining' | 'stable' {
    // Simplified implementation - would use more sophisticated analysis in production
    return 'stable';
  }

  private estimateCompletionPercentage(job: Job, totalExpenses: number): number {
    // Estimate based on expense ratio (simplified)
    const ratio = totalExpenses / job.budget;
    return Math.min(Math.max(ratio * 100, 0), 100);
  }

  private projectFinalCost(job: Job, currentExpenses: number): number {
    // Simple projection based on current burn rate
    const completionPercent = this.estimateCompletionPercentage(job, currentExpenses);
    if (completionPercent === 0) return job.budget;
    
    return (currentExpenses / completionPercent) * 100;
  }

  private assessJobRisk(job: Job, totalExpenses: number, profitMargin: number): 'low' | 'medium' | 'high' {
    if (profitMargin < 5) return 'high';
    if (profitMargin < 15) return 'medium';
    return 'low';
  }

  private detectSpendingPatterns(expenses: Expense[]): SpendingPattern[] {
    const patterns: SpendingPattern[] = [];

    // Detect budget overruns
    const budgetOverrunPattern = this.detectBudgetOverruns(expenses);
    if (budgetOverrunPattern) patterns.push(budgetOverrunPattern);

    // Detect vendor concentration
    const vendorPattern = this.detectVendorConcentration(expenses);
    if (vendorPattern) patterns.push(vendorPattern);

    // Detect category spikes
    const categorySpikes = this.detectCategorySpikes(expenses);
    patterns.push(...categorySpikes);

    return patterns;
  }

  private detectBudgetOverruns(expenses: Expense[]): SpendingPattern | null {
    // Simplified detection logic
    const jobExpenseMap = new Map<string, number>();
    expenses.forEach(exp => {
      jobExpenseMap.set(exp.jobId, (jobExpenseMap.get(exp.jobId) || 0) + exp.amount);
    });

    // In production, would compare against actual job budgets
    const overrunJobs = Array.from(jobExpenseMap.entries())
      .filter(([_, amount]) => amount > 50000) // Simplified threshold
      .map(([jobId]) => jobId);

    if (overrunJobs.length > 0) {
      return {
        pattern: 'budget-overrun',
        description: `${overrunJobs.length} job(s) showing potential budget concerns`,
        impact: 'negative',
        confidence: 75,
        recommendation: 'Review job budgets and implement tighter expense controls',
        affectedJobs: overrunJobs,
        timeDetected: new Date()
      };
    }

    return null;
  }

  private detectVendorConcentration(expenses: Expense[]): SpendingPattern | null {
    const vendorMap = new Map<string, number>();
    expenses.forEach(exp => {
      vendorMap.set(exp.vendor, (vendorMap.get(exp.vendor) || 0) + exp.amount);
    });

    const totalSpending = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const topVendor = Array.from(vendorMap.entries())
      .sort(([,a], [,b]) => b - a)[0];

    if (topVendor && (topVendor[1] / totalSpending) > 0.4) {
      return {
        pattern: 'vendor-specific',
        description: `High concentration of spending with ${topVendor[0]} (${((topVendor[1] / totalSpending) * 100).toFixed(1)}%)`,
        impact: 'neutral',
        confidence: 85,
        recommendation: 'Consider diversifying vendors to reduce dependency risk',
        affectedJobs: [], // Would populate with actual affected jobs
        timeDetected: new Date()
      };
    }

    return null;
  }

  private detectCategorySpikes(expenses: Expense[]): SpendingPattern[] {
    // Simplified spike detection
    return [];
  }

  private async generateAlerts(expenses: Expense[], jobs: Job[]): Promise<InsightAlert[]> {
    const alerts: InsightAlert[] = [];

    // Budget warning alerts
    jobs.forEach(job => {
      const jobExpenses = expenses.filter(exp => exp.jobId === job.id);
      const totalSpent = jobExpenses.reduce((sum, exp) => sum + exp.amount, 0);
      const budgetUsed = (totalSpent / job.budget) * 100;

      if (budgetUsed > 90) {
        alerts.push({
          id: `budget-${job.id}-${Date.now()}`,
          type: 'budget_warning',
          severity: 'high',
          title: 'Budget Alert',
          message: `${job.name} has used ${budgetUsed.toFixed(1)}% of its budget`,
          jobId: job.id,
          actionRequired: true,
          suggestedActions: [
            'Review remaining work scope',
            'Consider budget adjustment',
            'Implement stricter expense controls'
          ],
          createdAt: new Date(),
          isRead: false
        });
      }
    });

    return alerts;
  }

  private async generateCharts(expenses: Expense[], jobs: Job[], request: InsightsRequest): Promise<ChartData[]> {
    const charts: ChartData[] = [];

    // Expense by Category Chart
    const categoryData = this.analyzeCategories(expenses);
    charts.push({
      id: 'expense-by-category',
      type: 'pie',
      title: 'Expenses by Category',
      data: categoryData.map(cat => ({
        name: cat.category,
        value: cat.totalAmount,
        percentage: cat.percentage
      })),
      config: {
        colors: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'],
        showLegend: true
      }
    });

    // Job Performance Chart
    const jobPerformance = this.analyzeJobPerformance(jobs, expenses);
    charts.push({
      id: 'job-performance',
      type: 'bar',
      title: 'Job Profit Margins',
      data: jobPerformance.map(job => ({
        name: job.jobName,
        profitMargin: job.profitMargin,
        totalExpenses: job.totalExpenses,
        budget: job.budgetedAmount
      })),
      config: {
        xAxis: 'name',
        yAxis: 'profitMargin',
        colors: ['#10B981'],
        showGrid: true
      }
    });

    // Spending Trend Chart (simplified)
    const monthlySpending = this.calculateMonthlySpending(expenses);
    charts.push({
      id: 'spending-trend',
      type: 'line',
      title: 'Monthly Spending Trend',
      data: monthlySpending,
      config: {
        xAxis: 'month',
        yAxis: 'amount',
        colors: ['#3B82F6'],
        showGrid: true
      }
    });

    return charts;
  }

  private calculateMonthlySpending(expenses: Expense[]): any[] {
    const monthlyMap = new Map<string, number>();
    
    expenses.forEach(expense => {
      const monthKey = expense.date.toISOString().substring(0, 7); // YYYY-MM
      monthlyMap.set(monthKey, (monthlyMap.get(monthKey) || 0) + expense.amount);
    });

    return Array.from(monthlyMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, amount]) => ({
        month: new Date(month + '-01').toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        amount
      }));
  }

  private async generateSummary(insights: ExpenseInsights): Promise<InsightSummary> {
    const keyFindings = [
      `Total expenses: ${this.formatCurrency(insights.totalExpenses)} across ${insights.totalJobs} jobs`,
      `Average job profit: ${this.formatCurrency(insights.averageJobProfit)}`,
      `Top expense category: ${insights.topExpenseCategories[0]?.category || 'N/A'} (${insights.topExpenseCategories[0]?.percentage.toFixed(1) || 0}%)`
    ];

    const actionItems = [
      'Review high-risk jobs for budget adjustments',
      'Optimize spending in top expense categories',
      'Implement automated alerts for budget thresholds'
    ];

    const riskAreas = insights.alerts
      .filter(alert => alert.severity === 'high' || alert.severity === 'critical')
      .map(alert => alert.title);

    const opportunities = [
      'Negotiate better rates with top vendors',
      'Standardize materials across similar jobs',
      'Implement bulk purchasing for common items'
    ];

    // Calculate overall health score
    const healthScore = this.calculateHealthScore(insights);
    const overallHealth = this.getHealthRating(healthScore);

    return {
      keyFindings,
      actionItems,
      riskAreas,
      opportunities,
      overallHealth,
      healthScore
    };
  }

  private calculateHealthScore(insights: ExpenseInsights): number {
    let score = 100;

    // Deduct points for high-severity alerts
    const criticalAlerts = insights.alerts.filter(a => a.severity === 'critical').length;
    const highAlerts = insights.alerts.filter(a => a.severity === 'high').length;
    
    score -= criticalAlerts * 20;
    score -= highAlerts * 10;

    // Adjust for profit trend
    if (insights.profitTrend === 'decreasing') score -= 15;
    if (insights.profitTrend === 'increasing') score += 5;

    // Adjust for job performance
    const highRiskJobs = insights.jobPerformance.filter(j => j.riskLevel === 'high').length;
    score -= highRiskJobs * 5;

    return Math.max(0, Math.min(100, score));
  }

  private getHealthRating(score: number): 'excellent' | 'good' | 'fair' | 'poor' {
    if (score >= 90) return 'excellent';
    if (score >= 75) return 'good';
    if (score >= 60) return 'fair';
    return 'poor';
  }

  private formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  }

  // Mock data generation for demo purposes
  getMockInsights(): InsightsResponse {
    const mockInsights: ExpenseInsights = {
      totalExpenses: 127450,
      totalJobs: 8,
      averageJobProfit: 15750,
      profitTrend: 'increasing',
      topExpenseCategories: [
        {
          category: 'materials',
          totalAmount: 76470,
          percentage: 60.0,
          trend: 'up',
          averagePerJob: 9558.75,
          jobCount: 8
        },
        {
          category: 'labor',
          totalAmount: 31862,
          percentage: 25.0,
          trend: 'stable',
          averagePerJob: 3982.75,
          jobCount: 8
        },
        {
          category: 'equipment',
          totalAmount: 12745,
          percentage: 10.0,
          trend: 'down',
          averagePerJob: 1593.13,
          jobCount: 8
        },
        {
          category: 'permits',
          totalAmount: 6373,
          percentage: 5.0,
          trend: 'stable',
          averagePerJob: 796.63,
          jobCount: 8
        }
      ],
      jobPerformance: [
        {
          jobId: 'job-1',
          jobName: 'Smith Residence',
          totalExpenses: 23500,
          budgetedAmount: 28000,
          profitMargin: 16.1,
          profitMarginTrend: 'improving',
          completionPercentage: 85,
          projectedFinalCost: 27647,
          riskLevel: 'low',
          keyMetrics: {
            materialsSpent: 14100,
            laborCosts: 7050,
            equipmentCosts: 1880,
            otherExpenses: 470
          }
        },
        {
          jobId: 'job-2',
          jobName: 'Johnson Commercial',
          totalExpenses: 45200,
          budgetedAmount: 50000,
          profitMargin: 9.6,
          profitMarginTrend: 'stable',
          completionPercentage: 92,
          projectedFinalCost: 49130,
          riskLevel: 'medium',
          keyMetrics: {
            materialsSpent: 27120,
            laborCosts: 13560,
            equipmentCosts: 3616,
            otherExpenses: 904
          }
        }
      ],
      spendingPatterns: [
        {
          pattern: 'vendor-specific',
          description: 'High concentration with Home Depot (42% of materials)',
          impact: 'neutral',
          confidence: 85,
          recommendation: 'Consider diversifying material suppliers',
          affectedJobs: ['job-1', 'job-2', 'job-3'],
          timeDetected: new Date()
        }
      ],
      alerts: [
        {
          id: 'alert-1',
          type: 'budget_warning',
          severity: 'medium',
          title: 'Budget Alert',
          message: 'Davis Storm Damage has used 87% of its budget',
          jobId: 'job-3',
          actionRequired: true,
          suggestedActions: [
            'Review remaining scope',
            'Consider budget adjustment',
            'Implement expense controls'
          ],
          createdAt: new Date(),
          isRead: false
        }
      ],
      timeframe: {
        period: 'month',
        startDate: new Date(2024, 0, 1),
        endDate: new Date(2024, 0, 31)
      }
    };

    const mockCharts: ChartData[] = [
      {
        id: 'expense-by-category',
        type: 'pie',
        title: 'Expenses by Category',
        data: mockInsights.topExpenseCategories.map(cat => ({
          name: cat.category,
          value: cat.totalAmount,
          percentage: cat.percentage
        })),
        config: {
          colors: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444'],
          showLegend: true
        }
      },
      {
        id: 'profit-trend',
        type: 'line',
        title: 'Monthly Profit Trend',
        data: [
          { month: 'Oct 2023', profit: 12500 },
          { month: 'Nov 2023', profit: 14200 },
          { month: 'Dec 2023', profit: 13800 },
          { month: 'Jan 2024', profit: 15750 }
        ],
        config: {
          xAxis: 'month',
          yAxis: 'profit',
          colors: ['#10B981'],
          showGrid: true
        }
      }
    ];

    const mockSummary: InsightSummary = {
      keyFindings: [
        'Total expenses: $127,450 across 8 jobs',
        'Average job profit: $15,750 (18.2% margin)',
        'Materials represent 60% of all expenses'
      ],
      actionItems: [
        'Review Davis Storm Damage budget (87% used)',
        'Diversify material suppliers beyond Home Depot',
        'Implement automated budget alerts'
      ],
      riskAreas: [
        'Johnson Commercial showing declining margins',
        'Equipment costs trending upward'
      ],
      opportunities: [
        'Negotiate volume discounts with top vendors',
        'Standardize materials across similar projects',
        'Implement predictive budgeting'
      ],
      overallHealth: 'good',
      healthScore: 82
    };

    return {
      insights: mockInsights,
      charts: mockCharts,
      summary: mockSummary,
      generatedAt: new Date()
    };
  }
}

export default new AnalyticsService();



