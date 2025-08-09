import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';

interface ComplianceBreach {
  id: string;
  policyId: string;
  policyName: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status: string;
  description: string;
  currentValue?: number;
  thresholdValue?: number;
  exposureAmount?: number;
  currency?: string;
  detectedAt: string;
  affectedEntity?: string;
  recommendedAction?: string;
}

interface ComplianceWarning {
  id: string;
  policyId: string;
  policyName: string;
  type: string;
  description: string;
  currentValue?: number;
  warningThreshold?: number;
  timeToLimit?: string;
  recommendedAction: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
}

interface RequiredApproval {
  id: string;
  activityType: string;
  description: string;
  amount: number;
  currency: string;
  requiredLevel: string;
  requiredApprovers: number;
  currentApprovers: string[];
  documentationRequired: string[];
  riskAssessment?: string;
}

interface ComplianceStatus {
  timestamp: string;
  pageContext: string;
  userAction?: string;
  breaches: ComplianceBreach[];
  warnings: ComplianceWarning[];
  requiredApprovals: RequiredApproval[];
  overallStatus: 'COMPLIANT' | 'BREACH' | 'AT_RISK' | 'WARNING';
  summary: {
    totalBreaches: number;
    criticalBreaches: number;
    totalWarnings: number;
    pendingApprovals: number;
  };
}

export function useCompliance(pageContext: string, userAction?: string) {
  return useQuery({
    queryKey: ['/api/compliance/status', pageContext, userAction],
    queryFn: () => apiRequest('/api/compliance/status', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pageContext, userAction: userAction || 'page_load' })
    }).then(res => res.json()) as Promise<ComplianceStatus>,
    // Refetch every 30 seconds to keep compliance status up to date
    refetchInterval: 30000,
    // Don't refetch on window focus to avoid too many requests
    refetchOnWindowFocus: false,
  });
}

export function useComplianceIndicator(pageContext: string) {
  const { data: compliance } = useCompliance(pageContext);
  
  const getStatusColor = () => {
    if (!compliance) return 'gray';
    switch (compliance.overallStatus) {
      case 'BREACH': return 'red';
      case 'AT_RISK': return 'yellow';
      case 'WARNING': return 'orange';
      case 'COMPLIANT': return 'green';
      default: return 'gray';
    }
  };

  const getStatusIcon = () => {
    if (!compliance) return '⚪';
    switch (compliance.overallStatus) {
      case 'BREACH': return '🔴';
      case 'AT_RISK': return '🟡';
      case 'WARNING': return '🟠';
      case 'COMPLIANT': return '🟢';
      default: return '⚪';
    }
  };

  return {
    compliance,
    statusColor: getStatusColor(),
    statusIcon: getStatusIcon(),
    hasCriticalBreaches: compliance?.summary.criticalBreaches > 0,
    hasBreaches: compliance?.summary.totalBreaches > 0,
    hasWarnings: compliance?.summary.totalWarnings > 0,
    hasPendingApprovals: compliance?.summary.pendingApprovals > 0,
  };
}

export type { ComplianceBreach, ComplianceWarning, RequiredApproval, ComplianceStatus };