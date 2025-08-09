import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ApprovalFlowCard } from '@/components/ApprovalFlowCard';
import { CheckCircle, Clock, XCircle, Plus, Filter } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

export default function Approvals() {
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const currentUserId = 'demo-user'; // In real app, get from auth context
  const currentUserRole = 'Treasurer'; // In real app, get from auth context
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch all approval flows
  const { data: approvalFlows = [], isLoading } = useQuery({
    queryKey: ['/api/auth/approvals'],
    queryFn: () => apiRequest('/api/auth/approvals')
  });

  // Fetch pending approvals for current user
  const { data: pendingApprovals = [] } = useQuery({
    queryKey: ['/api/auth/approvals/pending', currentUserId],
    queryFn: () => apiRequest(`/api/auth/approvals/pending/${currentUserId}`)
  });

  // Process approval action mutation
  const approvalMutation = useMutation({
    mutationFn: async (actionData: {
      flowId: string;
      action: 'approve' | 'reject';
      comments?: string;
    }) => {
      return apiRequest('/api/auth/approvals/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...actionData,
          userId: currentUserId,
          userName: 'Demo User'
        })
      });
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/auth/approvals'] });
      queryClient.invalidateQueries({ queryKey: ['/api/auth/approvals/pending'] });
      toast({
        title: "Action Processed",
        description: data.message
      });
    },
    onError: (error: any) => {
      toast({
        title: "Action Failed",
        description: error.message || "Failed to process approval action",
        variant: "destructive"
      });
    }
  });

  const handleApprovalAction = (flowId: string, action: 'approve' | 'reject', comments?: string) => {
    approvalMutation.mutate({ flowId, action, comments });
  };

  // Filter flows
  const filteredFlows = approvalFlows.filter((flow: any) => {
    const matchesStatus = statusFilter === 'all' || flow.status === statusFilter;
    const matchesType = typeFilter === 'all' || flow.type === typeFilter;
    return matchesStatus && matchesType;
  });

  const getStatusCounts = () => {
    return approvalFlows.reduce((acc: any, flow: any) => {
      acc[flow.status] = (acc[flow.status] || 0) + 1;
      return acc;
    }, {});
  };

  const statusCounts = getStatusCounts();

  if (isLoading) {
    return <div className="flex justify-center items-center h-64">Loading approvals...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Approval Workflows</h1>
          <p className="text-gray-500 mt-1">Manage and process approval requests</p>
        </div>
        <Button className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          New Request
        </Button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {statusCounts.pending || 0}
                </p>
              </div>
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Approved</p>
                <p className="text-2xl font-bold text-green-600">
                  {statusCounts.approved || 0}
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Rejected</p>
                <p className="text-2xl font-bold text-red-600">
                  {statusCounts.rejected || 0}
                </p>
              </div>
              <XCircle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Your Queue</p>
                <p className="text-2xl font-bold text-blue-600">
                  {pendingApprovals.length}
                </p>
              </div>
              <Badge variant="secondary" className="text-xs">
                {currentUserRole}
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="all">All Requests</TabsTrigger>
          <TabsTrigger value="pending">
            Your Queue ({pendingApprovals.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          {/* Filters */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-4">
                <Filter className="h-4 w-4 text-gray-500" />
                
                <div className="flex items-center gap-2">
                  <Label htmlFor="status-filter" className="text-sm">Status:</Label>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="approved">Approved</SelectItem>
                      <SelectItem value="rejected">Rejected</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center gap-2">
                  <Label htmlFor="type-filter" className="text-sm">Type:</Label>
                  <Select value={typeFilter} onValueChange={setTypeFilter}>
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All</SelectItem>
                      <SelectItem value="hedge">Hedge</SelectItem>
                      <SelectItem value="trade">Trade</SelectItem>
                      <SelectItem value="repurchase">Repurchase</SelectItem>
                      <SelectItem value="policy">Policy</SelectItem>
                      <SelectItem value="investment">Investment</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Approval Flows */}
          <div className="space-y-4">
            {filteredFlows.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <p className="text-gray-500">No approval requests found</p>
                </CardContent>
              </Card>
            ) : (
              filteredFlows.map((flow: any) => (
                <ApprovalFlowCard
                  key={flow.id}
                  flow={flow}
                  currentUserId={currentUserId}
                  currentUserRole={currentUserRole}
                  onApprovalAction={handleApprovalAction}
                  showActions={flow.status === 'pending'}
                />
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="pending" className="space-y-4">
          <div className="space-y-4">
            {pendingApprovals.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                  <p className="text-gray-500">No pending approvals in your queue</p>
                  <p className="text-sm text-gray-400 mt-1">
                    You're all caught up! New requests requiring your approval will appear here.
                  </p>
                </CardContent>
              </Card>
            ) : (
              pendingApprovals.map((flow: any) => (
                <ApprovalFlowCard
                  key={flow.id}
                  flow={flow}
                  currentUserId={currentUserId}
                  currentUserRole={currentUserRole}
                  onApprovalAction={handleApprovalAction}
                  showActions={true}
                />
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}