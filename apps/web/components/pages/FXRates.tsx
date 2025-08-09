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

  return (
    <div className="space-y-6">
      {/* KPI Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Globe className="h-4 w-4 text-blue-600" />
              <div className="text-sm font-medium text-slate-600">Currency Pairs</div>
            </div>
            <div className="text-2xl font-bold">{spotRates.length}</div>
            <div className="text-xs text-slate-500">Real-time rates</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Shield className="h-4 w-4 text-green-600" />
              <div className="text-sm font-medium text-slate-600">Active Hedges</div>
            </div>
            <div className="text-2xl font-bold">12</div>
            <div className="text-xs text-slate-500">$2.4B notional</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <DollarSign className="h-4 w-4 text-purple-600" />
              <div className="text-sm font-medium text-slate-600">MTM P&L</div>
            </div>
            <div className="text-2xl font-bold text-green-600">+$1.2M</div>
            <div className="text-xs text-slate-500">Mark-to-market</div>
          </CardContent>
        </Card>
      </div>

      {/* Spot Rates Table */}
      <Card>
        <CardHeader>
          <CardTitle>Spot Rates</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Currency Pair</TableHead>
                <TableHead className="text-right">Spot Rate</TableHead>
                <TableHead className="text-right">Change</TableHead>
                <TableHead className="text-right">Change %</TableHead>
                <TableHead>Last Updated</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {spotRates.map((rate) => (
                <TableRow key={rate.id}>
                  <TableCell className="font-medium">{rate.currencyPair}</TableCell>
                  <TableCell className="text-right font-mono">
                    {parseFloat(rate.spotRate).toFixed(4)}
                  </TableCell>
                  <TableCell className={`text-right font-mono ${parseFloat(rate.change) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {parseFloat(rate.change) >= 0 ? '+' : ''}{parseFloat(rate.change).toFixed(4)}
                  </TableCell>
                  <TableCell className={`text-right ${parseFloat(rate.changePercent) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    <div className="flex items-center justify-end space-x-1">
                      {parseFloat(rate.changePercent) >= 0 ? 
                        <TrendingUp className="h-3 w-3" /> : 
                        <TrendingDown className="h-3 w-3" />
                      }
                      <span>{parseFloat(rate.changePercent) >= 0 ? '+' : ''}{rate.changePercent}%</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-slate-500">
                    {new Date(rate.updatedAt).toLocaleTimeString()}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Forward Rates (if any) */}
      {forwardRates.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Forward Rates</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Currency Pair</TableHead>
                  <TableHead>Tenor</TableHead>
                  <TableHead className="text-right">Forward Rate</TableHead>
                  <TableHead className="text-right">Points</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {forwardRates.map((rate) => (
                  <TableRow key={rate.id}>
                    <TableCell className="font-medium">{rate.currencyPair}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{rate.tenor}</Badge>
                    </TableCell>
                    <TableCell className="text-right font-mono">
                      {rate.forwardRate ? parseFloat(rate.forwardRate).toFixed(4) : '-'}
                    </TableCell>
                    <TableCell className="text-right font-mono">
                      {rate.forwardRate ? 
                        (parseFloat(rate.forwardRate) - parseFloat(rate.spotRate)).toFixed(1) : '-'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}