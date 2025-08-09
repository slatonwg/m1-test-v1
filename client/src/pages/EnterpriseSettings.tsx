import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Shield, 
  Key, 
  Users, 
  Globe, 
  Settings, 
  Activity,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Eye
} from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

export default function EnterpriseSettings() {
  const [activeTab, setActiveTab] = useState('overview');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch security health status
  const { data: securityHealth, isLoading: healthLoading } = useQuery({
    queryKey: ['/api/security/health'],
    queryFn: () => apiRequest('/api/security/health'),
    refetchInterval: 30000 // Refresh every 30 seconds
  });

  // Initialize security demo data
  const initSecurityMutation = useMutation({
    mutationFn: () => apiRequest('/api/initialize-security', { method: 'POST' }),
    onSuccess: (data) => {
      toast({
        title: "Security Initialized",
        description: `${data.message} - ${data.users} users created`
      });
      queryClient.invalidateQueries({ queryKey: ['/api/security/health'] });
    },
    onError: (error: any) => {
      toast({
        title: "Initialization Failed",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const getStatusIcon = (status: boolean | undefined) => {
    if (status === undefined) return <Activity className="h-4 w-4 text-yellow-500" />;
    return status ? 
      <CheckCircle className="h-4 w-4 text-green-500" /> : 
      <XCircle className="h-4 w-4 text-red-500" />;
  };

  const getStatusBadge = (status: boolean | undefined) => {
    if (status === undefined) return <Badge variant="secondary">Unknown</Badge>;
    return status ? 
      <Badge variant="default">Enabled</Badge> : 
      <Badge variant="destructive">Disabled</Badge>;
  };

  if (healthLoading) {
    return <div className="flex justify-center items-center h-64">Loading security status...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Enterprise Security</h1>
          <p className="text-gray-500 mt-1">Manage SSO, SCIM provisioning, and security controls</p>
        </div>
        <Button 
          onClick={() => initSecurityMutation.mutate()}
          disabled={initSecurityMutation.isPending}
          className="flex items-center gap-2"
        >
          <Shield className="h-4 w-4" />
          {initSecurityMutation.isPending ? 'Initializing...' : 'Initialize Demo'}
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="sso">SSO Configuration</TabsTrigger>
          <TabsTrigger value="scim">SCIM Provisioning</TabsTrigger>
          <TabsTrigger value="monitoring">Monitoring</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Security Status Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Security Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    {getStatusIcon(securityHealth?.security?.sso)}
                    <div>
                      <p className="font-medium">Single Sign-On</p>
                      <p className="text-sm text-gray-500">WorkOS Integration</p>
                    </div>
                  </div>
                  {getStatusBadge(securityHealth?.security?.sso)}
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    {getStatusIcon(securityHealth?.security?.rateLimit)}
                    <div>
                      <p className="font-medium">Rate Limiting</p>
                      <p className="text-sm text-gray-500">API Protection</p>
                    </div>
                  </div>
                  {getStatusBadge(securityHealth?.security?.rateLimit)}
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    {getStatusIcon(securityHealth?.security?.tracing)}
                    <div>
                      <p className="font-medium">OpenTelemetry</p>
                      <p className="text-sm text-gray-500">Distributed Tracing</p>
                    </div>
                  </div>
                  {getStatusBadge(securityHealth?.security?.tracing)}
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    {getStatusIcon(securityHealth?.security?.helmet)}
                    <div>
                      <p className="font-medium">Security Headers</p>
                      <p className="text-sm text-gray-500">Helmet Protection</p>
                    </div>
                  </div>
                  {getStatusBadge(securityHealth?.security?.helmet)}
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    {getStatusIcon(securityHealth?.security?.cors)}
                    <div>
                      <p className="font-medium">CORS</p>
                      <p className="text-sm text-gray-500">Cross-Origin Control</p>
                    </div>
                  </div>
                  {getStatusBadge(securityHealth?.security?.cors)}
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <Activity className="h-4 w-4 text-blue-500" />
                    <div>
                      <p className="font-medium">Environment</p>
                      <p className="text-sm text-gray-500">{securityHealth?.environment}</p>
                    </div>
                  </div>
                  <Badge variant="outline">{securityHealth?.version}</Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Environment Variables Status */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Key className="h-5 w-5" />
                Environment Configuration
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">WORKOS_API_KEY</span>
                  {getStatusBadge(!!process.env.WORKOS_API_KEY)}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">WORKOS_CLIENT_ID</span>
                  {getStatusBadge(!!process.env.WORKOS_CLIENT_ID)}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">JWT_SECRET</span>
                  {getStatusBadge(!!process.env.JWT_SECRET)}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">SESSION_SECRET</span>
                  {getStatusBadge(!!process.env.SESSION_SECRET)}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">OTEL_EXPORTER_OTLP_TRACES_ENDPOINT</span>
                  {getStatusBadge(!!process.env.OTEL_EXPORTER_OTLP_TRACES_ENDPOINT)}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sso" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>SSO Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="sso-provider">SSO Provider</Label>
                    <Input id="sso-provider" value="WorkOS" disabled />
                  </div>
                  
                  <div>
                    <Label htmlFor="client-id">Client ID</Label>
                    <Input 
                      id="client-id" 
                      value={process.env.WORKOS_CLIENT_ID || 'Not configured'} 
                      disabled 
                    />
                  </div>

                  <div>
                    <Label htmlFor="redirect-uri">Redirect URI</Label>
                    <Input 
                      id="redirect-uri" 
                      value="https://treasury.company.com/auth/callback" 
                      disabled 
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="sso-enabled">Enable SSO</Label>
                    <Switch id="sso-enabled" checked={securityHealth?.security?.sso} disabled />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label htmlFor="auto-provision">Auto-provision Users</Label>
                    <Switch id="auto-provision" checked={true} disabled />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label htmlFor="jit-provisioning">Just-in-Time Provisioning</Label>
                    <Switch id="jit-provisioning" checked={true} disabled />
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-medium text-blue-900 mb-2">SSO Flow</h4>
                <ol className="text-sm text-blue-800 space-y-1">
                  <li>1. User visits treasury application</li>
                  <li>2. Redirect to WorkOS authorization URL</li>
                  <li>3. User authenticates with enterprise IdP (SAML/OIDC)</li>
                  <li>4. WorkOS returns authorization code</li>
                  <li>5. Exchange code for user profile and JWT token</li>
                  <li>6. User logged into treasury system with proper roles</li>
                </ol>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="scim" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>SCIM 2.0 Provisioning</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="scim-endpoint">SCIM Endpoint</Label>
                    <Input 
                      id="scim-endpoint" 
                      value="https://treasury.company.com/api/sso/scim/v2" 
                      disabled 
                    />
                  </div>

                  <div>
                    <Label htmlFor="scim-token">SCIM Token</Label>
                    <div className="flex gap-2">
                      <Input 
                        id="scim-token" 
                        type="password"
                        value="scim_token_placeholder" 
                        disabled 
                      />
                      <Button variant="outline" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="scim-enabled">Enable SCIM</Label>
                    <Switch id="scim-enabled" checked={true} disabled />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label htmlFor="auto-deactivate">Auto-deactivate Users</Label>
                    <Switch id="auto-deactivate" checked={true} disabled />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label htmlFor="sync-groups">Sync Groups to Roles</Label>
                    <Switch id="sync-groups" checked={true} disabled />
                  </div>
                </div>
              </div>

              <div className="bg-green-50 p-4 rounded-lg">
                <h4 className="font-medium text-green-900 mb-2">Supported SCIM Operations</h4>
                <div className="grid grid-cols-2 gap-2 text-sm text-green-800">
                  <div>✓ Create User</div>
                  <div>✓ Update User</div>
                  <div>✓ Delete User (deactivate)</div>
                  <div>✓ List Users</div>
                  <div>✓ Get User</div>
                  <div>✓ User Groups/Roles</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="monitoring" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Security Monitoring</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-green-600">99.9%</div>
                  <div className="text-sm text-gray-500">Authentication Success Rate</div>
                </div>
                
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">2.3s</div>
                  <div className="text-sm text-gray-500">Avg. SSO Response Time</div>
                </div>
                
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">45</div>
                  <div className="text-sm text-gray-500">Active Users (24h)</div>
                </div>
              </div>

              <div className="bg-yellow-50 p-4 rounded-lg">
                <h4 className="font-medium text-yellow-900 mb-2 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4" />
                  Security Alerts
                </h4>
                <div className="space-y-2 text-sm text-yellow-800">
                  <div>• Rate limit exceeded from IP 192.168.1.100 (5 attempts in 15 minutes)</div>
                  <div>• Unusual login pattern detected for user analyst@treasury.company.com</div>
                  <div>• SCIM token expires in 7 days - renewal required</div>
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-3">OpenTelemetry Traces</h4>
                <div className="text-sm text-gray-600 space-y-1">
                  <div>• All authentication flows instrumented</div>
                  <div>• Request correlation across microservices</div>
                  <div>• Performance metrics for SSO operations</div>
                  <div>• Error tracking and alerting</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}