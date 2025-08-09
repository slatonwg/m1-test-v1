'use client';

import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatCurrency, formatCurrencyCompact } from '../../../packages/utils/src/index';
import type { CashPosition, DailyCashFlow, FxRate, DebtInstrument } from '../../../packages/schemas/src/index';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  Calendar,
  Landmark,
  Target,
  Shield,
  Activity,
  Percent,
  Globe,
  Bell
} from 'lucide-react';

export function Dashboard() {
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

  // Calculate key dashboard metrics
  const totalCash = cashPositions.reduce((sum, pos) => sum + parseFloat(pos.balance), 0);
  const totalDebt = debtInstruments.reduce((sum, debt) => sum + parseFloat(debt.principalAmount), 0);
  
  const todayFlow = dailyCashFlows[0];
  const todayNetFlow = todayFlow ? 
    parseFloat(todayFlow.operatingInflows) - parseFloat(todayFlow.operatingOutflows) +
    parseFloat(todayFlow.investingInflows) - parseFloat(todayFlow.investingOutflows) +
    parseFloat(todayFlow.financingInflows) - parseFloat(todayFlow.financingOutflows) : 0;

  // Calculate 7-day and 30-day cash ladder
  const sevenDayFlow = dailyCashFlows.slice(0, 7).reduce((sum, flow) => {
    const netFlow = parseFloat(flow.operatingInflows) - parseFloat(flow.operatingOutflows) +
                   parseFloat(flow.investingInflows) - parseFloat(flow.investingOutflows) +
                   parseFloat(flow.financingInflows) - parseFloat(flow.financingOutflows);
    return sum + netFlow;
  }, 0);

  const thirtyDayFlow = dailyCashFlows.slice(0, 30).reduce((sum, flow) => {
    const netFlow = parseFloat(flow.operatingInflows) - parseFloat(flow.operatingOutflows) +
                   parseFloat(flow.investingInflows) - parseFloat(flow.investingOutflows) +
                   parseFloat(flow.financingInflows) - parseFloat(flow.financingOutflows);
    return sum + netFlow;
  }, 0);

  // Mock additional metrics for dashboard tiles
  const fxCoverageVsPolicy = 78; // % of exposures hedged vs policy target of 80%
  const cfar99 = 12.5; // Cash Flow at Risk 99% confidence in millions
  const ratesDv01 = 85000; // Dollar value of 1bp move
  const interestSensitivity = -2.3; // Millions per 100bp rate move

  // Debt maturities in next 180 days
  const next180Days = new Date();
  next180Days.setDate(next180Days.getDate() + 180);
  const upcomingMaturities = debtInstruments.filter(debt => 
    new Date(debt.maturityDate) <= next180Days
  );
  const upcomingMaturityAmount = upcomingMaturities.reduce((sum, debt) => 
    sum + parseFloat(debt.principalAmount), 0
  );

  // 10b5-1 status (mock)
  const repurchaseStatus = {
    planActive: true,
    executed: 287000000,
    remaining: 213000000,
    nextTradeDate: '2025-08-12',
    inBlackout: false
  };

  // What moved feed (mock recent significant changes)
  const whatMoved = [
    { item: 'EUR/USD', change: '+0.0047', impact: '+$1.2M MTM', time: '2 hours ago', severity: 'medium' },
    { item: 'JPY Bank Sweep', change: '+¥2.1B', impact: 'Liquidity improved', time: '4 hours ago', severity: 'low' },
    { item: '10Y Treasury', change: '+12bp', impact: '-$850K MTM', time: '6 hours ago', severity: 'high' },
    { item: 'SOFR Fixing', change: '+2bp', impact: '-$340K DV01', time: '1 day ago', severity: 'low' },
  ];

  // Cash ladder data for chart
  const cashLadderData = [
    { period: 'Today', amount: todayNetFlow / 1e6, cumulative: totalCash / 1e6 },
    { period: '7D', amount: sevenDayFlow / 1e6, cumulative: (totalCash + sevenDayFlow) / 1e6 },
    { period: '30D', amount: thirtyDayFlow / 1e6, cumulative: (totalCash + thirtyDayFlow) / 1e6 },
    { period: '90D', amount: -45.2, cumulative: (totalCash + thirtyDayFlow - 45200000) / 1e6 },
  ];

  if (positionsLoading || flowsLoading || fxLoading || debtLoading) {
    return <div>Loading dashboard...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Treasury Dashboard</h1>
          <p className="text-muted-foreground">Real-time treasury metrics and alerts</p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="text-green-700 border-green-300">
            <Activity className="h-3 w-3 mr-1" />
            All Systems Operational
          </Badge>
        </div>
      </div>

      {/* Key Metrics Tiles */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Cash Today */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <DollarSign className="h-4 w-4 text-green-600" />
              <div className="text-sm font-medium text-slate-600">Cash Today</div>
            </div>
            <div className="text-2xl font-bold">{formatCurrencyCompact(totalCash)}</div>
            <div className="text-xs text-slate-500">
              Net flow: {todayNetFlow >= 0 ? '+' : ''}{formatCurrencyCompact(todayNetFlow)}
            </div>
          </CardContent>
        </Card>

        {/* FX Coverage vs Policy */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Globe className="h-4 w-4 text-blue-600" />
              <div className="text-sm font-medium text-slate-600">FX Coverage</div>
            </div>
            <div className="text-2xl font-bold text-orange-600">{fxCoverageVsPolicy}%</div>
            <div className="text-xs text-slate-500">Target: 80% (2% below)</div>
          </CardContent>
        </Card>

        {/* CFaR Snapshot */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <TrendingDown className="h-4 w-4 text-red-600" />
              <div className="text-sm font-medium text-slate-600">CFaR (99%)</div>
            </div>
            <div className="text-2xl font-bold">${cfar99}M</div>
            <div className="text-xs text-slate-500">30-day horizon</div>
          </CardContent>
        </Card>

        {/* Rates DV01 */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Percent className="h-4 w-4 text-purple-600" />
              <div className="text-sm font-medium text-slate-600">Rates DV01</div>
            </div>
            <div className="text-2xl font-bold">${(ratesDv01/1000).toFixed(0)}K</div>
            <div className="text-xs text-slate-500">Per 1bp move</div>
          </CardContent>
        </Card>
      </div>

      {/* Secondary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Debt Next 180d */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Landmark className="h-4 w-4 text-orange-600" />
              <div className="text-sm font-medium text-slate-600">Debt Maturities (180d)</div>
            </div>
            <div className="text-2xl font-bold">{formatCurrencyCompact(upcomingMaturityAmount)}</div>
            <div className="text-xs text-slate-500">{upcomingMaturities.length} instruments</div>
          </CardContent>
        </Card>

        {/* 10b5-1 Status */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Target className="h-4 w-4 text-green-600" />
              <div className="text-sm font-medium text-slate-600">10b5-1 Status</div>
            </div>
            <div className="text-2xl font-bold text-green-600">Active</div>
            <div className="text-xs text-slate-500">
              Next trade: {new Date(repurchaseStatus.nextTradeDate).toLocaleDateString()}
            </div>
          </CardContent>
        </Card>

        {/* Interest Sensitivity */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-4 w-4 text-blue-600" />
              <div className="text-sm font-medium text-slate-600">Rate Sensitivity</div>
            </div>
            <div className="text-2xl font-bold">${Math.abs(interestSensitivity)}M</div>
            <div className="text-xs text-slate-500">Per 100bp move</div>
          </CardContent>
        </Card>
      </div>

      {/* Charts and Detailed Views */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Cash Ladder */}
        <Card>
          <CardHeader>
            <CardTitle>Cash Flow Ladder (7/30-day)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={cashLadderData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="period" />
                  <YAxis tickFormatter={(value) => `$${value}M`} />
                  <Tooltip formatter={(value, name) => [`$${value}M`, name]} />
                  <Bar dataKey="amount" fill="hsl(var(--chart-1))" name="Net Flow" />
                  <Line 
                    type="monotone" 
                    dataKey="cumulative" 
                    stroke="hsl(var(--chart-2))" 
                    strokeWidth={2}
                    name="Cumulative Cash"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* What Moved Feed */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Bell className="h-4 w-4" />
              <span>What Moved?</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {whatMoved.map((item, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-medium">{item.item}</span>
                      <Badge 
                        variant={item.severity === 'high' ? 'destructive' : 
                               item.severity === 'medium' ? 'default' : 'secondary'}
                        className="text-xs"
                      >
                        {item.change}
                      </Badge>
                    </div>
                    <div className="text-sm text-slate-600">{item.impact}</div>
                  </div>
                  <div className="text-xs text-slate-500">{item.time}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button variant="outline" className="h-auto p-4 flex flex-col items-center space-y-2">
              <Shield className="h-6 w-6" />
              <span className="text-sm">Record Hedge</span>
            </Button>
            <Button variant="outline" className="h-auto p-4 flex flex-col items-center space-y-2">
              <Target className="h-6 w-6" />
              <span className="text-sm">Execute Buyback</span>
            </Button>
            <Button variant="outline" className="h-auto p-4 flex flex-col items-center space-y-2">
              <Landmark className="h-6 w-6" />
              <span className="text-sm">Issue Debt</span>
            </Button>
            <Button variant="outline" className="h-auto p-4 flex flex-col items-center space-y-2">
              <Activity className="h-6 w-6" />
              <span className="text-sm">View Workflows</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}