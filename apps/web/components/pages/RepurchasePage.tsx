'use client';

import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatCurrency, formatCurrencyCompact } from '../../../packages/utils/src/index';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { 
  Target, 
  TrendingUp, 
  Calendar,
  AlertTriangle,
  CheckCircle,
  DollarSign,
  BarChart3,
  Shield
} from 'lucide-react';

export function RepurchasePage() {
  // Mock 10b5-1 repurchase data
  const activePlan = {
    programName: '2024-2025 Share Repurchase Program',
    boardAuthorization: 500000000,
    executed: 287000000,
    remaining: 213000000,
    avgExecutionPrice: 142.50,
    sharesBought: 2015000,
    startDate: '2024-01-15',
    endDate: '2025-12-31',
    status: 'Active'
  };

  const planInputs = {
    maxDailyVolume: 25, // % of ADTV
    priceCap: 155.00,
    floorPrice: 130.00,
    maxDailyAmount: 5000000,
    blackoutPeriods: [
      { start: '2025-10-15', end: '2025-11-15', reason: 'Q3 Earnings' },
      { start: '2025-01-15', end: '2025-02-15', reason: 'Q4 Earnings' },
    ]
  };

  const executionHistory = [
    { date: '2025-08-08', shares: 35000, avgPrice: 144.25, volume: 1250000, adtv: 0.028, amount: 5048750, vwapImpact: -0.02 },
    { date: '2025-08-07', shares: 42000, avgPrice: 143.80, volume: 1180000, adtv: 0.036, amount: 6039600, vwapImpact: -0.03 },
    { date: '2025-08-06', shares: 0, avgPrice: 0, volume: 980000, adtv: 0.000, amount: 0, vwapImpact: 0 },
    { date: '2025-08-05', shares: 38000, avgPrice: 142.10, volume: 1340000, adtv: 0.028, amount: 5399800, vwapImpact: -0.01 },
    { date: '2025-08-02', shares: 45000, avgPrice: 141.75, volume: 1520000, adtv: 0.030, amount: 6378750, vwapImpact: -0.02 },
  ];

  const safeHarborChecks = [
    { check: 'Daily Volume Limit', status: 'Pass', current: '2.8%', limit: '25%', lastChecked: '2025-08-09 09:30' },
    { check: 'Price Collar', status: 'Pass', current: '$144.25', range: '$130-$155', lastChecked: '2025-08-09 09:30' },
    { check: 'Blackout Period', status: 'Pass', current: 'None', next: 'Q3 Earnings (Oct 15)', lastChecked: '2025-08-09 09:30' },
    { check: 'Manner of Purchase', status: 'Pass', current: 'Broker Network', compliance: '10b5-1', lastChecked: '2025-08-09 09:30' },
    { check: 'Timing Restriction', status: 'Pass', current: 'Market Hours', restriction: 'No Last 10min', lastChecked: '2025-08-09 09:30' },
  ];

  const marketConditions = {
    currentPrice: 145.23,
    dayChange: 0.98,
    dayChangePercent: 0.68,
    volume: 1245000,
    avgVolume: 1450000,
    volatility: 18.5,
    beta: 1.12,
    marketCap: 125400000000
  };

  const chartData = executionHistory.reverse().map((day) => ({
    date: new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    shares: day.shares / 1000,
    price: day.avgPrice,
    vwapImpact: day.vwapImpact * 100,
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Share Repurchase (10b5-1)</h1>
          <p className="text-muted-foreground">Plan execution, safe harbor compliance, and buyback program management</p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="text-green-700 border-green-300">
            <CheckCircle className="h-3 w-3 mr-1" />
            Safe Harbor Compliant
          </Badge>
        </div>
      </div>

      <Tabs defaultValue="execution" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="execution">Execution vs Plan</TabsTrigger>
          <TabsTrigger value="plan-inputs">Plan Inputs</TabsTrigger>
          <TabsTrigger value="safe-harbor">Safe Harbor</TabsTrigger>
          <TabsTrigger value="alerts">Alerts & Controls</TabsTrigger>
        </TabsList>

        <TabsContent value="execution" className="space-y-6">
          {/* KPI Summary */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center space-x-2">
                  <Target className="h-4 w-4 text-blue-600" />
                  <div className="text-sm font-medium text-slate-600">Program Progress</div>
                </div>
                <div className="text-2xl font-bold">{((activePlan.executed / activePlan.boardAuthorization) * 100).toFixed(1)}%</div>
                <div className="text-xs text-slate-500">
                  {formatCurrencyCompact(activePlan.executed)} of {formatCurrencyCompact(activePlan.boardAuthorization)}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center space-x-2">
                  <DollarSign className="h-4 w-4 text-green-600" />
                  <div className="text-sm font-medium text-slate-600">Avg Execution Price</div>
                </div>
                <div className="text-2xl font-bold">${activePlan.avgExecutionPrice}</div>
                <div className="text-xs text-slate-500">
                  Current: ${marketConditions.currentPrice} (+{marketConditions.dayChangePercent.toFixed(1)}%)
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center space-x-2">
                  <BarChart3 className="h-4 w-4 text-purple-600" />
                  <div className="text-sm font-medium text-slate-600">Shares Repurchased</div>
                </div>
                <div className="text-2xl font-bold">{(activePlan.sharesBought / 1000000).toFixed(2)}M</div>
                <div className="text-xs text-slate-500">VWAP impact: -0.02%</div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4 text-orange-600" />
                  <div className="text-sm font-medium text-slate-600">Days Remaining</div>
                </div>
                <div className="text-2xl font-bold">145</div>
                <div className="text-xs text-slate-500">Until program expiry</div>
              </CardContent>
            </Card>
          </div>

          {/* Execution Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Daily Execution vs Market Conditions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis yAxisId="left" orientation="left" tickFormatter={(value) => `${value}K`} />
                    <YAxis yAxisId="right" orientation="right" tickFormatter={(value) => `$${value}`} />
                    <Tooltip 
                      formatter={(value, name) => [
                        name === 'shares' ? `${value}K shares` : 
                        name === 'price' ? `$${value}` : `${value}%`,
                        name === 'shares' ? 'Shares Bought' :
                        name === 'price' ? 'Avg Price' : 'VWAP Impact'
                      ]} 
                    />
                    <Bar yAxisId="left" dataKey="shares" fill="hsl(var(--chart-1))" name="shares" />
                    <Line yAxisId="right" type="monotone" dataKey="price" stroke="hsl(var(--chart-2))" strokeWidth={2} name="price" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Recent Execution History */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Execution History</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Shares</TableHead>
                      <TableHead className="text-right">Avg Price</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead className="text-right">% of ADTV</TableHead>
                      <TableHead className="text-right">VWAP Impact</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {executionHistory.map((execution, index) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">
                          {new Date(execution.date).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-right font-mono">
                          {execution.shares > 0 ? execution.shares.toLocaleString() : '-'}
                        </TableCell>
                        <TableCell className="text-right font-mono">
                          {execution.avgPrice > 0 ? `$${execution.avgPrice.toFixed(2)}` : '-'}
                        </TableCell>
                        <TableCell className="text-right font-mono">
                          {execution.amount > 0 ? formatCurrency(execution.amount, 0) : '-'}
                        </TableCell>
                        <TableCell className={`text-right font-mono ${execution.adtv > 0.20 ? 'text-orange-600' : 'text-green-600'}`}>
                          {execution.adtv > 0 ? `${(execution.adtv * 100).toFixed(1)}%` : '-'}
                        </TableCell>
                        <TableCell className={`text-right font-mono ${Math.abs(execution.vwapImpact) > 0.05 ? 'text-red-600' : 'text-green-600'}`}>
                          {execution.vwapImpact !== 0 ? `${execution.vwapImpact >= 0 ? '+' : ''}${(execution.vwapImpact * 100).toFixed(2)}%` : '-'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="plan-inputs" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Plan Parameters</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Max Daily Volume (% ADTV)</span>
                  <span className="font-mono">{planInputs.maxDailyVolume}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Price Cap</span>
                  <span className="font-mono">${planInputs.priceCap}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Floor Price</span>
                  <span className="font-mono">${planInputs.floorPrice}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Max Daily Amount</span>
                  <span className="font-mono">{formatCurrencyCompact(planInputs.maxDailyAmount)}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Blackout Calendar</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {planInputs.blackoutPeriods.map((period, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <div className="font-medium">{period.reason}</div>
                        <div className="text-sm text-slate-500">
                          {new Date(period.start).toLocaleDateString()} - {new Date(period.end).toLocaleDateString()}
                        </div>
                      </div>
                      <Badge variant="secondary">Scheduled</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="safe-harbor" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Safe Harbor Compliance Checks</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Compliance Check</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Current Value</TableHead>
                      <TableHead>Limit/Range</TableHead>
                      <TableHead>Last Checked</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {safeHarborChecks.map((check, index) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">{check.check}</TableCell>
                        <TableCell>
                          <Badge variant={check.status === 'Pass' ? 'default' : 'destructive'}>
                            {check.status === 'Pass' ? <CheckCircle className="h-3 w-3 mr-1" /> : <AlertTriangle className="h-3 w-3 mr-1" />}
                            {check.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-mono">{check.current}</TableCell>
                        <TableCell className="font-mono text-slate-600">
                          {check.limit || check.range || check.compliance || check.restriction}
                        </TableCell>
                        <TableCell className="text-sm text-slate-500">{check.lastChecked}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="alerts" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Active Alerts & Risk Controls</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <div>
                      <div className="font-medium text-green-800">All Systems Operational</div>
                      <div className="text-sm text-green-600">10b5-1 plan executing within all safe harbor parameters</div>
                    </div>
                  </div>
                  <Badge className="bg-green-100 text-green-800">Active</Badge>
                </div>

                <div className="flex items-center justify-between p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Calendar className="h-5 w-5 text-blue-600" />
                    <div>
                      <div className="font-medium text-blue-800">Upcoming Blackout Period</div>
                      <div className="text-sm text-blue-600">Q3 Earnings blackout starts October 15, 2025</div>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-blue-700 border-blue-300">
                    68 days
                  </Badge>
                </div>

                <div className="flex items-center justify-between p-4 bg-amber-50 border border-amber-200 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <TrendingUp className="h-5 w-5 text-amber-600" />
                    <div>
                      <div className="font-medium text-amber-800">Price Approaching Cap</div>
                      <div className="text-sm text-amber-600">Current price $145.23 vs cap of $155.00 (94% of cap)</div>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-amber-700 border-amber-300">
                    Monitor
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}