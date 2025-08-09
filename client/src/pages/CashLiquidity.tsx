import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Brain, TrendingUp, TrendingDown, DollarSign, Calendar } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { apiRequest } from "@/lib/queryClient";
import { formatCurrency, formatCurrencyCompact } from "../../../packages/utils/src/index";
import type { DailyCashFlow, CashFlowLineItem, CashPosition, CashForecast } from "../../../packages/schemas/src/index";

export default function CashLiquidity() {
  const queryClient = useQueryClient();
  
  const { data: cashPositions = [], isLoading: positionsLoading } = useQuery<CashPosition[]>({
    queryKey: ["/api/cash-positions"],
  });

  const { data: cashForecasts = [], isLoading: forecastsLoading } = useQuery<CashForecast[]>({
    queryKey: ["/api/cash-forecasts?scenario=Base"],
  });

  const { data: dailyCashFlows = [], isLoading: dailyFlowsLoading } = useQuery<DailyCashFlow[]>({
    queryKey: ["/api/daily-cash-flows"]
  });

  const explainDriversMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/copilot/query", {
        query: "Explain cash flow drivers",
        type: "cash-drivers"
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

          {/* Detailed Daily Cash Flow Statement */}
          <Card>
            <CardHeader>
              <CardTitle>Daily Free Cash Flow Statement (Last 7 Days)</CardTitle>
            </CardHeader>
            <CardContent>
              {dailyFlowsLoading ? (
                <div className="space-y-3">
                  {Array.from({ length: 10 }).map((_, i) => (
                    <div key={i} className="h-12 bg-slate-100 rounded animate-pulse" />
                  ))}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-48 font-semibold">Cash Flow Category</TableHead>
                        {sortedDailyCashFlows.map((flow) => (
                          <TableHead key={flow.id} className="text-right font-semibold min-w-32">
                            {new Date(flow.date).toLocaleDateString('en-US', { 
                              month: 'short', 
                              day: 'numeric',
                              weekday: 'short'
                            })}
                          </TableHead>
                        ))}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {/* Opening Balance Row */}
                      <TableRow className="bg-slate-50">
                        <TableCell className="font-semibold text-slate-700">Opening Cash Balance</TableCell>
                        {sortedDailyCashFlows.map((flow) => (
                          <TableCell key={flow.id} className="text-right font-mono font-semibold">
                            {formatCurrency(parseFloat(flow.openingBalance))}
                          </TableCell>
                        ))}
                      </TableRow>

                      {/* Operating Activities Section */}
                      <TableRow className="bg-green-50">
                        <TableCell className="font-semibold text-green-800 pl-0">OPERATING ACTIVITIES</TableCell>
                        {sortedDailyCashFlows.map((flow) => (
                          <TableCell key={flow.id} className="bg-green-50"></TableCell>
                        ))}
                      </TableRow>
                      
                      <TableRow>
                        <TableCell className="pl-4 text-slate-600">Operating Inflows</TableCell>
                        {sortedDailyCashFlows.map((flow) => (
                          <TableCell key={flow.id} className="text-right font-mono text-green-600">
                            +{formatCurrency(parseFloat(flow.operatingInflows))}
                          </TableCell>
                        ))}
                      </TableRow>
                      
                      <TableRow>
                        <TableCell className="pl-4 text-slate-600">Operating Outflows</TableCell>
                        {sortedDailyCashFlows.map((flow) => (
                          <TableCell key={flow.id} className="text-right font-mono text-red-600">
                            -{formatCurrency(parseFloat(flow.operatingOutflows))}
                          </TableCell>
                        ))}
                      </TableRow>
                      
                      <TableRow className="border-b-2">
                        <TableCell className="font-semibold text-green-800">Net Operating Cash Flow</TableCell>
                        {sortedDailyCashFlows.map((flow) => {
                          const netOperating = parseFloat(flow.operatingInflows) - parseFloat(flow.operatingOutflows);
                          return (
                            <TableCell key={flow.id} className={`text-right font-mono font-semibold ${netOperating >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                              {netOperating >= 0 ? '+' : ''}{formatCurrency(netOperating)}
                            </TableCell>
                          );
                        })}
                      </TableRow>

                      {/* Investing Activities Section */}
                      <TableRow className="bg-blue-50">
                        <TableCell className="font-semibold text-blue-800 pl-0">INVESTING ACTIVITIES</TableCell>
                        {sortedDailyCashFlows.map((flow) => (
                          <TableCell key={flow.id} className="bg-blue-50"></TableCell>
                        ))}
                      </TableRow>
                      
                      <TableRow>
                        <TableCell className="pl-4 text-slate-600">Investing Inflows</TableCell>
                        {sortedDailyCashFlows.map((flow) => (
                          <TableCell key={flow.id} className="text-right font-mono text-blue-600">
                            {parseFloat(flow.investingInflows) > 0 ? `+${formatCurrency(parseFloat(flow.investingInflows))}` : '-'}
                          </TableCell>
                        ))}
                      </TableRow>
                      
                      <TableRow>
                        <TableCell className="pl-4 text-slate-600">Investing Outflows</TableCell>
                        {sortedDailyCashFlows.map((flow) => (
                          <TableCell key={flow.id} className="text-right font-mono text-red-600">
                            {parseFloat(flow.investingOutflows) > 0 ? `-${formatCurrency(parseFloat(flow.investingOutflows))}` : '-'}
                          </TableCell>
                        ))}
                      </TableRow>
                      
                      <TableRow className="border-b-2">
                        <TableCell className="font-semibold text-blue-800">Net Investing Cash Flow</TableCell>
                        {sortedDailyCashFlows.map((flow) => {
                          const netInvesting = parseFloat(flow.investingInflows) - parseFloat(flow.investingOutflows);
                          return (
                            <TableCell key={flow.id} className={`text-right font-mono font-semibold ${netInvesting >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
                              {netInvesting === 0 ? '-' : (netInvesting >= 0 ? '+' : '') + formatCurrency(netInvesting)}
                            </TableCell>
                          );
                        })}
                      </TableRow>

                      {/* Financing Activities Section */}
                      <TableRow className="bg-purple-50">
                        <TableCell className="font-semibold text-purple-800 pl-0">FINANCING ACTIVITIES</TableCell>
                        {sortedDailyCashFlows.map((flow) => (
                          <TableCell key={flow.id} className="bg-purple-50"></TableCell>
                        ))}
                      </TableRow>
                      
                      <TableRow>
                        <TableCell className="pl-4 text-slate-600">Financing Inflows</TableCell>
                        {sortedDailyCashFlows.map((flow) => (
                          <TableCell key={flow.id} className="text-right font-mono text-purple-600">
                            {parseFloat(flow.financingInflows) > 0 ? `+${formatCurrency(parseFloat(flow.financingInflows))}` : '-'}
                          </TableCell>
                        ))}
                      </TableRow>
                      
                      <TableRow>
                        <TableCell className="pl-4 text-slate-600">Financing Outflows</TableCell>
                        {sortedDailyCashFlows.map((flow) => (
                          <TableCell key={flow.id} className="text-right font-mono text-red-600">
                            {parseFloat(flow.financingOutflows) > 0 ? `-${formatCurrency(parseFloat(flow.financingOutflows))}` : '-'}
                          </TableCell>
                        ))}
                      </TableRow>
                      
                      <TableRow className="border-b-2">
                        <TableCell className="font-semibold text-purple-800">Net Financing Cash Flow</TableCell>
                        {sortedDailyCashFlows.map((flow) => {
                          const netFinancing = parseFloat(flow.financingInflows) - parseFloat(flow.financingOutflows);
                          return (
                            <TableCell key={flow.id} className={`text-right font-mono font-semibold ${netFinancing >= 0 ? 'text-purple-600' : 'text-red-600'}`}>
                              {netFinancing === 0 ? '-' : (netFinancing >= 0 ? '+' : '') + formatCurrency(netFinancing)}
                            </TableCell>
                          );
                        })}
                      </TableRow>

                      {/* Total Net Cash Flow */}
                      <TableRow className="bg-slate-100 border-t-2">
                        <TableCell className="font-bold text-slate-900">NET CASH FLOW</TableCell>
                        {sortedDailyCashFlows.map((flow) => {
                          const totalNetFlow = calculateNetCashFlow(flow);
                          return (
                            <TableCell key={flow.id} className={`text-right font-mono font-bold ${totalNetFlow >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                              {totalNetFlow >= 0 ? '+' : ''}{formatCurrency(totalNetFlow)}
                            </TableCell>
                          );
                        })}
                      </TableRow>

                      {/* Ending Balance Row */}
                      <TableRow className="bg-slate-50 border-t">
                        <TableCell className="font-bold text-slate-900">Ending Cash Balance</TableCell>
                        {sortedDailyCashFlows.map((flow) => (
                          <TableCell key={flow.id} className="text-right font-mono font-bold">
                            {formatCurrency(parseFloat(flow.endingBalance))}
                          </TableCell>
                        ))}
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="positions" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Cash Forecast Chart */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>12-Week Cash Forecast</CardTitle>
                  <div className="flex space-x-2">
                    <select className="text-sm border border-slate-300 rounded-md px-3 py-1">
                      <option>Base Case</option>
                      <option>Stress Case</option>
                      <option>Upside Case</option>
                    </select>
                <Button size="sm">Export CSV</Button>
              </div>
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
        </div>
        
        {/* Cash Summary & AI Insights */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Cash Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between">
                <span className="text-slate-600">Current Cash</span>
                <span className="font-semibold">{formatCurrency(totalCash)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Revolving Credit</span>
                <span className="font-semibold">{formatCurrency(revolvingCredit)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Total Liquidity</span>
                <span className="font-semibold">{formatCurrency(totalLiquidity)}</span>
              </div>
              <hr className="border-slate-200" />
              <div className="flex justify-between">
                <span className="text-slate-600">Min Cash Target</span>
                <span className="font-semibold">{formatCurrency(minCashTarget)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Available Capacity</span>
                <span className="font-semibold text-green-600">{formatCurrency(availableCapacity)}</span>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>AI Insights</CardTitle>
            </CardHeader>
            <CardContent>
              <Button 
                className="w-full bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100"
                onClick={() => explainDriversMutation.mutate()}
                disabled={explainDriversMutation.isPending}
              >
                <Brain className="w-4 h-4 mr-2" />
                {explainDriversMutation.isPending ? 'Analyzing...' : 'Explain Cash Flow Drivers'}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

          {/* Bank Accounts Table */}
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
                      cashPositions?.map((position: any) => (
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
