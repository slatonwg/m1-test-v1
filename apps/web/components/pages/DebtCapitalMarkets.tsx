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

      {/* Maturity Profile */}
      <Card>
        <CardHeader>
          <CardTitle>Debt Maturity Profile</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {debtInstruments.map((instrument) => {
              const yearsToMaturity = (new Date(instrument.maturityDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24 * 365);
              const percentage = (parseFloat(instrument.principalAmount) / totalDebt) * 100;
              
              return (
                <div key={instrument.id} className="flex items-center space-x-4">
                  <div className="w-32 text-sm font-medium">{instrument.instrumentType}</div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-slate-600">{formatCurrencyCompact(parseFloat(instrument.principalAmount))}</span>
                      <span className="text-sm text-slate-500">{yearsToMaturity.toFixed(1)}y</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full" 
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                  <div className="w-16 text-sm text-right font-mono">{percentage.toFixed(1)}%</div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}