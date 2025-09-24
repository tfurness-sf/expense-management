import AsyncStorage from '@react-native-async-storage/async-storage';
import { v4 as uuidv4 } from 'uuid';
import { Expense, CreateExpenseRequest, ExpenseStatus, Job, ProfitTrackerUpdate } from '../types/expense';

const EXPENSES_STORAGE_KEY = 'jobnimbus_expenses';
const JOBS_STORAGE_KEY = 'jobnimbus_jobs';

class ExpenseService {
  // Mock data for development - replace with actual API calls
  private mockJobs: Job[] = [
    {
      id: 'job-1',
      name: 'Smith Residence Roof Replacement',
      address: '123 Main St, Austin TX',
      status: 'active' as any,
      budgetedAmount: 15000,
      actualAmount: 8500,
      profitMargin: 43.3
    },
    {
      id: 'job-2', 
      name: 'Johnson Commercial Repair',
      address: '456 Business Blvd, Austin TX',
      status: 'active' as any,
      budgetedAmount: 25000,
      actualAmount: 12000,
      profitMargin: 52.0
    },
    {
      id: 'job-3',
      name: 'Davis Storm Damage',
      address: '789 Oak Ave, Austin TX', 
      status: 'active' as any,
      budgetedAmount: 8000,
      actualAmount: 4200,
      profitMargin: 47.5
    }
  ];

  async createExpense(request: CreateExpenseRequest): Promise<Expense> {
    try {
      const expense: Expense = {
        id: uuidv4(),
        jobId: request.jobId,
        vendor: request.vendor,
        date: request.date,
        amount: request.amount,
        category: request.category,
        notes: request.notes,
        createdAt: new Date(),
        updatedAt: new Date(),
        userId: 'current-user', // Replace with actual user ID
        status: ExpenseStatus.SUBMITTED
      };

      // Save expense to local storage
      const expenses = await this.getExpenses();
      expenses.push(expense);
      await AsyncStorage.setItem(EXPENSES_STORAGE_KEY, JSON.stringify(expenses));

      // Update profit tracker
      await this.updateProfitTracker({
        jobId: request.jobId,
        previousActualAmount: 0, // Will be calculated from existing expenses
        newActualAmount: request.amount,
        expenseAmount: request.amount
      });

      return expense;
    } catch (error) {
      throw new Error(`Failed to create expense: ${error}`);
    }
  }

  async getExpenses(): Promise<Expense[]> {
    try {
      const stored = await AsyncStorage.getItem(EXPENSES_STORAGE_KEY);
      if (!stored) return [];
      
      const expenses = JSON.parse(stored);
      return expenses.map((expense: any) => ({
        ...expense,
        date: new Date(expense.date),
        createdAt: new Date(expense.createdAt),
        updatedAt: new Date(expense.updatedAt)
      }));
    } catch (error) {
      console.error('Failed to get expenses:', error);
      return [];
    }
  }

  async getExpensesByJob(jobId: string): Promise<Expense[]> {
    const expenses = await this.getExpenses();
    return expenses.filter(expense => expense.jobId === jobId);
  }

  async getJobs(): Promise<Job[]> {
    try {
      // In production, this would be an API call to JobNimbus
      // For now, return mock data with updated actual amounts
      const expenses = await this.getExpenses();
      
      return this.mockJobs.map(job => {
        const jobExpenses = expenses.filter(expense => expense.jobId === job.id);
        const totalExpenses = jobExpenses.reduce((sum, expense) => sum + expense.amount, 0);
        const actualAmount = job.actualAmount + totalExpenses;
        const profitMargin = job.budgetedAmount 
          ? ((job.budgetedAmount - actualAmount) / job.budgetedAmount) * 100
          : 0;

        return {
          ...job,
          actualAmount,
          profitMargin: Math.round(profitMargin * 10) / 10
        };
      });
    } catch (error) {
      console.error('Failed to get jobs:', error);
      return this.mockJobs;
    }
  }

  async getJobById(jobId: string): Promise<Job | null> {
    const jobs = await this.getJobs();
    return jobs.find(job => job.id === jobId) || null;
  }

  private async updateProfitTracker(update: ProfitTrackerUpdate): Promise<void> {
    try {
      // In production, this would make an API call to update the Profit Tracker
      // For now, we'll just log the update
      console.log('Profit Tracker Update:', {
        jobId: update.jobId,
        expenseAmount: update.expenseAmount,
        message: `Added $${update.expenseAmount} expense to job ${update.jobId}`
      });

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));
    } catch (error) {
      console.error('Failed to update profit tracker:', error);
      throw error;
    }
  }

  async deleteExpense(expenseId: string): Promise<void> {
    try {
      const expenses = await this.getExpenses();
      const expense = expenses.find(e => e.id === expenseId);
      
      if (!expense) {
        throw new Error('Expense not found');
      }

      const filteredExpenses = expenses.filter(e => e.id !== expenseId);
      await AsyncStorage.setItem(EXPENSES_STORAGE_KEY, JSON.stringify(filteredExpenses));

      // Update profit tracker to remove the expense
      await this.updateProfitTracker({
        jobId: expense.jobId,
        previousActualAmount: expense.amount,
        newActualAmount: 0,
        expenseAmount: -expense.amount
      });
    } catch (error) {
      throw new Error(`Failed to delete expense: ${error}`);
    }
  }

  // Utility method to clear all data (for development)
  async clearAllData(): Promise<void> {
    await AsyncStorage.multiRemove([EXPENSES_STORAGE_KEY, JOBS_STORAGE_KEY]);
  }
}

export default new ExpenseService();



