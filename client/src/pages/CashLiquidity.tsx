import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Brain } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { apiRequest } from "@/lib/queryClient";

export default function CashLiquidity() {
  const queryClient = useQueryClient();
  
  const { data: cashPositions, isLoading: positionsLoading } = useQuery({
    queryKey: ["/api/cash-positions"],
  });

  const { data: cashForecasts, isLoading: forecastsLoading } = useQuery({
    queryKey: ["/api/cash-forecasts"],
    queryParams: { scenario: "Base" }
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
  const totalCash = cashPositions?.reduce((sum: number, pos: any) => 
    sum + parseFloat(pos.balance), 0) || 0;
  
  const revolvingCredit = 2000000000; // Mock data
  const totalLiquidity = totalCash + revolvingCredit;
  const minCashTarget = 500000000;
  const availableCapacity = totalLiquidity - minCashTarget;

  // Format chart data
  const chartData = cashForecasts?.map((forecast: any, index: number) => ({
    week: `Week ${forecast.week}`,
    projectedCash: parseFloat(forecast.projectedCash) / 1e9,
    minimumTarget: 0.5
  })) || [];

  const formatCurrency = (amount: number, decimals = 1) => {
    if (amount >= 1e9) return `$${(amount / 1e9).toFixed(decimals)}B`;
    if (amount >= 1e6) return `$${(amount / 1e6).toFixed(0)}M`;
    return `$${amount.toFixed(0)}`;
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Active':
        return <Badge className="bg-green-100 text-green-800">Active</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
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
    </div>
  );
}
