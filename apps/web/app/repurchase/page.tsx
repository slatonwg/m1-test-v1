import { Suspense } from 'next';
import { AppLayout } from '@/components/layout/AppLayout';
import { RepurchasePage } from '@/components/pages/RepurchasePage';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';

export const metadata = {
  title: 'Share Repurchase (10b5-1) - m1 Finance',
  description: '10b5-1 plan execution, safe harbor compliance, and share buyback program management.',
};

function RepurchaseSkeleton() {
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

export default function RepurchasePageRoute() {
  return (
    <AppLayout>
      <Suspense fallback={<RepurchaseSkeleton />}>
        <RepurchasePage />
      </Suspense>
    </AppLayout>
  );
}