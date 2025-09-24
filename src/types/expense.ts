export interface Expense {
  id: string;
  jobId: string;
  vendor: string;
  date: Date;
  amount: number;
  category: ExpenseCategory;
  notes?: string;
  receiptImageUri?: string;
  createdAt: Date;
  updatedAt: Date;
  userId: string;
  status: ExpenseStatus;
}

export enum ExpenseCategory {
  MATERIALS = 'materials',
  LABOR = 'labor',
  EQUIPMENT = 'equipment',
  PERMITS = 'permits',
  FUEL = 'fuel',
  FOOD = 'food',
  OTHER = 'other'
}

export enum ExpenseStatus {
  DRAFT = 'draft',
  SUBMITTED = 'submitted',
  APPROVED = 'approved',
  REJECTED = 'rejected'
}

export interface Job {
  id: string;
  name: string;
  address: string;
  status: JobStatus;
  budgetedAmount?: number;
  actualAmount: number;
  profitMargin: number;
}

export enum JobStatus {
  ACTIVE = 'active',
  COMPLETED = 'completed',
  ON_HOLD = 'on_hold',
  CANCELLED = 'cancelled'
}

export interface CreateExpenseRequest {
  jobId: string;
  vendor: string;
  date: Date;
  amount: number;
  category: ExpenseCategory;
  notes?: string;
}

export interface ProfitTrackerUpdate {
  jobId: string;
  previousActualAmount: number;
  newActualAmount: number;
  expenseAmount: number;
}



