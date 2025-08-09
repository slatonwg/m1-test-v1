import { useComplianceIndicator } from '@/hooks/use-compliance';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface ComplianceStatusIndicatorProps {
  pageContext: string;
  showDetails?: boolean;
}

export function ComplianceStatusIndicator({ pageContext, showDetails = false }: ComplianceStatusIndicatorProps) {
  const { 
    compliance, 
    statusColor, 
    statusIcon, 
    hasCriticalBreaches, 
    hasBreaches, 
    hasWarnings,
    hasPendingApprovals 
  } = useComplianceIndicator(pageContext);

  if (!compliance) {
    return null;
  }

  const getStatusVariant = () => {
    if (hasCriticalBreaches) return 'destructive';
    if (hasBreaches) return 'destructive';
    if (hasWarnings) return 'outline';
    return 'secondary';
  };

  const getTooltipContent = () => {
    const items = [];
    if (hasBreaches) items.push(`${compliance.summary.totalBreaches} breach${compliance.summary.totalBreaches !== 1 ? 'es' : ''}`);
    if (hasWarnings) items.push(`${compliance.summary.totalWarnings} warning${compliance.summary.totalWarnings !== 1 ? 's' : ''}`);
    if (hasPendingApprovals) items.push(`${compliance.summary.pendingApprovals} pending approval${compliance.summary.pendingApprovals !== 1 ? 's' : ''}`);
    
    if (items.length === 0) return 'Compliant';
    return items.join(', ');
  };

  if (showDetails) {
    return (
      <div className="flex items-center gap-2">
        <Badge variant={getStatusVariant()} className="text-xs">
          {statusIcon} {compliance.overallStatus}
        </Badge>
        {hasBreaches && (
          <span className="text-xs text-muted-foreground">
            {compliance.summary.totalBreaches} breach{compliance.summary.totalBreaches !== 1 ? 'es' : ''}
          </span>
        )}
        {hasWarnings && (
          <span className="text-xs text-muted-foreground">
            {compliance.summary.totalWarnings} warning{compliance.summary.totalWarnings !== 1 ? 's' : ''}
          </span>
        )}
        {hasPendingApprovals && (
          <span className="text-xs text-muted-foreground">
            {compliance.summary.pendingApprovals} approval{compliance.summary.pendingApprovals !== 1 ? 's' : ''}
          </span>
        )}
      </div>
    );
  }

  // Show compact indicator for navigation
  if (compliance.overallStatus === 'COMPLIANT') {
    return null; // Don't show anything if compliant
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="ml-auto">
            <Badge 
              variant={getStatusVariant()} 
              className="h-2 w-2 p-0 rounded-full border-0"
              style={{ backgroundColor: statusColor }}
            />
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <p className="text-xs">{getTooltipContent()}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}