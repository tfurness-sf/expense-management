import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { CategoryPicker } from '../components/ui/CategoryPicker';
import { JobPicker } from '../components/ui/JobPicker';
import { ExtractedReceiptData, ExpenseCategory, Job, CreateExpenseRequest } from '../types/expense';
import { colors, typography, spacing, borderRadius, shadows } from '../theme/tokens';
import expenseService from '../services/expenseService';

interface RouteParams {
  imageUri: string;
  extractedData: ExtractedReceiptData;
  originalText: string;
  confidence: number;
}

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

export const ReceiptReviewScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { imageUri, extractedData, originalText, confidence } = route.params as RouteParams;
  
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    vendor: extractedData.vendor || '',
    amount: extractedData.total?.toString() || '',
    notes: '',
    date: extractedData.date || new Date(),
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

  const handleSave = async () => {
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
      
      const expense = await expenseService.createExpense(request);
      
      // In a real app, you'd also save the receipt image with the expense
      console.log('Receipt image saved:', imageUri);
      
      Alert.alert(
        'Success',
        'Expense created from receipt successfully!',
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
        'Failed to create expense. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSplitItems = () => {
    if (extractedData.lineItems && extractedData.lineItems.length > 1) {
      navigation.navigate('LineItemSplitting' as never, {
        imageUri,
        lineItems: extractedData.lineItems,
        vendor: formData.vendor,
        total: parseFloat(formData.amount),
        originalText,
      } as never);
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
    const cleaned = text.replace(/[^0-9.]/g, '');
    const parts = cleaned.split('.');
    if (parts.length > 2) {
      return parts[0] + '.' + parts.slice(1).join('');
    }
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

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return colors.success;
    if (confidence >= 0.6) return colors.warning;
    return colors.error;
  };

  const getConfidenceText = (confidence: number) => {
    if (confidence >= 0.8) return 'High';
    if (confidence >= 0.6) return 'Medium';
    return 'Low';
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Review Receipt</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Receipt Image */}
        <View style={styles.imageContainer}>
          <Image source={{ uri: imageUri }} style={styles.receiptImage} />
          <View style={styles.confidenceBadge}>
            <Text style={styles.confidenceLabel}>OCR Confidence</Text>
            <Text style={[
              styles.confidenceValue,
              { color: getConfidenceColor(confidence) }
            ]}>
              {getConfidenceText(confidence)} ({Math.round(confidence * 100)}%)
            </Text>
          </View>
        </View>

        {/* Extracted Data Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Extracted Information</Text>
          <Text style={styles.sectionSubtitle}>
            Review and edit the information extracted from your receipt
          </Text>
        </View>

        {/* Form */}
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

        {/* Original Text Preview */}
        <View style={styles.section}>
          <TouchableOpacity 
            style={styles.originalTextHeader}
            onPress={() => {
              Alert.alert(
                'Original Receipt Text',
                originalText,
                [{ text: 'OK' }]
              );
            }}
          >
            <Text style={styles.sectionTitle}>Original Text</Text>
            <Text style={styles.viewAllText}>View All →</Text>
          </TouchableOpacity>
          <Text style={styles.originalTextPreview} numberOfLines={4}>
            {originalText}
          </Text>
        </View>
      </ScrollView>

      {/* Bottom Actions */}
      <View style={styles.footer}>
        <Button
          title="Retake Photo"
          variant="secondary"
          onPress={() => navigation.goBack()}
          style={styles.retakeButton}
        />
        {extractedData.lineItems && extractedData.lineItems.length > 1 && (
          <Button
            title="Split Items"
            variant="secondary"
            onPress={handleSplitItems}
            icon="receipt"
            style={styles.splitButton}
          />
        )}
        <Button
          title="Save Expense"
          onPress={handleSave}
          loading={isLoading}
          style={styles.saveButton}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral50,
  },
  
  scrollView: {
    flex: 1,
  },
  
  scrollContent: {
    paddingBottom: spacing.xl,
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
  },
  
  placeholder: {
    width: 60,
  },
  
  imageContainer: {
    margin: spacing.lg,
    position: 'relative',
  },
  
  receiptImage: {
    width: '100%',
    height: 200,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.neutral100,
  },
  
  confidenceBadge: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  
  confidenceLabel: {
    fontSize: typography.caption.fontSize,
    color: colors.white,
    textAlign: 'center',
  },
  
  confidenceValue: {
    fontSize: typography.bodySmall.fontSize,
    fontWeight: typography.fontWeight.semibold,
    textAlign: 'center',
    marginTop: 2,
  },
  
  section: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  
  sectionTitle: {
    fontSize: typography.h4.fontSize,
    fontWeight: typography.h4.fontWeight,
    color: colors.neutral800,
    marginBottom: spacing.xs,
  },
  
  sectionSubtitle: {
    fontSize: typography.bodySmall.fontSize,
    color: colors.neutral600,
    lineHeight: typography.bodySmall.lineHeight,
  },
  
  form: {
    backgroundColor: colors.white,
    marginHorizontal: spacing.lg,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...shadows.sm,
  },
  
  notesInput: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  
  originalTextHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  
  viewAllText: {
    fontSize: typography.bodySmall.fontSize,
    color: colors.primary,
    fontWeight: typography.fontWeight.medium,
  },
  
  originalTextPreview: {
    fontSize: typography.bodySmall.fontSize,
    color: colors.neutral600,
    lineHeight: typography.bodySmall.lineHeight,
    backgroundColor: colors.neutral100,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    fontFamily: 'monospace',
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
  
  retakeButton: {
    flex: 1,
  },
  
  splitButton: {
    flex: 1,
  },
  
  saveButton: {
    flex: 2,
  },
});
