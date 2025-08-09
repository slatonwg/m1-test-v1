import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useQuery } from "@tanstack/react-query";
import { Database, GitBranch, Clock, Shield, CheckCircle, AlertTriangle, Loader2, RefreshCw } from "lucide-react";

interface LineageRecord {
  source_system: string;
  record_count: number;
  earliest_ingest: string;
  latest_ingest: string;
  transform_version: string;
  policy_tag: string;
}

interface DataQualityCheck {
  name: string;
  status: string;
  details?: string;
}

interface DataQualityReport {
  passed: number;
  failed: number;
  checks: DataQualityCheck[];
}

function formatDateTime(dateStr: string): string {
  return new Date(dateStr).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatNumber(num: number): string {
  return new Intl.NumberFormat('en-US').format(num);
}

export default function DataLineage() {
  const tables = ['cash_positions', 'fx_rates', 'trades', 'bonds', 'covenant_compliance'];

  const { data: dataQuality, isLoading: qualityLoading, refetch: refetchQuality } = useQuery({
    queryKey: ['data-quality'],
    queryFn: () => fetch('/api/data-quality').then(res => res.json()) as Promise<DataQualityReport>,
  });

  const lineageQueries = tables.map(table => 
    useQuery({
      queryKey: ['lineage', table],
      queryFn: () => fetch(`/api/warehouse/lineage/${table}`).then(res => res.json()) as Promise<LineageRecord[]>,
    })
  );

  const initializeData = async () => {
    try {
      const response = await fetch('/api/initialize-data', { method: 'POST' });
      const result = await response.json();
      
      if (result.success) {
        // Refetch all data after initialization
        refetchQuality();
        lineageQueries.forEach(query => query.refetch());
      }
    } catch (error) {
      console.error('Failed to initialize data:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pass': return 'bg-green-100 text-green-800';
      case 'fail': return 'bg-red-100 text-red-800';
      case 'warn': return 'bg-yellow-100 text-yellow-800';
      case 'error': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pass': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'fail': 
      case 'error': return <AlertTriangle className="h-4 w-4 text-red-600" />;
      case 'warn': return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
      default: return <Clock className="h-4 w-4 text-gray-600" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Data Lineage & Quality</h1>
          <p className="text-muted-foreground">Monitor data sources, transformations, and quality metrics</p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline" onClick={() => window.location.reload()}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button onClick={initializeData} className="bg-blue-600 hover:bg-blue-700">
            <Database className="h-4 w-4 mr-2" />
            Initialize Data
          </Button>
        </div>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="lineage">Data Lineage</TabsTrigger>
          <TabsTrigger value="quality">Data Quality</TabsTrigger>
          <TabsTrigger value="governance">Governance</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* KPI Summary */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center space-x-2">
                  <Database className="h-4 w-4 text-blue-600" />
                  <div className="text-sm font-medium text-slate-600">Data Sources</div>
                </div>
                <div className="text-2xl font-bold">8</div>
                <div className="text-xs text-slate-500">Active systems</div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center space-x-2">
                  <GitBranch className="h-4 w-4 text-green-600" />
                  <div className="text-sm font-medium text-slate-600">Transform Version</div>
                </div>
                <div className="text-2xl font-bold">v1.0.0</div>
                <div className="text-xs text-slate-500">Latest</div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <div className="text-sm font-medium text-slate-600">Quality Score</div>
                </div>
                <div className="text-2xl font-bold">
                  {qualityLoading ? (
                    <Loader2 className="h-6 w-6 animate-spin" />
                  ) : dataQuality ? (
                    `${Math.round((dataQuality.passed / (dataQuality.passed + dataQuality.failed)) * 100)}%`
                  ) : (
                    'N/A'
                  )}
                </div>
                <div className="text-xs text-slate-500">
                  {dataQuality ? `${dataQuality.passed}/${dataQuality.passed + dataQuality.failed} checks` : 'Loading...'}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center space-x-2">
                  <Clock className="h-4 w-4 text-purple-600" />
                  <div className="text-sm font-medium text-slate-600">Last Update</div>
                </div>
                <div className="text-2xl font-bold">2m ago</div>
                <div className="text-xs text-slate-500">Real-time</div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Data Pipeline Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { time: '2 minutes ago', action: 'Cash positions ingested', source: 'JPMorgan API', status: 'success' },
                  { time: '15 minutes ago', action: 'FX rates updated', source: 'Bloomberg Feed', status: 'success' },
                  { time: '1 hour ago', action: 'Covenant compliance check', source: 'ERP System', status: 'warning' },
                  { time: '2 hours ago', action: 'Debt schedule refreshed', source: 'Bond Trading System', status: 'success' },
                ].map((activity, index) => (
                  <div key={index} className="flex items-center justify-between py-2 border-b last:border-b-0">
                    <div className="flex items-center space-x-3">
                      {getStatusIcon(activity.status)}
                      <div>
                        <div className="font-medium">{activity.action}</div>
                        <div className="text-sm text-slate-500">{activity.source}</div>
                      </div>
                    </div>
                    <div className="text-sm text-slate-500">{activity.time}</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="lineage" className="space-y-6">
          <div className="grid gap-6">
            {tables.map((table, index) => {
              const query = lineageQueries[index];
              return (
                <Card key={table}>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Database className="h-5 w-5" />
                      <span>{table.replace('_', ' ').toUpperCase()}</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {query.isLoading ? (
                      <div className="flex items-center justify-center py-8">
                        <Loader2 className="h-6 w-6 animate-spin" />
                      </div>
                    ) : query.data ? (
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Source System</TableHead>
                            <TableHead className="text-right">Records</TableHead>
                            <TableHead>Transform Version</TableHead>
                            <TableHead>Policy Tag</TableHead>
                            <TableHead>Latest Ingest</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {query.data.map((record, idx) => (
                            <TableRow key={idx}>
                              <TableCell className="font-medium">{record.source_system}</TableCell>
                              <TableCell className="text-right font-mono">
                                {formatNumber(record.record_count)}
                              </TableCell>
                              <TableCell>
                                <Badge variant="outline">{record.transform_version}</Badge>
                              </TableCell>
                              <TableCell>
                                <Badge variant="secondary">{record.policy_tag}</Badge>
                              </TableCell>
                              <TableCell>{formatDateTime(record.latest_ingest)}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    ) : (
                      <div className="text-center py-8 text-slate-500">
                        No lineage data available
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="quality" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Shield className="h-5 w-5" />
                <span>Data Quality Checks</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {qualityLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin" />
                </div>
              ) : dataQuality ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-4 mb-6">
                    <Card>
                      <CardContent className="p-4">
                        <div className="text-2xl font-bold text-green-600">{dataQuality.passed}</div>
                        <div className="text-sm text-slate-600">Passed</div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="p-4">
                        <div className="text-2xl font-bold text-red-600">{dataQuality.failed}</div>
                        <div className="text-sm text-slate-600">Failed</div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="p-4">
                        <div className="text-2xl font-bold text-blue-600">
                          {Math.round((dataQuality.passed / (dataQuality.passed + dataQuality.failed)) * 100)}%
                        </div>
                        <div className="text-sm text-slate-600">Overall Score</div>
                      </CardContent>
                    </Card>
                  </div>

                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Check Name</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Details</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {dataQuality.checks.map((check, index) => (
                        <TableRow key={index}>
                          <TableCell className="font-medium">{check.name}</TableCell>
                          <TableCell>
                            <Badge className={getStatusColor(check.status)}>
                              {check.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm text-slate-600">
                            {check.details || 'No issues detected'}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <div className="text-center py-8 text-slate-500">
                  No quality data available
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="governance" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Policy Tags</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { tag: 'treasury_data', description: 'Core treasury operational data', tables: 5 },
                    { tag: 'market_data', description: 'External market and pricing data', tables: 3 },
                    { tag: 'covenant_data', description: 'Debt covenant and compliance data', tables: 2 },
                    { tag: 'governance_data', description: 'Policy and approval workflow data', tables: 2 },
                  ].map((policy, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <div className="font-medium">{policy.tag}</div>
                        <div className="text-sm text-slate-600">{policy.description}</div>
                      </div>
                      <Badge variant="outline">{policy.tables} tables</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Compliance Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { rule: 'Data Retention Policy', status: 'Compliant', lastCheck: '2025-08-09' },
                    { rule: 'Encryption at Rest', status: 'Compliant', lastCheck: '2025-08-09' },
                    { rule: 'Access Control', status: 'Compliant', lastCheck: '2025-08-09' },
                    { rule: 'Audit Trail', status: 'Compliant', lastCheck: '2025-08-09' },
                  ].map((rule, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <div className="font-medium">{rule.rule}</div>
                        <div className="text-sm text-slate-600">Last checked: {rule.lastCheck}</div>
                      </div>
                      <Badge className="bg-green-100 text-green-800">{rule.status}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}