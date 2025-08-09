'use client';

import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatCurrency } from '../../../packages/utils/src/index';
import type { FxRate } from '../../../packages/schemas/src/index';
import { TrendingUp, TrendingDown, DollarSign, Globe, Shield } from 'lucide-react';

export function FXRates() {
  const { data: fxRates = [], isLoading } = useQuery<FxRate[]>({
    queryKey: ['/api/fx-rates'],
  });

  if (isLoading) {
    return <div>Loading FX rates...</div>;
  }

  const spotRates = fxRates.filter(rate => rate.tenor === 'SPOT');
  const forwardRates = fxRates.filter(rate => rate.tenor !== 'SPOT');

  // Mock comprehensive FX data
  const fxExposures = [
    { currency: 'EUR', exposure: 450000000, hedge: 351000000, policy: 80, coverage: 78, dv01: -12500 },
    { currency: 'JPY', exposure: 280000000, hedge: 238000000, policy: 85, coverage: 85, dv01: -8200 },
    { currency: 'GBP', exposure: 180000000, hedge: 135000000, policy: 75, coverage: 75, dv01: -5400 },
    { currency: 'CHF', exposure: 95000000, hedge: 66500000, policy: 70, coverage: 70, dv01: -2800 },
  ];

  const hedgePortfolio = [
    { pair: 'EUR/USD', notional: 350000000, maturity: '2025-11-15', hedgeType: 'Forward', mtm: 1200000, dv01: -8500 },
    { pair: 'USD/JPY', notional: 240000000, maturity: '2025-12-20', hedgeType: 'Swap', mtm: -450000, dv01: -6200 },
    { pair: 'GBP/USD', notional: 135000000, maturity: '2026-01-10', hedgeType: 'Forward', mtm: 780000, dv01: -4100 },
    { pair: 'USD/CHF', notional: 65000000, maturity: '2025-10-30', hedgeType: 'Option', mtm: 120000, dv01: -1800 },
  ];

  const scenarios = [
    { name: 'Base Case', eurUsd: 1.0847, usdJpy: 150.25, gbpUsd: 1.2654, impact: 0 },
    { name: '+5% USD Strength', eurUsd: 1.0305, usdJpy: 157.76, gbpUsd: 1.2021, impact: -2400000 },
    { name: '-5% USD Weakness', eurUsd: 1.1389, usdJpy: 142.74, gbpUsd: 1.3287, impact: 2400000 },
    { name: '+100bp Rates', eurUsd: 1.0795, usdJpy: 151.50, gbpUsd: 1.2580, impact: -850000 },
    { name: '-100bp Rates', eurUsd: 1.0899, usdJpy: 149.00, gbpUsd: 1.2728, impact: 850000 },
  ];

  const forwardCurves = {
    'EUR/USD': [
      { tenor: 'Spot', rate: 1.0847, points: 0 },
      { tenor: '1M', rate: 1.0851, points: 0.4 },
      { tenor: '3M', rate: 1.0862, points: 1.5 },
      { tenor: '6M', rate: 1.0885, points: 3.8 },
      { tenor: '1Y', rate: 1.0924, points: 7.7 },
    ],
    'USD/JPY': [
      { tenor: 'Spot', rate: 150.25, points: 0 },
      { tenor: '1M', rate: 150.18, points: -0.07 },
      { tenor: '3M', rate: 149.98, points: -0.27 },
      { tenor: '6M', rate: 149.52, points: -0.73 },
      { tenor: '1Y', rate: 148.75, points: -1.50 },
    ],
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">FX & Rates</h1>
          <p className="text-muted-foreground">Currency exposures, hedge coverage, and rate sensitivity analysis</p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700">
          <Shield className="h-4 w-4 mr-2" />
          Propose Hedge
        </Button>
      </div>

      <Tabs defaultValue="exposures" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="exposures">FX Exposures</TabsTrigger>
          <TabsTrigger value="hedges">Hedge Portfolio</TabsTrigger>
          <TabsTrigger value="curves">Forward Curves</TabsTrigger>
          <TabsTrigger value="scenarios">Scenario Analysis</TabsTrigger>
        </TabsList>

        <TabsContent value="exposures" className="space-y-6">
      {/* KPI Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Globe className="h-4 w-4 text-blue-600" />
              <div className="text-sm font-medium text-slate-600">Total FX Exposure</div>
            </div>
            <div className="text-2xl font-bold">$1.01B</div>
            <div className="text-xs text-slate-500">Across 4 currencies</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Shield className="h-4 w-4 text-green-600" />
              <div className="text-sm font-medium text-slate-600">Hedge Coverage</div>
            </div>
            <div className="text-2xl font-bold text-orange-600">77%</div>
            <div className="text-xs text-slate-500">Policy target: 80%</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <DollarSign className="h-4 w-4 text-purple-600" />
              <div className="text-sm font-medium text-slate-600">MTM P&L</div>
            </div>
            <div className="text-2xl font-bold text-green-600">+$1.65M</div>
            <div className="text-xs text-slate-500">Hedge portfolio MTM</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <TrendingDown className="h-4 w-4 text-red-600" />
              <div className="text-sm font-medium text-slate-600">Total DV01</div>
            </div>
            <div className="text-2xl font-bold">$35K</div>
            <div className="text-xs text-slate-500">FX sensitivity per bp</div>
          </CardContent>
        </Card>
      </div>

          {/* FX Exposures by Currency/Tenor */}
          <Card>
            <CardHeader>
              <CardTitle>FX Exposures by Currency - Coverage vs Policy</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Currency</TableHead>
                      <TableHead className="text-right">Gross Exposure</TableHead>
                      <TableHead className="text-right">Hedged Amount</TableHead>
                      <TableHead className="text-right">Coverage %</TableHead>
                      <TableHead className="text-right">Policy Target</TableHead>
                      <TableHead className="text-right">Gap</TableHead>
                      <TableHead className="text-right">DV01</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {fxExposures.map((exposure) => {
                      const gap = exposure.coverage - exposure.policy;
                      return (
                        <TableRow key={exposure.currency}>
                          <TableCell className="font-medium">{exposure.currency}</TableCell>
                          <TableCell className="text-right font-mono">
                            {formatCurrency(exposure.exposure, 0)}
                          </TableCell>
                          <TableCell className="text-right font-mono text-blue-600">
                            {formatCurrency(exposure.hedge, 0)}
                          </TableCell>
                          <TableCell className={`text-right font-mono ${gap >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {exposure.coverage}%
                          </TableCell>
                          <TableCell className="text-right font-mono text-slate-600">
                            {exposure.policy}%
                          </TableCell>
                          <TableCell className={`text-right font-mono ${gap >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {gap >= 0 ? '+' : ''}{gap}%
                          </TableCell>
                          <TableCell className="text-right font-mono">
                            ${Math.abs(exposure.dv01).toLocaleString()}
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

        <TabsContent value="hedges" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Active Hedge Portfolio</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Currency Pair</TableHead>
                      <TableHead>Hedge Type</TableHead>
                      <TableHead className="text-right">Notional</TableHead>
                      <TableHead>Maturity</TableHead>
                      <TableHead className="text-right">MTM P&L</TableHead>
                      <TableHead className="text-right">DV01</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {hedgePortfolio.map((hedge, index) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">{hedge.pair}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{hedge.hedgeType}</Badge>
                        </TableCell>
                        <TableCell className="text-right font-mono">
                          {formatCurrency(hedge.notional, 0)}
                        </TableCell>
                        <TableCell>{new Date(hedge.maturity).toLocaleDateString()}</TableCell>
                        <TableCell className={`text-right font-mono ${hedge.mtm >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {hedge.mtm >= 0 ? '+' : ''}{formatCurrency(hedge.mtm, 0)}
                        </TableCell>
                        <TableCell className="text-right font-mono">
                          ${Math.abs(hedge.dv01).toLocaleString()}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="curves" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {Object.entries(forwardCurves).map(([pair, curve]) => (
              <Card key={pair}>
                <CardHeader>
                  <CardTitle>{pair} Forward Curve</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Tenor</TableHead>
                        <TableHead className="text-right">Rate</TableHead>
                        <TableHead className="text-right">Points</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {curve.map((point, index) => (
                        <TableRow key={index}>
                          <TableCell className="font-medium">{point.tenor}</TableCell>
                          <TableCell className="text-right font-mono">
                            {point.rate.toFixed(4)}
                          </TableCell>
                          <TableCell className={`text-right font-mono ${point.points >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {point.points >= 0 ? '+' : ''}{point.points.toFixed(1)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="scenarios" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Scenario Analysis - P&L Impact</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Scenario</TableHead>
                      <TableHead className="text-right">EUR/USD</TableHead>
                      <TableHead className="text-right">USD/JPY</TableHead>
                      <TableHead className="text-right">GBP/USD</TableHead>
                      <TableHead className="text-right">P&L Impact</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {scenarios.map((scenario, index) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">{scenario.name}</TableCell>
                        <TableCell className="text-right font-mono">{scenario.eurUsd.toFixed(4)}</TableCell>
                        <TableCell className="text-right font-mono">{scenario.usdJpy.toFixed(2)}</TableCell>
                        <TableCell className="text-right font-mono">{scenario.gbpUsd.toFixed(4)}</TableCell>
                        <TableCell className={`text-right font-mono ${scenario.impact >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {scenario.impact === 0 ? '-' : 
                            (scenario.impact >= 0 ? '+' : '') + formatCurrency(scenario.impact, 0)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          {/* Propose Hedge Section */}
          <Card>
            <CardHeader>
              <CardTitle>Propose Hedge (Dry-Run)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Currency Pair</label>
                    <select className="w-full mt-1 p-2 border rounded">
                      <option>EUR/USD</option>
                      <option>USD/JPY</option>
                      <option>GBP/USD</option>
                      <option>USD/CHF</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Hedge Amount</label>
                    <input type="text" className="w-full mt-1 p-2 border rounded" placeholder="$100,000,000" />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Maturity</label>
                    <input type="date" className="w-full mt-1 p-2 border rounded" />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Hedge Type</label>
                    <select className="w-full mt-1 p-2 border rounded">
                      <option>Forward</option>
                      <option>Swap</option>
                      <option>Option</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="p-4 bg-slate-50 rounded-lg">
                    <h4 className="font-medium mb-2">Hedge Impact Preview</h4>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span>Current Coverage:</span>
                        <span className="font-mono">78%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>New Coverage:</span>
                        <span className="font-mono text-green-600">82%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Policy Target:</span>
                        <span className="font-mono">80%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Estimated Cost:</span>
                        <span className="font-mono">$125,000</span>
                      </div>
                    </div>
                  </div>
                  <Button className="w-full">
                    Submit for Approval
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}