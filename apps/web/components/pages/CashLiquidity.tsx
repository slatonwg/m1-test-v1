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
    queryKey: ['/api/cash-forecasts?scenario=Base'],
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

  return (
    <div className="space-y-6">
      <Tabs defaultValue="cash-statement" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="cash-statement">Cash Flow Statement</TabsTrigger>
          <TabsTrigger value="positions">Cash Positions</TabsTrigger>
          <TabsTrigger value="forecasting">Forecasting</TabsTrigger>
        </TabsList>

        <TabsContent value="cash-statement" className="space-y-6">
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

          {/* Rest of the component implementation... */}
          <Card>
            <CardHeader>
              <CardTitle>Daily Cash Flow Statement</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-64">Cash Flow Item</TableHead>
                      {sortedDailyCashFlows.slice(0, 7).map((flow) => (
                        <TableHead key={flow.id} className="text-right min-w-32">
                          {new Date(flow.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow className="bg-green-50">
                      <TableCell className="font-semibold text-green-800 pl-0">OPERATING ACTIVITIES</TableCell>
                      {sortedDailyCashFlows.slice(0, 7).map((flow) => (
                        <TableCell key={flow.id} className="bg-green-50"></TableCell>
                      ))}
                    </TableRow>
                    
                    <TableRow>
                      <TableCell className="pl-4 text-slate-600">Operating Inflows</TableCell>
                      {sortedDailyCashFlows.slice(0, 7).map((flow) => (
                        <TableCell key={flow.id} className="text-right font-mono text-green-600">
                          +{formatCurrency(parseFloat(flow.operatingInflows))}
                        </TableCell>
                      ))}
                    </TableRow>
                    
                    <TableRow>
                      <TableCell className="pl-4 text-slate-600">Operating Outflows</TableCell>
                      {sortedDailyCashFlows.slice(0, 7).map((flow) => (
                        <TableCell key={flow.id} className="text-right font-mono text-red-600">
                          -{formatCurrency(parseFloat(flow.operatingOutflows))}
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="positions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Bank Accounts by Institution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Bank</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Currency</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Balance</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Type</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-slate-200">
                    {positionsLoading ? (
                      <tr>
                        <td colSpan={5} className="px-6 py-4 text-center text-slate-500">Loading...</td>
                      </tr>
                    ) : (
                      cashPositions.map((position: CashPosition) => (
                        <tr key={position.id}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">
                            {position.bank}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                            {position.currency}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                            {formatCurrency(parseFloat(position.balance), 0)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                            {position.accountType}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {getStatusBadge(position.status)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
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