'use client';

import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatCurrency, formatCurrencyCompact } from '../../../packages/utils/src/index';
import type { DebtInstrument } from '../../../packages/schemas/src/index';
import { Landmark, Calendar, Percent, TrendingUp } from 'lucide-react';

export function DebtCapitalMarkets() {
  const { data: debtInstruments = [], isLoading } = useQuery<DebtInstrument[]>({
    queryKey: ['/api/debt-instruments'],
  });

  if (isLoading) {
    return <div>Loading debt instruments...</div>;
  }

  // Mock comprehensive debt data
  const debtPortfolio = [
    { id: 1, issuer: 'Company Corp', type: 'Term Loan', principal: 500000000, coupon: 'SOFR+175bp', maturity: '2026-03-15', rating: 'BBB+', covenant: 'Net Leverage < 3.0x' },
    { id: 2, issuer: 'Company Corp', type: 'Revolver', principal: 1000000000, coupon: 'SOFR+125bp', maturity: '2028-06-30', rating: 'BBB+', covenant: 'Interest Coverage > 4.0x' },
    { id: 3, issuer: 'Company Corp', type: 'Senior Notes', principal: 750000000, coupon: '4.250%', maturity: '2030-11-01', rating: 'BBB', covenant: 'Total Debt/EBITDA < 3.5x' },
    { id: 4, issuer: 'Company Corp', type: 'Senior Notes', principal: 600000000, coupon: '3.875%', maturity: '2025-08-15', rating: 'BBB', covenant: 'Asset Coverage > 1.5x' },
  ];

  const maturityWall = [
    { year: 2025, amount: 600000000, instruments: 1, avgCoupon: 3.875 },
    { year: 2026, amount: 500000000, instruments: 1, avgCoupon: 4.25 },
    { year: 2027, amount: 0, instruments: 0, avgCoupon: 0 },
    { year: 2028, amount: 1000000000, instruments: 1, avgCoupon: 4.75 },
    { year: 2029, amount: 0, instruments: 0, avgCoupon: 0 },
    { year: 2030, amount: 750000000, instruments: 1, avgCoupon: 4.25 },
  ];

  const covenantMonitoring = [
    { covenant: 'Net Leverage Ratio', current: 2.1, threshold: 3.0, headroom: 0.9, status: 'Pass', trend: 'Improving' },
    { covenant: 'Interest Coverage Ratio', current: 6.2, threshold: 4.0, headroom: 2.2, status: 'Pass', trend: 'Stable' },
    { covenant: 'Total Debt/EBITDA', current: 2.8, threshold: 3.5, headroom: 0.7, status: 'Pass', trend: 'Improving' },
    { covenant: 'Asset Coverage Ratio', current: 2.1, threshold: 1.5, headroom: 0.6, status: 'Pass', trend: 'Stable' },
  ];

  const revolverUtilization = {
    commitment: 1000000000,
    outstanding: 125000000,
    available: 875000000,
    utilizationRate: 12.5,
    avgUtilization: 15.2,
    cost: 'SOFR+125bp',
    letters: 45000000,
  };

  const interestExpenseForecast = [
    { scenario: 'Base Case (SOFR 4.75%)', q1: 28500000, q2: 29200000, q3: 30100000, q4: 30800000, annual: 118600000 },
    { scenario: 'Up 100bp', q1: 31200000, q2: 32100000, q3: 33200000, q4: 34000000, annual: 130500000 },
    { scenario: 'Down 100bp', q1: 25800000, q2: 26300000, q3: 27000000, q4: 27600000, annual: 106700000 },
  ];

  const swapOverlay = [
    { tradeId: 'IRS001', notional: 300000000, payRate: '3.750%', receiveRate: 'SOFR', maturity: '2028-03-15', mtm: 2400000, dv01: -85000 },
    { tradeId: 'IRS002', notional: 200000000, payRate: '4.125%', receiveRate: 'SOFR', maturity: '2030-06-30', mtm: -1800000, dv01: -125000 },
  ];

  const totalDebt = debtInstruments.reduce((sum, debt) => sum + parseFloat(debt.principalAmount), 0);
  const avgCoupon = debtInstruments.reduce((sum, debt) => sum + parseFloat(debt.coupon), 0) / debtInstruments.length;
  
  // Calculate weighted average maturity
  const weightedMaturity = debtInstruments.reduce((sum, debt) => {
    const weight = parseFloat(debt.principalAmount) / totalDebt;
    const yearsToMaturity = (new Date(debt.maturityDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24 * 365);
    return sum + (weight * yearsToMaturity);
  }, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Debt Capital Markets</h1>
          <p className="text-muted-foreground">Maturity wall, covenants, revolver utilization, and interest expense forecasts</p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700">
          <Landmark className="h-4 w-4 mr-2" />
          Issue New Debt
        </Button>
      </div>

      <Tabs defaultValue="maturity-wall" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="maturity-wall">Maturity Wall</TabsTrigger>
          <TabsTrigger value="covenants">Covenants</TabsTrigger>
          <TabsTrigger value="revolver">Revolver</TabsTrigger>
          <TabsTrigger value="forecasts">Interest Forecasts</TabsTrigger>
        </TabsList>

        <TabsContent value="maturity-wall" className="space-y-6">
      {/* KPI Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Landmark className="h-4 w-4 text-blue-600" />
              <div className="text-sm font-medium text-slate-600">Total Debt</div>
            </div>
            <div className="text-2xl font-bold">{formatCurrencyCompact(totalDebt)}</div>
            <div className="text-xs text-slate-500">{debtInstruments.length} instruments</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Percent className="h-4 w-4 text-green-600" />
              <div className="text-sm font-medium text-slate-600">Avg Coupon</div>
            </div>
            <div className="text-2xl font-bold">{avgCoupon.toFixed(2)}%</div>
            <div className="text-xs text-slate-500">Weighted average</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Calendar className="h-4 w-4 text-purple-600" />
              <div className="text-sm font-medium text-slate-600">Avg Maturity</div>
            </div>
            <div className="text-2xl font-bold">{weightedMaturity.toFixed(1)}y</div>
            <div className="text-xs text-slate-500">Weighted average</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-4 w-4 text-orange-600" />
              <div className="text-sm font-medium text-slate-600">Credit Rating</div>
            </div>
            <div className="text-2xl font-bold">A+</div>
            <div className="text-xs text-slate-500">S&P Rating</div>
          </CardContent>
        </Card>
      </div>

      {/* Debt Instruments Table */}
      <Card>
        <CardHeader>
          <CardTitle>Outstanding Debt Instruments</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ISIN</TableHead>
                <TableHead>Instrument Type</TableHead>
                <TableHead>Currency</TableHead>
                <TableHead className="text-right">Principal Amount</TableHead>
                <TableHead className="text-right">Coupon</TableHead>
                <TableHead>Maturity Date</TableHead>
                <TableHead>Issuer</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {debtInstruments.map((instrument) => (
                <TableRow key={instrument.id}>
                  <TableCell className="font-mono text-sm">{instrument.isin}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{instrument.instrumentType}</Badge>
                  </TableCell>
                  <TableCell className="font-medium">{instrument.currency}</TableCell>
                  <TableCell className="text-right font-mono">
                    {formatCurrency(parseFloat(instrument.principalAmount), 0)}
                  </TableCell>
                  <TableCell className="text-right font-mono">
                    {parseFloat(instrument.coupon).toFixed(3)}%
                  </TableCell>
                  <TableCell>
                    {new Date(instrument.maturityDate).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric'
                    })}
                  </TableCell>
                  <TableCell className="text-slate-600">{instrument.issuerEntity}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

          {/* Maturity Wall Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Debt Maturity Wall</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Year</TableHead>
                      <TableHead className="text-right">Amount Maturing</TableHead>
                      <TableHead className="text-right">Instruments</TableHead>
                      <TableHead className="text-right">Avg Coupon</TableHead>
                      <TableHead>Refinancing Risk</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {maturityWall.map((year) => (
                      <TableRow key={year.year}>
                        <TableCell className="font-medium">{year.year}</TableCell>
                        <TableCell className="text-right font-mono">
                          {year.amount > 0 ? formatCurrency(year.amount, 0) : '-'}
                        </TableCell>
                        <TableCell className="text-right">{year.instruments}</TableCell>
                        <TableCell className="text-right font-mono">
                          {year.avgCoupon > 0 ? `${year.avgCoupon.toFixed(2)}%` : '-'}
                        </TableCell>
                        <TableCell>
                          {year.amount > 500000000 ? 
                            <Badge variant="destructive">High</Badge> :
                            year.amount > 0 ? 
                            <Badge variant="default">Medium</Badge> :
                            <Badge variant="secondary">None</Badge>
                          }
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="covenants" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Covenant Monitoring & Compliance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Covenant</TableHead>
                      <TableHead className="text-right">Current</TableHead>
                      <TableHead className="text-right">Threshold</TableHead>
                      <TableHead className="text-right">Headroom</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Trend</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {covenantMonitoring.map((covenant, index) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">{covenant.covenant}</TableCell>
                        <TableCell className="text-right font-mono">{covenant.current.toFixed(1)}x</TableCell>
                        <TableCell className="text-right font-mono">{covenant.threshold.toFixed(1)}x</TableCell>
                        <TableCell className="text-right font-mono text-green-600">
                          {covenant.headroom.toFixed(1)}x
                        </TableCell>
                        <TableCell>
                          <Badge variant="default" className="text-green-700 bg-green-100">
                            {covenant.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-1">
                            {covenant.trend === 'Improving' ? 
                              <TrendingUp className="h-3 w-3 text-green-600" /> :
                              <span className="h-3 w-3 text-slate-400">−</span>
                            }
                            <span className="text-sm">{covenant.trend}</span>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="revolver" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Revolver Utilization</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Total Commitment</span>
                  <span className="font-mono">{formatCurrency(revolverUtilization.commitment, 0)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Outstanding</span>
                  <span className="font-mono text-red-600">{formatCurrency(revolverUtilization.outstanding, 0)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Letters of Credit</span>
                  <span className="font-mono text-orange-600">{formatCurrency(revolverUtilization.letters, 0)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Available</span>
                  <span className="font-mono text-green-600">{formatCurrency(revolverUtilization.available, 0)}</span>
                </div>
                <div className="pt-2 border-t">
                  <div className="flex justify-between">
                    <span className="text-sm font-medium">Utilization Rate</span>
                    <span className="font-mono">{revolverUtilization.utilizationRate.toFixed(1)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium">12M Average</span>
                    <span className="font-mono">{revolverUtilization.avgUtilization.toFixed(1)}%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Swap Overlay</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Trade ID</TableHead>
                        <TableHead className="text-right">Notional</TableHead>
                        <TableHead className="text-right">Pay Rate</TableHead>
                        <TableHead className="text-right">MTM</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {swapOverlay.map((swap, index) => (
                        <TableRow key={index}>
                          <TableCell className="font-mono text-sm">{swap.tradeId}</TableCell>
                          <TableCell className="text-right font-mono">
                            {formatCurrencyCompact(swap.notional)}
                          </TableCell>
                          <TableCell className="text-right font-mono">{swap.payRate}</TableCell>
                          <TableCell className={`text-right font-mono ${swap.mtm >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {swap.mtm >= 0 ? '+' : ''}{formatCurrency(swap.mtm, 0)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="forecasts" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Interest Expense Forecast (Base/Up/Down Cases)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Scenario</TableHead>
                      <TableHead className="text-right">Q1 2025</TableHead>
                      <TableHead className="text-right">Q2 2025</TableHead>
                      <TableHead className="text-right">Q3 2025</TableHead>
                      <TableHead className="text-right">Q4 2025</TableHead>
                      <TableHead className="text-right">Annual 2025</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {interestExpenseForecast.map((forecast, index) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">{forecast.scenario}</TableCell>
                        <TableCell className="text-right font-mono">{formatCurrencyCompact(forecast.q1)}</TableCell>
                        <TableCell className="text-right font-mono">{formatCurrencyCompact(forecast.q2)}</TableCell>
                        <TableCell className="text-right font-mono">{formatCurrencyCompact(forecast.q3)}</TableCell>
                        <TableCell className="text-right font-mono">{formatCurrencyCompact(forecast.q4)}</TableCell>
                        <TableCell className="text-right font-mono font-semibold">
                          {formatCurrencyCompact(forecast.annual)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}