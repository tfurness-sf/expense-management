export interface Receipt {
  id: string;
  imageUri: string;
  extractedData: ExtractedReceiptData;
  originalText: string;
  confidence: number;
  createdAt: Date;
  expenseId?: string;
}

export interface ExtractedReceiptData {
  vendor?: string;
  total?: number;
  date?: Date;
  lineItems?: ReceiptLineItem[];
  address?: string;
  phone?: string;
  taxAmount?: number;
  subtotal?: number;
}

export interface ReceiptLineItem {
  id: string;
  description: string;
  quantity?: number;
  unitPrice?: number;
  totalPrice: number;
  category?: string;
  allocations?: LineItemAllocation[];
  isAllocated?: boolean;
}

export interface OCRResponse {
  success: boolean;
  extractedData: ExtractedReceiptData;
  originalText: string;
  confidence: number;
  error?: string;
}

export interface CameraResult {
  uri: string;
  width: number;
  height: number;
  type: 'image';
  cancelled: boolean;
}

export interface LineItemAllocation {
  jobId: string;
  jobName: string;
  allocationType: 'percentage' | 'quantity' | 'amount';
  value: number; // percentage (0-100), quantity, or dollar amount
  calculatedAmount: number; // final dollar amount for this allocation
}

export interface SplitExpenseRequest {
  receiptId: string;
  lineItems: ReceiptLineItem[];
  totalAllocations: JobAllocationSummary[];
  notes?: string;
}

export interface JobAllocationSummary {
  jobId: string;
  jobName: string;
  totalAmount: number;
  itemCount: number;
  items: {
    description: string;
    amount: number;
    allocationType: string;
    allocationValue: number;
  }[];
}

export enum ReceiptProcessingStatus {
  CAPTURING = 'capturing',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
  REVIEWING = 'reviewing',
  SPLITTING = 'splitting'
}
