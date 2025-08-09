import { redirect } from 'next/navigation';
import { isFeatureEnabled } from '@/lib/feature-flags';

export default function RepurchasePage() {
  if (!isFeatureEnabled('repurchase')) {
    redirect('/');
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Share Repurchase</h1>
          <p className="text-muted-foreground">Share buyback programs and execution management</p>
        </div>
        <div className="flex items-center space-x-2">
          <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">
            Beta Feature
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 border rounded-lg">
          <h3 className="font-semibold mb-2">Active Program</h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Authorization</span>
              <span className="text-sm font-medium">$500M</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Executed</span>
              <span className="text-sm font-medium">$287M</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Remaining</span>
              <span className="text-sm font-medium text-green-600">$213M</span>
            </div>
          </div>
        </div>

        <div className="p-6 border rounded-lg">
          <h3 className="font-semibold mb-2">Execution Metrics</h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Avg Price</span>
              <span className="text-sm font-medium">$142.50</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Shares Bought</span>
              <span className="text-sm font-medium">2.01M</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">VWAP Impact</span>
              <span className="text-sm font-medium text-green-600">-0.02%</span>
            </div>
          </div>
        </div>

        <div className="p-6 border rounded-lg">
          <h3 className="font-semibold mb-2">Market Conditions</h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Current Price</span>
              <span className="text-sm font-medium">$145.23</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Volume</span>
              <span className="text-sm font-medium">1.2M</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Volatility</span>
              <span className="text-sm font-medium">18.5%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}