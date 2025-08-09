'use client';

import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Brain, TrendingUp, TrendingDown, DollarSign, Calendar } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { apiRequest } from '@/lib/queryClient';
import { formatCurrency, formatCurrencyCompact } from '../../../packages/utils/src/index';
import type { DailyCashFlow, CashFlowLineItem, CashPosition, CashForecast } from '../../../packages/schemas/src/index';

export function CashLiquidity() {
  const queryClient = useQueryClient();
  
  const { data: cashPositions = [], isLoading: positionsLoading } = useQuery<CashPosition[]>({
    queryKey: ['/api/cash-positions'],
  });

  const { data: cashForecasts = [], isLoading: forecastsLoading } = useQuery<CashForecast[]>({
    queryKey: ['/api/cash-forecasts'],
  });

  const { data: dailyCashFlows = [], isLoading: dailyFlowsLoading } = useQuery<DailyCashFlow[]>({
    queryKey: ['/api/daily-cash-flows']
  });

  const explainDriversMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', '/api/copilot/query', {
        query: 'Explain cash flow drivers',
        type: 'cash-drivers'
      });
      return response.json();
    }
  });

  // Calculate totals
  const totalCash = cashPositions.reduce((sum: number, pos: CashPosition) => 
    sum + parseFloat(pos.balance), 0);
  
  const revolvingCredit = 2000000000; // Mock data
  const totalLiquidity = totalCash + revolvingCredit;
  const minCashTarget = 500000000;
  const availableCapacity = totalLiquidity - minCashTarget;

  // Format chart data
  const chartData = cashForecasts.map((forecast: CashForecast) => ({
    week: `Week ${forecast.week}`,
    projectedCash: parseFloat(forecast.projectedCash) / 1e9,
    minimumTarget: 0.5
  }));

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Active':
        return <Badge className="bg-green-100 text-green-800">Active</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  // Format daily cash flows for the FCF statement
  const formatCashFlowData = (flows: DailyCashFlow[]) => {
    return flows?.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()) || [];
  };

  const calculateNetCashFlow = (flow: DailyCashFlow) => {
    const operating = parseFloat(flow.operatingInflows) - parseFloat(flow.operatingOutflows);
    const investing = parseFloat(flow.investingInflows) - parseFloat(flow.investingOutflows);
    const financing = parseFloat(flow.financingInflows) - parseFloat(flow.financingOutflows);
    return operating + investing + financing;
  };

  const sortedDailyCashFlows = formatCashFlowData(dailyCashFlows);

  // Show loading states
  if (positionsLoading || forecastsLoading || dailyFlowsLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="animate-pulse">
                  <div className="h-4 bg-slate-200 rounded mb-2"></div>
                  <div className="h-8 bg-slate-200 rounded mb-2"></div>
                  <div className="h-3 bg-slate-200 rounded"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // Mock additional cash data for comprehensive view
  const bankTree = [
    { bank: 'JPMorgan Chase', entity: 'US Parent', available: 845000000, restricted: 155000000, sweepTarget: 500000000 },
    { bank: 'HSBC', entity: 'UK Sub', available: 320000000, restricted: 80000000, sweepTarget: 200000000 },
    { bank: 'Deutsche Bank', entity: 'EU Sub', available: 180000000, restricted: 20000000, sweepTarget: 150000000 },
    { bank: 'BNP Paribas', entity: 'EU Sub', available: 95000000, restricted: 5000000, sweepTarget: 75000000 },
  ];

  const liquidityLadder = [
    { maturity: 'Overnight', amount: 500000000, facility: 'Money Market', rate: 5.25 },
    { maturity: '7 Days', amount: 300000000, facility: 'Time Deposit', rate: 5.15 },
    { maturity: '30 Days', amount: 200000000, facility: 'CD', rate: 5.05 },
    { maturity: '90 Days', amount: 150000000, facility: 'Commercial Paper', rate: 4.95 },
    { maturity: '1 Year', amount: 2000000000, facility: 'Revolver', rate: 0.00 },
  ];

  const thirteenWeekForecast = [
    { week: 1, actual: 245000000, forecast: 250000000, variance: -5000000 },
    { week: 2, actual: 180000000, forecast: 175000000, variance: 5000000 },
    { week: 3, actual: null, forecast: 320000000, variance: null },
    { week: 4, actual: null, forecast: -85000000, variance: null },
    { week: 5, actual: null, forecast: 450000000, variance: null },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Cash Management</h1>
          <p className="text-muted-foreground">Bank positions, sweeps, forecasts, and liquidity ladder</p>
        </div>
      </div>

      <Tabs defaultValue="bank-tree" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="bank-tree">Bank Tree</TabsTrigger>
          <TabsTrigger value="forecasting">13-Week Forecast</TabsTrigger>
          <TabsTrigger value="liquidity">Liquidity Ladder</TabsTrigger>
          <TabsTrigger value="sweeps">Sweeps & Transfers</TabsTrigger>
        </TabsList>

        <TabsContent value="bank-tree" className="space-y-6">
          {/* KPI Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center space-x-2">
                  <DollarSign className="h-4 w-4 text-green-600" />
                  <div className="text-sm font-medium text-slate-600">Total Cash</div>
                </div>
                <div className="text-2xl font-bold">{formatCurrencyCompact(totalCash)}</div>
                <div className="text-xs text-slate-500">Across all accounts</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center space-x-2">
                  <TrendingUp className="h-4 w-4 text-blue-600" />
                  <div className="text-sm font-medium text-slate-600">Today's Net Flow</div>
                </div>
                <div className="text-2xl font-bold text-green-600">
                  {sortedDailyCashFlows[0] ? formatCurrencyCompact(calculateNetCashFlow(sortedDailyCashFlows[0])) : '$0'}
                </div>
                <div className="text-xs text-slate-500">Operating + Investing + Financing</div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4 text-purple-600" />
                  <div className="text-sm font-medium text-slate-600">7-Day Average</div>
                </div>
                <div className="text-2xl font-bold">
                  {sortedDailyCashFlows.length > 0 
                    ? formatCurrencyCompact(sortedDailyCashFlows.reduce((sum, flow) => sum + calculateNetCashFlow(flow), 0) / sortedDailyCashFlows.length)
                    : '$0'
                  }
                </div>
                <div className="text-xs text-slate-500">Daily net cash flow</div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center space-x-2">
                  <TrendingDown className="h-4 w-4 text-orange-600" />
                  <div className="text-sm font-medium text-slate-600">Available Liquidity</div>
                </div>
                <div className="text-2xl font-bold">{formatCurrencyCompact(availableCapacity)}</div>
                <div className="text-xs text-slate-500">After minimum cash target</div>
              </CardContent>
            </Card>
          </div>

          {/* Bank Tree with Available vs Restricted */}
          <Card>
            <CardHeader>
              <CardTitle>Bank Account Tree - Available vs Restricted Balances</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Bank / Entity</TableHead>
                      <TableHead className="text-right">Available</TableHead>
                      <TableHead className="text-right">Restricted</TableHead>
                      <TableHead className="text-right">Total Balance</TableHead>
                      <TableHead className="text-right">Sweep Target</TableHead>
                      <TableHead className="text-right">Excess/(Deficit)</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {bankTree.map((bank, index) => {
                      const totalBalance = bank.available + bank.restricted;
                      const excessDeficit = bank.available - bank.sweepTarget;
                      return (
                        <TableRow key={index}>
                          <TableCell>
                            <div>
                              <div className="font-medium">{bank.bank}</div>
                              <div className="text-sm text-slate-500">{bank.entity}</div>
                            </div>
                          </TableCell>
                          <TableCell className="text-right font-mono text-green-600">
                            {formatCurrency(bank.available, 0)}
                          </TableCell>
                          <TableCell className="text-right font-mono text-orange-600">
                            {formatCurrency(bank.restricted, 0)}
                          </TableCell>
                          <TableCell className="text-right font-mono font-semibold">
                            {formatCurrency(totalBalance, 0)}
                          </TableCell>
                          <TableCell className="text-right font-mono text-blue-600">
                            {formatCurrency(bank.sweepTarget, 0)}
                          </TableCell>
                          <TableCell className={`text-right font-mono ${excessDeficit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {excessDeficit >= 0 ? '+' : ''}{formatCurrency(excessDeficit, 0)}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="forecasting" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>13-Week Cash Flow Forecast vs Actual Variance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Week</TableHead>
                      <TableHead className="text-right">Forecast</TableHead>
                      <TableHead className="text-right">Actual</TableHead>
                      <TableHead className="text-right">Variance</TableHead>
                      <TableHead className="text-right">Variance %</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {thirteenWeekForecast.map((week) => {
                      const variancePercent = week.actual && week.variance ? 
                        (week.variance / week.forecast) * 100 : null;
                      return (
                        <TableRow key={week.week}>
                          <TableCell className="font-medium">Week {week.week}</TableCell>
                          <TableCell className="text-right font-mono">
                            {formatCurrency(week.forecast, 0)}
                          </TableCell>
                          <TableCell className="text-right font-mono">
                            {week.actual ? formatCurrency(week.actual, 0) : '-'}
                          </TableCell>
                          <TableCell className={`text-right font-mono ${
                            week.variance === null ? '' :
                            week.variance >= 0 ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {week.variance ? 
                              (week.variance >= 0 ? '+' : '') + formatCurrency(week.variance, 0) : '-'}
                          </TableCell>
                          <TableCell className={`text-right font-mono ${
                            variancePercent === null ? '' :
                            variancePercent >= 0 ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {variancePercent ? 
                              (variancePercent >= 0 ? '+' : '') + variancePercent.toFixed(1) + '%' : '-'}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="liquidity" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Liquidity Ladder - Available Facilities</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Maturity</TableHead>
                      <TableHead>Facility Type</TableHead>
                      <TableHead className="text-right">Amount Available</TableHead>
                      <TableHead className="text-right">Rate</TableHead>
                      <TableHead className="text-right">Utilization</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {liquidityLadder.map((facility, index) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">{facility.maturity}</TableCell>
                        <TableCell>{facility.facility}</TableCell>
                        <TableCell className="text-right font-mono font-semibold">
                          {formatCurrency(facility.amount, 0)}
                        </TableCell>
                        <TableCell className="text-right font-mono">
                          {facility.rate > 0 ? facility.rate.toFixed(2) + '%' : 'Undrawn'}
                        </TableCell>
                        <TableCell className="text-right">
                          <Badge variant={facility.rate === 0 ? 'secondary' : 'default'}>
                            {facility.rate === 0 ? 'Available' : 'Invested'}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sweeps" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Cash Sweeps & Transfers</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 border rounded-lg">
                    <h4 className="font-medium mb-2">Automatic Sweeps</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Daily sweep target:</span>
                        <span className="font-mono">$500M</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Last sweep executed:</span>
                        <span>Today 6:00 PM EST</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Amount swept:</span>
                        <span className="font-mono text-green-600">+$127M</span>
                      </div>
                    </div>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <h4 className="font-medium mb-2">Manual Transfers</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Pending transfers:</span>
                        <span className="font-mono">2</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Total amount:</span>
                        <span className="font-mono">$50M</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Settlement date:</span>
                        <span>Tomorrow</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="forecasting" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Cash Flow Forecasting & Scenario Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="week" />
                    <YAxis tickFormatter={(value) => `$${value}B`} />
                    <Tooltip formatter={(value, name) => [
                      name === 'projectedCash' ? `$${value}B` : `$${value}B`,
                      name === 'projectedCash' ? 'Projected Cash' : 'Minimum Target'
                    ]} />
                    <Line 
                      type="monotone" 
                      dataKey="projectedCash" 
                      stroke="hsl(var(--chart-2))" 
                      strokeWidth={2}
                      name="Projected Cash"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="minimumTarget" 
                      stroke="hsl(var(--destructive))" 
                      strokeDasharray="5 5"
                      name="Minimum Target"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}