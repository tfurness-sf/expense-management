import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  SafeAreaView,
  TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { CategoryPicker } from '../components/ui/CategoryPicker';
import { JobPicker } from '../components/ui/JobPicker';
import { ReceiptCamera } from '../components/ReceiptCamera';
import { ExpenseCategory, Job, CreateExpenseRequest } from '../types/expense';
import { colors, typography, spacing, layout, borderRadius, shadows } from '../theme/tokens';
import expenseService from '../services/expenseService';
import ocrService from '../services/ocrService';
import { Icon } from '../components/ui/Icon';

interface FormData {
  vendor: string;
  amount: string;
  category?: ExpenseCategory;
  jobId?: string;
  notes: string;
  date: Date;
}

interface FormErrors {
  vendor?: string;
  amount?: string;
  category?: string;
  jobId?: string;
}

export const AddExpenseScreen: React.FC = () => {
  const navigation = useNavigation();
  const [isLoading, setIsLoading] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [isProcessingReceipt, setIsProcessingReceipt] = useState(false);
  
  const [formData, setFormData] = useState<FormData>({
    vendor: '',
    amount: '',
    notes: '',
    date: new Date(),
  });
  
  const [errors, setErrors] = useState<FormErrors>({});

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};
    
    if (!formData.vendor.trim()) {
      newErrors.vendor = 'Vendor name is required';
    }
    
    if (!formData.amount.trim()) {
      newErrors.amount = 'Amount is required';
    } else {
      const amount = parseFloat(formData.amount);
      if (isNaN(amount) || amount <= 0) {
        newErrors.amount = 'Please enter a valid amount';
      }
    }
    
    if (!formData.category) {
      newErrors.category = 'Please select a category';
    }
    
    if (!formData.jobId) {
      newErrors.jobId = 'Please select a job';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }
    
    setIsLoading(true);
    
    try {
      const request: CreateExpenseRequest = {
        vendor: formData.vendor.trim(),
        amount: parseFloat(formData.amount),
        category: formData.category!,
        jobId: formData.jobId!,
        notes: formData.notes.trim() || undefined,
        date: formData.date,
      };
      
      await expenseService.createExpense(request);
      
      Alert.alert(
        'Success',
        'Expense added successfully',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      Alert.alert(
        'Error',
        'Failed to add expense. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleJobSelect = (job: Job) => {
    setFormData(prev => ({ ...prev, jobId: job.id }));
    if (errors.jobId) {
      setErrors(prev => ({ ...prev, jobId: undefined }));
    }
  };

  const handleCategorySelect = (category: ExpenseCategory) => {
    setFormData(prev => ({ ...prev, category }));
    if (errors.category) {
      setErrors(prev => ({ ...prev, category: undefined }));
    }
  };

  const formatAmountInput = (text: string) => {
    // Remove any non-numeric characters except decimal point
    const cleaned = text.replace(/[^0-9.]/g, '');
    
    // Ensure only one decimal point
    const parts = cleaned.split('.');
    if (parts.length > 2) {
      return parts[0] + '.' + parts.slice(1).join('');
    }
    
    // Limit decimal places to 2
    if (parts[1] && parts[1].length > 2) {
      return parts[0] + '.' + parts[1].substring(0, 2);
    }
    
    return cleaned;
  };

  const handleAmountChange = (text: string) => {
    const formatted = formatAmountInput(text);
    setFormData(prev => ({ ...prev, amount: formatted }));
    
    if (errors.amount && formatted) {
      setErrors(prev => ({ ...prev, amount: undefined }));
    }
  };

  const handleVendorChange = (text: string) => {
    setFormData(prev => ({ ...prev, vendor: text }));
    
    if (errors.vendor && text.trim()) {
      setErrors(prev => ({ ...prev, vendor: undefined }));
    }
  };

  const handleCameraCapture = async (imageUri: string) => {
    setIsProcessingReceipt(true);
    
    try {
      const ocrResult = await ocrService.processReceiptImage(imageUri);
      
      if (ocrResult.success) {
        // Navigate to receipt review screen
        navigation.navigate('ReceiptReview' as never, {
          imageUri,
          extractedData: ocrResult.extractedData,
          originalText: ocrResult.originalText,
          confidence: ocrResult.confidence,
        } as never);
      } else {
        Alert.alert(
          'OCR Processing Failed',
          ocrResult.error || 'Unable to extract text from receipt. You can still enter details manually.',
          [
            { text: 'Manual Entry', style: 'default' },
            { text: 'Retry Photo', onPress: () => setShowCamera(true) }
          ]
        );
      }
    } catch (error) {
      console.error('Receipt processing error:', error);
      Alert.alert(
        'Processing Error',
        'Unable to process receipt. Please enter details manually.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsProcessingReceipt(false);
    }
  };

  const handleScanReceipt = () => {
    setShowCamera(true);
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoid}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <Text style={styles.title}>Add Expense</Text>
            <Text style={styles.subtitle}>
              Track expenses and update job profitability
            </Text>
          </View>

          {/* Receipt Capture Options */}
          <View style={styles.captureOptions}>
            <TouchableOpacity
              style={styles.scanReceiptButton}
              onPress={handleScanReceipt}
              disabled={isProcessingReceipt}
            >
              <View style={styles.scanButtonContent}>
                <Icon 
                  name="camera" 
                  size={32} 
                  color={colors.primary}
                  style={styles.scanIcon}
                />
                <View style={styles.scanTextContainer}>
                  <Text style={styles.scanButtonTitle}>
                    {isProcessingReceipt ? 'Processing...' : 'Scan Receipt'}
                  </Text>
                  <Text style={styles.scanButtonSubtitle}>
                    Auto-fill from photo
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
            
            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>or enter manually</Text>
              <View style={styles.dividerLine} />
            </View>
          </View>

          <View style={styles.form}>
            <JobPicker
              label="Job"
              selectedJobId={formData.jobId}
              onSelect={handleJobSelect}
              error={errors.jobId}
            />

            <Input
              label="Vendor"
              value={formData.vendor}
              onChangeText={handleVendorChange}
              placeholder="Enter vendor name"
              error={errors.vendor}
              required
            />

            <Input
              label="Amount"
              value={formData.amount}
              onChangeText={handleAmountChange}
              placeholder="0.00"
              keyboardType="decimal-pad"
              error={errors.amount}
              required
            />

            <CategoryPicker
              label="Category"
              selectedCategory={formData.category}
              onSelect={handleCategorySelect}
              error={errors.category}
            />

            <Input
              label="Notes (Optional)"
              value={formData.notes}
              onChangeText={(text) => setFormData(prev => ({ ...prev, notes: text }))}
              placeholder="Add any additional details..."
              multiline
              numberOfLines={3}
              style={styles.notesInput}
            />
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <Button
            title="Cancel"
            variant="secondary"
            onPress={() => navigation.goBack()}
            style={styles.cancelButton}
          />
          <Button
            title="Add Expense"
            onPress={handleSubmit}
            loading={isLoading}
            style={styles.submitButton}
          />
        </View>
      </KeyboardAvoidingView>

      {/* Receipt Camera Modal */}
      <ReceiptCamera
        visible={showCamera}
        onClose={() => setShowCamera(false)}
        onCapture={handleCameraCapture}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral50,
  },
  
  keyboardAvoid: {
    flex: 1,
  },
  
  scrollView: {
    flex: 1,
  },
  
  scrollContent: {
    paddingHorizontal: layout.screenPadding,
    paddingBottom: spacing.xl,
  },
  
  header: {
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
  },
  
  title: {
    fontSize: typography.h1.fontSize,
    fontWeight: typography.h1.fontWeight,
    color: colors.neutral800,
    marginBottom: spacing.xs,
  },
  
  subtitle: {
    fontSize: typography.body.fontSize,
    color: colors.neutral600,
    lineHeight: typography.body.lineHeight,
  },
  
  form: {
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
  
  notesInput: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  
  footer: {
    flexDirection: 'row',
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.lg,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.neutral200,
    gap: spacing.md,
  },
  
  cancelButton: {
    flex: 1,
  },
  
  submitButton: {
    flex: 2,
  },
  
  // Receipt capture styles
  captureOptions: {
    paddingHorizontal: layout.screenPadding,
    marginBottom: spacing.lg,
  },
  
  scanReceiptButton: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...shadows.sm,
    borderWidth: 2,
    borderColor: colors.primary,
    borderStyle: 'dashed',
  },
  
  scanButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  
  scanIcon: {
    marginRight: spacing.md,
  },
  
  scanTextContainer: {
    flex: 1,
  },
  
  scanButtonTitle: {
    fontSize: typography.body.fontSize,
    fontWeight: typography.fontWeight.semibold,
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  
  scanButtonSubtitle: {
    fontSize: typography.bodySmall.fontSize,
    color: colors.neutral600,
  },
  
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.neutral300,
  },
  
  dividerText: {
    fontSize: typography.bodySmall.fontSize,
    color: colors.neutral500,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.neutral50,
  },
});
