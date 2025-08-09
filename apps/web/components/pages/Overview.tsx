'use client';

import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatCurrency, formatCurrencyCompact } from '../../../packages/utils/src/index';
import type { CashPosition, DailyCashFlow, FxRate, DebtInstrument } from '../../../packages/schemas/src/index';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  Calendar,
  Landmark,
  Target,
  Shield
} from 'lucide-react';

export function Overview() {
  const { data: cashPositions = [], isLoading: positionsLoading } = useQuery<CashPosition[]>({
    queryKey: ['/api/cash-positions'],
  });

  const { data: dailyCashFlows = [], isLoading: flowsLoading } = useQuery<DailyCashFlow[]>({
    queryKey: ['/api/daily-cash-flows'],
  });

  const { data: fxRates = [], isLoading: fxLoading } = useQuery<FxRate[]>({
    queryKey: ['/api/fx-rates'],
  });

  const { data: debtInstruments = [], isLoading: debtLoading } = useQuery<DebtInstrument[]>({
    queryKey: ['/api/debt-instruments'],
  });

  // Calculate key metrics
  const totalCash = cashPositions.reduce((sum, pos) => sum + parseFloat(pos.balance), 0);
  const totalDebt = debtInstruments.reduce((sum, debt) => sum + parseFloat(debt.principalAmount), 0);
  
  const todayFlow = dailyCashFlows[0];
  const todayNetFlow = todayFlow ? 
    parseFloat(todayFlow.operatingInflows) - parseFloat(todayFlow.operatingOutflows) +
    parseFloat(todayFlow.investingInflows) - parseFloat(todayFlow.investingOutflows) +
    parseFloat(todayFlow.financingInflows) - parseFloat(todayFlow.financingOutflows) : 0;

  const weeklyAverage = dailyCashFlows.length > 0 ? 
    dailyCashFlows.slice(0, 7).reduce((sum, flow) => {
      const netFlow = parseFloat(flow.operatingInflows) - parseFloat(flow.operatingOutflows) +
                     parseFloat(flow.investingInflows) - parseFloat(flow.investingOutflows) +
                     parseFloat(flow.financingInflows) - parseFloat(flow.financingOutflows);
      return sum + netFlow;
    }, 0) / Math.min(7, dailyCashFlows.length) : 0;

  // Format chart data
  const cashFlowChartData = dailyCashFlows.slice(0, 7).reverse().map((flow) => ({
    date: new Date(flow.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    operating: (parseFloat(flow.operatingInflows) - parseFloat(flow.operatingOutflows)) / 1e6,
    investing: (parseFloat(flow.investingInflows) - parseFloat(flow.investingOutflows)) / 1e6,
    financing: (parseFloat(flow.financingInflows) - parseFloat(flow.financingOutflows)) / 1e6,
  }));

  const fxRateChartData = fxRates.slice(0, 5).map((rate) => ({
    pair: rate.currencyPair,
    rate: parseFloat(rate.spotRate),
    change: parseFloat(rate.changePercent),
  }));

  if (positionsLoading || flowsLoading || fxLoading || debtLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="space-y-6">
      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <DollarSign className="h-4 w-4 text-green-600" />
              <div className="text-sm font-medium text-slate-600">Total Cash</div>
            </div>
            <div className="text-2xl font-bold">{formatCurrencyCompact(totalCash)}</div>
            <div className="text-xs text-slate-500">Across {cashPositions.length} accounts</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-4 w-4 text-blue-600" />
              <div className="text-sm font-medium text-slate-600">Today's Net Flow</div>
            </div>
            <div className={`text-2xl font-bold ${todayNetFlow >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {todayNetFlow >= 0 ? '+' : ''}{formatCurrencyCompact(todayNetFlow)}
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
            <div className={`text-2xl font-bold ${weeklyAverage >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {weeklyAverage >= 0 ? '+' : ''}{formatCurrencyCompact(weeklyAverage)}
            </div>
            <div className="text-xs text-slate-500">Daily net cash flow</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Landmark className="h-4 w-4 text-orange-600" />
              <div className="text-sm font-medium text-slate-600">Total Debt</div>
            </div>
            <div className="text-2xl font-bold">{formatCurrencyCompact(totalDebt)}</div>
            <div className="text-xs text-slate-500">{debtInstruments.length} instruments</div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Cash Flow Trends */}
        <Card>
          <CardHeader>
            <CardTitle>7-Day Cash Flow Trends</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={cashFlowChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis tickFormatter={(value) => `$${value}M`} />
                  <Tooltip formatter={(value, name) => [`$${value}M`, name]} />
                  <Bar dataKey="operating" stackId="a" fill="hsl(var(--chart-1))" name="Operating" />
                  <Bar dataKey="investing" stackId="a" fill="hsl(var(--chart-2))" name="Investing" />
                  <Bar dataKey="financing" stackId="a" fill="hsl(var(--chart-3))" name="Financing" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* FX Rate Overview */}
        <Card>
          <CardHeader>
            <CardTitle>FX Rate Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {fxRates.slice(0, 5).map((rate) => (
                <div key={rate.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <div className="font-medium">{rate.currencyPair}</div>
                    <div className="text-sm text-slate-500">{rate.tenor}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono font-medium">{parseFloat(rate.spotRate).toFixed(4)}</div>
                    <div className={`text-sm ${parseFloat(rate.changePercent) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {parseFloat(rate.changePercent) >= 0 ? '+' : ''}{rate.changePercent}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions & Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Treasury Alerts */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <AlertTriangle className="h-4 w-4 text-orange-500" />
              <span>Treasury Alerts</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-orange-50 border border-orange-200 rounded-lg">
              <div>
                <div className="font-medium text-orange-800">Cash Threshold</div>
                <div className="text-sm text-orange-600">HSBC account below $300M</div>
              </div>
              <Badge variant="outline" className="text-orange-700 border-orange-300">
                Warning
              </Badge>
            </div>
            <div className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <div>
                <div className="font-medium text-blue-800">Rate Hedge</div>
                <div className="text-sm text-blue-600">EUR/USD hedge expires in 5 days</div>
              </div>
              <Badge variant="outline" className="text-blue-700 border-blue-300">
                Info
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button variant="outline" className="w-full justify-start">
              <Shield className="h-4 w-4 mr-2" />
              Record New Hedge
            </Button>
            <Button variant="outline" className="w-full justify-start">
              <Target className="h-4 w-4 mr-2" />
              Execute Share Buyback
            </Button>
            <Button variant="outline" className="w-full justify-start">
              <Landmark className="h-4 w-4 mr-2" />
              Issue New Debt
            </Button>
          </CardContent>
        </Card>

        {/* Market Summary */}
        <Card>
          <CardHeader>
            <CardTitle>Market Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span className="text-slate-600">10Y Treasury</span>
              <span className="font-mono font-medium">4.25%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Fed Funds Rate</span>
              <span className="font-mono font-medium">5.50%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">DXY Index</span>
              <span className="font-mono font-medium">103.45</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">VIX</span>
              <span className="font-mono font-medium">18.2</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}