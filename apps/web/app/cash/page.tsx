import { Suspense } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { CashLiquidity } from '@/components/pages/CashLiquidity';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export const runtime = 'edge';

export const metadata = {
  title: 'Cash & Liquidity - m1 Finance',
  description: 'Real-time cash flow monitoring, liquidity management, and treasury operations.',
};

function CashLiquiditySkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-8 w-32" />
                <Skeleton className="h-3 w-20" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardContent className="p-6">
          <Skeleton className="h-96 w-full" />
        </CardContent>
      </Card>
    </div>
  );
}

export default function CashPage() {
  return (
    <AppLayout>
      <Suspense fallback={<CashLiquiditySkeleton />}>
        <CashLiquidity />
      </Suspense>
    </AppLayout>
  );
}