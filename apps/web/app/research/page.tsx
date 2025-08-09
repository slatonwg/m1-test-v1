import { Suspense } from 'next';
import { AppLayout } from '@/components/layout/AppLayout';
import { ResearchPage } from '@/components/pages/ResearchPage';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';

export const metadata = {
  title: 'Research & Analysis - m1 Finance',
  description: 'Market research, new issue tracker, spreads heatmap, and investment grade weekly reports.',
};

function ResearchSkeleton() {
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

export default function ResearchPageRoute() {
  return (
    <AppLayout>
      <Suspense fallback={<ResearchSkeleton />}>
        <ResearchPage />
      </Suspense>
    </AppLayout>
  );
}