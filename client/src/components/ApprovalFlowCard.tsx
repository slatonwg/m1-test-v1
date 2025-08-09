import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { CheckCircle, XCircle, Clock, AlertTriangle, User, Calendar } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface ApprovalStep {
  id: string;
  stepOrder: number;
  approverRole: string;
  approverUserId?: string;
  approverName?: string;
  status: 'pending' | 'approved' | 'rejected';
  approvedAt?: string;
  comments?: string;
  isRequired: boolean;
}

interface ApprovalFlow {
  id: string;
  type: string;
  title: string;
  description?: string;
  requestorId: string;
  requestorName: string;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  priority: string;
  amount?: string;
  currency?: string;
  businessJustification?: string;
  riskAssessment?: string;
  deadline?: string;
  createdAt: string;
  steps: ApprovalStep[];
}

interface ApprovalFlowCardProps {
  flow: ApprovalFlow;
  currentUserId: string;
  currentUserRole: string;
  onApprovalAction: (flowId: string, action: 'approve' | 'reject', comments?: string) => void;
  showActions?: boolean;
}

export function ApprovalFlowCard({ 
  flow, 
  currentUserId, 
  currentUserRole, 
  onApprovalAction, 
  showActions = true 
}: ApprovalFlowCardProps) {
  const [comments, setComments] = useState('');
  const [showCommentBox, setShowCommentBox] = useState(false);
  const [actionType, setActionType] = useState<'approve' | 'reject'>('approve');

  const canApprove = showActions && 
    flow.status === 'pending' && 
    flow.steps.some(step => 
      step.approverRole === currentUserRole && 
      step.status === 'pending'
    );

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'rejected':
        return <XCircle className="h-4 w-4 text-red-600" />;
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-600" />;
      default:
        return <AlertTriangle className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'default';
      case 'rejected':
        return 'destructive';
      case 'pending':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical':
        return 'destructive';
      case 'high':
        return 'destructive';
      case 'medium':
        return 'secondary';
      case 'low':
        return 'outline';
      default:
        return 'outline';
    }
  };

  const handleApprovalAction = (action: 'approve' | 'reject') => {
    if (showCommentBox) {
      onApprovalAction(flow.id, action, comments);
      setComments('');
      setShowCommentBox(false);
    } else {
      setActionType(action);
      setShowCommentBox(true);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="flex items-center gap-2">
              {getStatusIcon(flow.status)}
              {flow.title}
            </CardTitle>
            <div className="flex items-center gap-2 mt-2">
              <Badge variant={getStatusColor(flow.status)}>
                {flow.status.charAt(0).toUpperCase() + flow.status.slice(1)}
              </Badge>
              <Badge variant={getPriorityColor(flow.priority)}>
                {flow.priority.charAt(0).toUpperCase() + flow.priority.slice(1)} Priority
              </Badge>
              <Badge variant="outline">
                {flow.type.charAt(0).toUpperCase() + flow.type.slice(1)}
              </Badge>
            </div>
          </div>
          
          <div className="text-right text-sm text-gray-500">
            <div className="flex items-center gap-1">
              <User className="h-3 w-3" />
              {flow.requestorName}
            </div>
            <div className="flex items-center gap-1 mt-1">
              <Calendar className="h-3 w-3" />
              {formatDistanceToNow(new Date(flow.createdAt), { addSuffix: true })}
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {flow.description && (
          <p className="text-gray-700">{flow.description}</p>
        )}

        {(flow.amount || flow.currency) && (
          <div className="bg-blue-50 p-3 rounded-lg">
            <div className="text-sm font-medium text-blue-900">
              Amount: {flow.amount ? `${parseFloat(flow.amount).toLocaleString()}` : 'N/A'} {flow.currency || ''}
            </div>
          </div>
        )}

        {flow.businessJustification && (
          <div>
            <Label className="text-sm font-medium">Business Justification</Label>
            <p className="text-sm text-gray-600 mt-1">{flow.businessJustification}</p>
          </div>
        )}

        {flow.riskAssessment && (
          <div>
            <Label className="text-sm font-medium">Risk Assessment</Label>
            <p className="text-sm text-gray-600 mt-1">{flow.riskAssessment}</p>
          </div>
        )}

        {flow.deadline && (
          <div className="bg-yellow-50 p-3 rounded-lg">
            <div className="text-sm font-medium text-yellow-900">
              Deadline: {new Date(flow.deadline).toLocaleDateString()}
            </div>
          </div>
        )}

        <Separator />

        <div>
          <Label className="text-sm font-medium mb-2 block">Approval Steps</Label>
          <div className="space-y-2">
            {flow.steps
              .sort((a, b) => a.stepOrder - b.stepOrder)
              .map((step) => (
                <div 
                  key={step.id}
                  className={`flex items-center justify-between p-3 rounded-lg border ${
                    step.approverRole === currentUserRole && step.status === 'pending'
                      ? 'border-blue-200 bg-blue-50'
                      : 'border-gray-200 bg-gray-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {getStatusIcon(step.status)}
                    <div>
                      <div className="font-medium text-sm">
                        {step.approverRole}
                        {step.isRequired && <span className="text-red-500 ml-1">*</span>}
                      </div>
                      {step.approverName && (
                        <div className="text-xs text-gray-500">{step.approverName}</div>
                      )}
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <Badge variant={getStatusColor(step.status)} className="text-xs">
                      {step.status}
                    </Badge>
                    {step.approvedAt && (
                      <div className="text-xs text-gray-500 mt-1">
                        {formatDistanceToNow(new Date(step.approvedAt), { addSuffix: true })}
                      </div>
                    )}
                  </div>
                </div>
              ))}
          </div>
        </div>

        {showCommentBox && (
          <div className="space-y-3 border-t pt-4">
            <Label htmlFor="comments">Comments (optional)</Label>
            <Textarea
              id="comments"
              placeholder="Add comments for your decision..."
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              rows={3}
            />
            <div className="flex gap-2">
              <Button
                onClick={() => handleApprovalAction(actionType)}
                variant={actionType === 'approve' ? 'default' : 'destructive'}
                size="sm"
              >
                {actionType === 'approve' ? 'Confirm Approval' : 'Confirm Rejection'}
              </Button>
              <Button
                onClick={() => setShowCommentBox(false)}
                variant="outline"
                size="sm"
              >
                Cancel
              </Button>
            </div>
          </div>
        )}

        {canApprove && !showCommentBox && (
          <div className="flex gap-2 pt-2">
            <Button
              onClick={() => handleApprovalAction('approve')}
              variant="default"
              size="sm"
              className="flex items-center gap-2"
            >
              <CheckCircle className="h-4 w-4" />
              Approve
            </Button>
            <Button
              onClick={() => handleApprovalAction('reject')}
              variant="destructive"
              size="sm"
              className="flex items-center gap-2"
            >
              <XCircle className="h-4 w-4" />
              Reject
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}