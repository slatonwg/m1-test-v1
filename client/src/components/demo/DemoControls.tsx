import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  RefreshCw, 
  Database, 
  CheckCircle, 
  AlertCircle,
  Play,
  RotateCcw,
  Activity
} from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

export default function DemoControls() {
  const [isResetting, setIsResetting] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Get demo status
  const { data: demoStatus, isLoading } = useQuery({
    queryKey: ['/api/demo/status'],
    queryFn: () => apiRequest('/api/demo/status'),
    refetchInterval: 10000 // Refresh every 10 seconds
  });

  // Reset demo mutation
  const resetDemoMutation = useMutation({
    mutationFn: () => apiRequest('/api/demo/reset', { method: 'POST' }),
    onMutate: () => {
      setIsResetting(true);
    },
    onSuccess: (data) => {
      toast({
        title: "Demo Reset Complete",
        description: data.message || "Demo environment has been reset and reseeded"
      });
      queryClient.invalidateQueries({ queryKey: ['/api/demo/status'] });
      // Invalidate all data queries to refresh the UI
      queryClient.invalidateQueries();
    },
    onError: (error: any) => {
      toast({
        title: "Demo Reset Failed",
        description: error.message || "Failed to reset demo environment",
        variant: "destructive"
      });
    },
    onSettled: () => {
      setIsResetting(false);
    }
  });

  // Quick seed mutation
  const quickSeedMutation = useMutation({
    mutationFn: () => apiRequest('/api/demo/quick-seed', { method: 'POST' }),
    onSuccess: (data) => {
      toast({
        title: "Quick Seed Complete",
        description: "Essential demo data has been loaded"
      });
      queryClient.invalidateQueries({ queryKey: ['/api/demo/status'] });
      queryClient.invalidateQueries();
    },
    onError: (error: any) => {
      toast({
        title: "Quick Seed Failed",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const getStatusColor = (count: number) => {
    if (count === 0) return 'destructive';
    if (count < 10) return 'secondary';
    return 'default';
  };

  const getStatusIcon = (count: number) => {
    if (count === 0) return <AlertCircle className="h-4 w-4" />;
    return <CheckCircle className="h-4 w-4" />;
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 animate-spin" />
            <span>Loading demo status...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Database className="h-5 w-5" />
          Demo Environment Controls
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Status Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 mb-1">
              {getStatusIcon(demoStatus?.warehouse?.cash_positions || 0)}
              <span className="text-sm font-medium">Cash Positions</span>
            </div>
            <Badge variant={getStatusColor(demoStatus?.warehouse?.cash_positions || 0)}>
              {demoStatus?.warehouse?.cash_positions || 0}
            </Badge>
          </div>
          
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 mb-1">
              {getStatusIcon(demoStatus?.warehouse?.trades || 0)}
              <span className="text-sm font-medium">Trades</span>
            </div>
            <Badge variant={getStatusColor(demoStatus?.warehouse?.trades || 0)}>
              {demoStatus?.warehouse?.trades || 0}
            </Badge>
          </div>
          
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 mb-1">
              {getStatusIcon(demoStatus?.warehouse?.bonds || 0)}
              <span className="text-sm font-medium">Bonds</span>
            </div>
            <Badge variant={getStatusColor(demoStatus?.warehouse?.bonds || 0)}>
              {demoStatus?.warehouse?.bonds || 0}
            </Badge>
          </div>
          
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 mb-1">
              {getStatusIcon(demoStatus?.database?.users || 0)}
              <span className="text-sm font-medium">Users</span>
            </div>
            <Badge variant={getStatusColor(demoStatus?.database?.users || 0)}>
              {demoStatus?.database?.users || 0}
            </Badge>
          </div>
        </div>

        {/* Progress indicator during reset */}
        {isResetting && (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <RefreshCw className="h-4 w-4 animate-spin" />
              <span className="text-sm font-medium">Resetting demo environment...</span>
            </div>
            <Progress value={undefined} className="h-2" />
            <p className="text-xs text-gray-500">
              This may take up to 30 seconds to complete. Please wait...
            </p>
          </div>
        )}

        {/* Control Buttons */}
        <div className="flex gap-3">
          <Button
            onClick={() => resetDemoMutation.mutate()}
            disabled={isResetting || resetDemoMutation.isPending}
            className="flex items-center gap-2"
            data-testid="reset-demo-button"
          >
            <RotateCcw className="h-4 w-4" />
            {isResetting ? 'Resetting...' : 'Reset Demo'}
          </Button>
          
          <Button
            variant="outline"
            onClick={() => quickSeedMutation.mutate()}
            disabled={isResetting || quickSeedMutation.isPending}
            className="flex items-center gap-2"
          >
            <Play className="h-4 w-4" />
            {quickSeedMutation.isPending ? 'Loading...' : 'Quick Seed'}
          </Button>
          
          <Button
            variant="ghost"
            onClick={() => queryClient.invalidateQueries({ queryKey: ['/api/demo/status'] })}
            disabled={isResetting}
            className="flex items-center gap-2"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh Status
          </Button>
        </div>

        {/* Status Info */}
        <div className="text-xs text-gray-500 border-t pt-4">
          <div className="grid grid-cols-2 gap-2">
            <div>Status: <span className="font-medium">{demoStatus?.status || 'Unknown'}</span></div>
            <div>Last Updated: <span className="font-medium">
              {demoStatus?.last_seeded ? new Date(demoStatus.last_seeded).toLocaleTimeString() : 'Never'}
            </span></div>
          </div>
        </div>

        {/* Help Text */}
        <div className="bg-blue-50 p-3 rounded-lg text-sm">
          <p className="font-medium text-blue-900 mb-1">Demo Controls:</p>
          <ul className="text-blue-800 space-y-1">
            <li>• <strong>Reset Demo:</strong> Clears all data and recreates complete demo environment</li>
            <li>• <strong>Quick Seed:</strong> Loads essential treasury data only (faster)</li>
            <li>• <strong>Refresh Status:</strong> Updates the data counts and status display</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}