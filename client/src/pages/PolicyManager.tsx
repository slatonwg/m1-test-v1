import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Calendar, AlertTriangle, CheckCircle, Clock, Plus, Edit, Archive, Eye } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';

interface Policy {
  id: string;
  name: string;
  type: string;
  status: 'ACTIVE' | 'DRAFT' | 'EXPIRED' | 'SUPERSEDED';
  version: string;
  effectiveDate: string;
  expiryDate?: string;
  approvalLevel: string;
  description: string;
  constraints: Record<string, any>;
  createdBy: string;
  approvedBy?: string;
  createdAt: string;
  updatedAt: string;
}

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

const PolicyManager = () => {
  const [selectedPolicy, setSelectedPolicy] = useState<Policy | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newPolicy, setNewPolicy] = useState({
    name: '',
    type: 'HEDGE_COVERAGE',
    description: '',
    approvalLevel: 'TREASURER',
    effectiveDate: new Date().toISOString().split('T')[0],
    constraints: {}
  });

  const queryClient = useQueryClient();

  // Fetch all policies
  const { data: policies = [], isLoading: policiesLoading } = useQuery({
    queryKey: ['/api/policies'],
    queryFn: () => apiRequest('/api/policies').then(res => res.json())
  });

  // Fetch compliance status
  const { data: complianceStatus, isLoading: complianceLoading } = useQuery({
    queryKey: ['/api/compliance/status'],
    queryFn: () => apiRequest('/api/compliance/status', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pageContext: 'policy-manager', userAction: 'page_load' })
    }).then(res => res.json())
  });

  // Create policy mutation
  const createPolicyMutation = useMutation({
    mutationFn: (policy: any) => apiRequest('/api/policies', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(policy)
    }).then(res => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/policies'] });
      setIsCreateDialogOpen(false);
      setNewPolicy({
        name: '',
        type: 'HEDGE_COVERAGE',
        description: '',
        approvalLevel: 'TREASURER',
        effectiveDate: new Date().toISOString().split('T')[0],
        constraints: {}
      });
    }
  });

  const getStatusBadge = (status: string) => {
    const variants = {
      ACTIVE: 'default',
      DRAFT: 'secondary',
      EXPIRED: 'destructive',
      SUPERSEDED: 'outline'
    } as const;
    
    return <Badge variant={variants[status as keyof typeof variants] || 'outline'}>{status}</Badge>;
  };

  const getSeverityBadge = (severity: string) => {
    const variants = {
      LOW: 'outline',
      MEDIUM: 'secondary',
      HIGH: 'destructive',
      CRITICAL: 'destructive'
    } as const;
    
    return <Badge variant={variants[severity as keyof typeof variants] || 'outline'}>{severity}</Badge>;
  };

  const getPolicyTypeLabel = (type: string) => {
    const labels = {
      HEDGE_COVERAGE: 'Hedge Coverage',
      COUNTERPARTY_LIMIT: 'Counterparty Limit',
      REPURCHASE_LIMIT: 'Repurchase Limit',
      BLACKOUT_CALENDAR: 'Blackout Calendar',
      APPROVAL_THRESHOLD: 'Approval Threshold',
      INVESTMENT_LIMIT: 'Investment Limit',
      FX_EXPOSURE: 'FX Exposure'
    };
    return labels[type as keyof typeof labels] || type;
  };

  const handleCreatePolicy = () => {
    createPolicyMutation.mutate({
      ...newPolicy,
      status: 'DRAFT',
      version: 'v1.0.0',
      createdBy: 'current-user',
      sourceSystem: 'policy_system',
      ingestTime: new Date().toISOString(),
      transformVersion: 'v1.0.0',
      policyTag: 'governance_data'
    });
  };

  const activeBreaches = complianceStatus?.breaches?.filter((b: ComplianceBreach) => b.status === 'BREACH') || [];
  const warnings = complianceStatus?.warnings || [];

  if (policiesLoading || complianceLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Policy Manager</h1>
          <p className="text-muted-foreground">Manage treasury policies and monitor compliance</p>
        </div>
        
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Create Policy
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create New Policy</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Policy Name</Label>
                  <Input
                    id="name"
                    value={newPolicy.name}
                    onChange={(e) => setNewPolicy({ ...newPolicy, name: e.target.value })}
                    placeholder="Enter policy name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="type">Policy Type</Label>
                  <Select value={newPolicy.type} onValueChange={(value) => setNewPolicy({ ...newPolicy, type: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="HEDGE_COVERAGE">Hedge Coverage</SelectItem>
                      <SelectItem value="COUNTERPARTY_LIMIT">Counterparty Limit</SelectItem>
                      <SelectItem value="REPURCHASE_LIMIT">Repurchase Limit</SelectItem>
                      <SelectItem value="BLACKOUT_CALENDAR">Blackout Calendar</SelectItem>
                      <SelectItem value="APPROVAL_THRESHOLD">Approval Threshold</SelectItem>
                      <SelectItem value="INVESTMENT_LIMIT">Investment Limit</SelectItem>
                      <SelectItem value="FX_EXPOSURE">FX Exposure</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="approvalLevel">Approval Level</Label>
                  <Select value={newPolicy.approvalLevel} onValueChange={(value) => setNewPolicy({ ...newPolicy, approvalLevel: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="TREASURER">Treasurer</SelectItem>
                      <SelectItem value="CFO">CFO</SelectItem>
                      <SelectItem value="BOARD">Board</SelectItem>
                      <SelectItem value="RISK_COMMITTEE">Risk Committee</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="effectiveDate">Effective Date</Label>
                  <Input
                    id="effectiveDate"
                    type="date"
                    value={newPolicy.effectiveDate}
                    onChange={(e) => setNewPolicy({ ...newPolicy, effectiveDate: e.target.value })}
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={newPolicy.description}
                  onChange={(e) => setNewPolicy({ ...newPolicy, description: e.target.value })}
                  placeholder="Describe the policy purpose and scope"
                  rows={3}
                />
              </div>
              
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreatePolicy} disabled={createPolicyMutation.isPending}>
                  {createPolicyMutation.isPending ? 'Creating...' : 'Create Policy'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Compliance Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Policies</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{policies.filter((p: Policy) => p.status === 'ACTIVE').length}</div>
            <p className="text-xs text-muted-foreground">Currently enforced</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Breaches</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{activeBreaches.length}</div>
            <p className="text-xs text-muted-foreground">Require immediate attention</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Warnings</CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{warnings.length}</div>
            <p className="text-xs text-muted-foreground">Approaching limits</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Approvals</CardTitle>
            <Eye className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{complianceStatus?.requiredApprovals?.length || 0}</div>
            <p className="text-xs text-muted-foreground">Awaiting review</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="policies" className="space-y-4">
        <TabsList>
          <TabsTrigger value="policies">Policies</TabsTrigger>
          <TabsTrigger value="breaches">Breaches</TabsTrigger>
          <TabsTrigger value="warnings">Warnings</TabsTrigger>
          <TabsTrigger value="approvals">Pending Approvals</TabsTrigger>
        </TabsList>

        <TabsContent value="policies">
          <Card>
            <CardHeader>
              <CardTitle>Policy Registry</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Approval Level</TableHead>
                    <TableHead>Effective Date</TableHead>
                    <TableHead>Review Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {policies.map((policy: Policy) => (
                    <TableRow key={policy.id}>
                      <TableCell className="font-medium">{policy.name}</TableCell>
                      <TableCell>{getPolicyTypeLabel(policy.type)}</TableCell>
                      <TableCell>{getStatusBadge(policy.status)}</TableCell>
                      <TableCell>{policy.approvalLevel}</TableCell>
                      <TableCell>{new Date(policy.effectiveDate).toLocaleDateString()}</TableCell>
                      <TableCell>
                        {policy.expiryDate ? new Date(policy.expiryDate).toLocaleDateString() : 'Indefinite'}
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button size="sm" variant="outline">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="outline">
                            <Archive className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="breaches">
          <Card>
            <CardHeader>
              <CardTitle>Policy Breaches</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Policy</TableHead>
                    <TableHead>Severity</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Current Value</TableHead>
                    <TableHead>Threshold</TableHead>
                    <TableHead>Detected</TableHead>
                    <TableHead>Action Required</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {activeBreaches.map((breach: ComplianceBreach) => (
                    <TableRow key={breach.id}>
                      <TableCell className="font-medium">{breach.policyName}</TableCell>
                      <TableCell>{getSeverityBadge(breach.severity)}</TableCell>
                      <TableCell>{breach.description}</TableCell>
                      <TableCell>
                        {breach.currentValue && breach.currency 
                          ? `${breach.currentValue.toLocaleString()} ${breach.currency}`
                          : breach.currentValue?.toFixed(1) + '%' || 'N/A'
                        }
                      </TableCell>
                      <TableCell>
                        {breach.thresholdValue && breach.currency 
                          ? `${breach.thresholdValue.toLocaleString()} ${breach.currency}`
                          : breach.thresholdValue?.toFixed(1) + '%' || 'N/A'
                        }
                      </TableCell>
                      <TableCell>{new Date(breach.detectedAt).toLocaleString()}</TableCell>
                      <TableCell className="max-w-xs">
                        <div className="text-sm text-muted-foreground">{breach.recommendedAction}</div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {activeBreaches.length === 0 && (
                <div className="text-center py-8">
                  <CheckCircle className="mx-auto h-12 w-12 text-green-600 mb-4" />
                  <p className="text-lg font-medium">No policy breaches detected</p>
                  <p className="text-muted-foreground">All policies are currently in compliance</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="warnings">
          <Card>
            <CardHeader>
              <CardTitle>Compliance Warnings</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Policy</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Recommended Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {warnings.map((warning: ComplianceWarning) => (
                    <TableRow key={warning.id}>
                      <TableCell className="font-medium">{warning.policyName}</TableCell>
                      <TableCell>{warning.type.replace('_', ' ')}</TableCell>
                      <TableCell>{getSeverityBadge(warning.priority)}</TableCell>
                      <TableCell>{warning.description}</TableCell>
                      <TableCell className="max-w-xs">
                        <div className="text-sm text-muted-foreground">{warning.recommendedAction}</div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {warnings.length === 0 && (
                <div className="text-center py-8">
                  <CheckCircle className="mx-auto h-12 w-12 text-green-600 mb-4" />
                  <p className="text-lg font-medium">No warnings detected</p>
                  <p className="text-muted-foreground">All systems operating within normal parameters</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="approvals">
          <Card>
            <CardHeader>
              <CardTitle>Pending Approvals</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Activity</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Required Level</TableHead>
                    <TableHead>Documentation</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(complianceStatus?.requiredApprovals || []).map((approval: any) => (
                    <TableRow key={approval.id}>
                      <TableCell className="font-medium">{approval.activityType}</TableCell>
                      <TableCell>{approval.description}</TableCell>
                      <TableCell>{approval.amount.toLocaleString()} {approval.currency}</TableCell>
                      <TableCell>{approval.requiredLevel}</TableCell>
                      <TableCell>
                        <div className="text-sm">
                          {approval.documentationRequired.map((doc: string, idx: number) => (
                            <div key={idx}>{doc}</div>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button size="sm" variant="default">Approve</Button>
                          <Button size="sm" variant="outline">Review</Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {(complianceStatus?.requiredApprovals || []).length === 0 && (
                <div className="text-center py-8">
                  <CheckCircle className="mx-auto h-12 w-12 text-green-600 mb-4" />
                  <p className="text-lg font-medium">No pending approvals</p>
                  <p className="text-muted-foreground">All activities are within delegated authority limits</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default PolicyManager;