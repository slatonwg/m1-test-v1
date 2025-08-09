import { redirect } from 'next/navigation';
import { isFeatureEnabled } from '@/lib/feature-flags';

export default function WorkflowsPage() {
  if (!isFeatureEnabled('workflows')) {
    redirect('/');
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Workflows</h1>
          <p className="text-muted-foreground">Advanced workflow automation and orchestration</p>
        </div>
        <div className="flex items-center space-x-2">
          <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">
            Beta Feature
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="p-6 border rounded-lg">
          <h3 className="font-semibold mb-2">Treasury Reconciliation</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Automated daily cash position reconciliation across all bank accounts
          </p>
          <div className="flex items-center justify-between">
            <span className="text-sm text-green-600">Active</span>
            <button className="text-sm text-blue-600 hover:underline">Configure</button>
          </div>
        </div>

        <div className="p-6 border rounded-lg">
          <h3 className="font-semibold mb-2">FX Rate Monitoring</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Real-time alerts for significant currency movements and hedge notifications
          </p>
          <div className="flex items-center justify-between">
            <span className="text-sm text-orange-600">Pending</span>
            <button className="text-sm text-blue-600 hover:underline">Configure</button>
          </div>
        </div>

        <div className="p-6 border rounded-lg">
          <h3 className="font-semibold mb-2">Compliance Reporting</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Automated generation and distribution of regulatory reports
          </p>
          <div className="flex items-center justify-between">
            <span className="text-sm text-green-600">Active</span>
            <button className="text-sm text-blue-600 hover:underline">Configure</button>
          </div>
        </div>
      </div>
    </div>
  );
}