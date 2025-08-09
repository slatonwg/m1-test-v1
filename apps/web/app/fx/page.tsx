import { Suspense } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { FXRates } from '@/components/pages/FXRates';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';

export const runtime = 'edge';

export const metadata = {
  title: 'FX & Rates - m1 Finance',
  description: 'Real-time foreign exchange rates, currency hedging, and interest rate management.',
};

function FXRatesSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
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

export default function FXPage() {
  return (
    <AppLayout>
      <Suspense fallback={<FXRatesSkeleton />}>
        <FXRates />
      </Suspense>
    </AppLayout>
  );
}