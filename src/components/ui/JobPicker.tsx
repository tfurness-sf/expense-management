import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { Job } from '../../types/expense';
import { colors, typography, spacing, borderRadius } from '../../theme/tokens';
import expenseService from '../../services/expenseService';

interface JobPickerProps {
  selectedJobId?: string;
  onSelect: (job: Job) => void;
  label?: string;
  error?: string;
  containerStyle?: ViewStyle;
}

export const JobPicker: React.FC<JobPickerProps> = ({
  selectedJobId,
  onSelect,
  label,
  error,
  containerStyle,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);

  useEffect(() => {
    loadJobs();
  }, []);

  useEffect(() => {
    if (selectedJobId) {
      const job = jobs.find(j => j.id === selectedJobId);
      setSelectedJob(job || null);
    }
  }, [selectedJobId, jobs]);

  const loadJobs = async () => {
    try {
      const jobsList = await expenseService.getJobs();
      setJobs(jobsList.filter(job => job.status === 'active'));
    } catch (error) {
      console.error('Failed to load jobs:', error);
    }
  };

  const handleSelect = (job: Job) => {
    setSelectedJob(job);
    onSelect(job);
    setIsVisible(false);
  };

  const getJobStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return colors.success;
      case 'completed':
        return colors.neutral500;
      case 'on_hold':
        return colors.warning;
      case 'cancelled':
        return colors.error;
      default:
        return colors.neutral400;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const renderJobItem = ({ item }: { item: Job }) => (
    <TouchableOpacity
      style={[
        styles.jobItem,
        selectedJobId === item.id && styles.selectedJobItem,
      ]}
      onPress={() => handleSelect(item)}
    >
      <View style={styles.jobContent}>
        <View style={styles.jobHeader}>
          <Text style={[
            styles.jobName,
            selectedJobId === item.id && styles.selectedJobName,
          ]}>
            {item.name}
          </Text>
          <View style={[
            styles.statusBadge,
            { backgroundColor: `${getJobStatusColor(item.status)}20` }
          ]}>
            <Text style={[
              styles.statusText,
              { color: getJobStatusColor(item.status) }
            ]}>
              {item.status.replace('_', ' ').toUpperCase()}
            </Text>
          </View>
        </View>
        
        <Text style={styles.jobAddress}>{item.address}</Text>
        
        <View style={styles.jobMetrics}>
          <Text style={styles.metricText}>
            Budget: {item.budgetedAmount ? formatCurrency(item.budgetedAmount) : 'N/A'}
          </Text>
          <Text style={styles.metricText}>
            Spent: {formatCurrency(item.actualAmount)}
          </Text>
          <Text style={[
            styles.metricText,
            styles.profitMargin,
            { color: item.profitMargin >= 0 ? colors.success : colors.error }
          ]}>
            Margin: {item.profitMargin.toFixed(1)}%
          </Text>
        </View>
      </View>
      
      {selectedJobId === item.id && (
        <Text style={styles.checkmark}>✓</Text>
      )}
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, containerStyle]}>
      {label && (
        <Text style={[styles.label, error && styles.labelError]}>
          {label}
        </Text>
      )}
      
      <TouchableOpacity
        style={[
          styles.picker,
          error && styles.pickerError,
        ]}
        onPress={() => setIsVisible(true)}
      >
        {selectedJob ? (
          <View style={styles.selectedContent}>
            <Text style={styles.selectedJobName}>{selectedJob.name}</Text>
            <Text style={styles.selectedJobAddress}>{selectedJob.address}</Text>
          </View>
        ) : (
          <Text style={styles.placeholder}>Select job</Text>
        )}
        <Text style={styles.arrow}>▼</Text>
      </TouchableOpacity>
      
      {error && <Text style={styles.errorText}>{error}</Text>}

      <Modal
        visible={isVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setIsVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Job</Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setIsVisible(false)}
              >
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>
            
            <FlatList
              data={jobs}
              renderItem={renderJobItem}
              keyExtractor={(item) => item.id}
              style={styles.jobList}
              showsVerticalScrollIndicator={false}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.md,
  },
  
  label: {
    fontSize: typography.bodySmall.fontSize,
    fontWeight: typography.fontWeight.medium,
    color: colors.neutral700,
    marginBottom: spacing.xs,
  },
  
  labelError: {
    color: colors.error,
  },
  
  picker: {
    minHeight: 48,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.neutral300,
    backgroundColor: colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  
  pickerError: {
    borderColor: colors.error,
  },
  
  selectedContent: {
    flex: 1,
  },
  
  selectedJobName: {
    fontSize: typography.body.fontSize,
    color: colors.neutral800,
    fontWeight: typography.fontWeight.medium,
  },
  
  selectedJobAddress: {
    fontSize: typography.bodySmall.fontSize,
    color: colors.neutral500,
    marginTop: 2,
  },
  
  placeholder: {
    fontSize: typography.body.fontSize,
    color: colors.neutral400,
    flex: 1,
  },
  
  arrow: {
    fontSize: 12,
    color: colors.neutral400,
  },
  
  errorText: {
    fontSize: typography.bodySmall.fontSize,
    color: colors.error,
    marginTop: spacing.xs,
    marginLeft: spacing.xs,
  },
  
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  
  modalContent: {
    backgroundColor: colors.white,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    paddingTop: spacing.lg,
    maxHeight: '80%',
  },
  
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral200,
  },
  
  modalTitle: {
    fontSize: typography.h3.fontSize,
    fontWeight: typography.h3.fontWeight,
    color: colors.neutral800,
  },
  
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.neutral100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  closeButtonText: {
    fontSize: 16,
    color: colors.neutral600,
  },
  
  jobList: {
    paddingHorizontal: spacing.lg,
  },
  
  jobItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral100,
  },
  
  selectedJobItem: {
    backgroundColor: colors.primaryLight,
  },
  
  jobContent: {
    flex: 1,
  },
  
  jobHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  
  jobName: {
    fontSize: typography.body.fontSize,
    color: colors.neutral800,
    fontWeight: typography.fontWeight.medium,
    flex: 1,
    marginRight: spacing.sm,
  },
  
  selectedJobName: {
    color: colors.primary,
  },
  
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
  },
  
  statusText: {
    fontSize: typography.caption.fontSize,
    fontWeight: typography.fontWeight.medium,
  },
  
  jobAddress: {
    fontSize: typography.bodySmall.fontSize,
    color: colors.neutral500,
    marginBottom: spacing.xs,
  },
  
  jobMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  
  metricText: {
    fontSize: typography.bodySmall.fontSize,
    color: colors.neutral600,
  },
  
  profitMargin: {
    fontWeight: typography.fontWeight.medium,
  },
  
  checkmark: {
    fontSize: 18,
    color: colors.primary,
    fontWeight: typography.fontWeight.bold,
  },
});



