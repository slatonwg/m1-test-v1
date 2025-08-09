import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Shield, AlertTriangle, CheckCircle, Clock, FileText } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function RiskControls() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: riskControls, isLoading } = useQuery({
    queryKey: ["/api/risk-controls"],
  });

  const generateSummaryMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/copilot/query", {
        query: "Generate controls summary",
        type: "controls-summary"
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Summary Generated",
        description: "Controls summary has been generated successfully.",
      });
    }
  });

  // Group controls by category
  const soxControls = riskControls?.filter((control: any) => control.category === "SOX") || [];
  const bsiControls = riskControls?.filter((control: any) => control.category === "BSI") || [];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Complete":
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case "In Progress":
        return <Clock className="w-4 h-4 text-yellow-600" />;
      case "Open":
        return <AlertTriangle className="w-4 h-4 text-red-600" />;
      default:
        return <Shield className="w-4 h-4 text-slate-400" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Complete":
        return <Badge className="bg-green-100 text-green-800">Complete</Badge>;
      case "In Progress":
        return <Badge className="bg-yellow-100 text-yellow-800">In Progress</Badge>;
      case "Open":
        return <Badge className="bg-red-100 text-red-800">Open</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  // Mock audit log data
  const auditLog = [
    {
      id: "1",
      event: "SOX Control Review Completed",
      user: "Treasury Team",
      timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      details: "Cash reconciliation controls reviewed and validated"
    },
    {
      id: "2", 
      event: "BSI Issue Identified",
      user: "Finance Team",
      timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      details: "Bank reconciliation timing issue flagged for remediation"
    },
    {
      id: "3",
      event: "Investment Authorization Updated",
      user: "CFO",
      timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      details: "Updated investment authorization thresholds per board resolution"
    }
  ];

  return (
    <div className="space-y-6">
      {/* SOX Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <Shield className="w-5 h-5" />
              <span>SOX Controls Status</span>
            </CardTitle>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => generateSummaryMutation.mutate()}
              disabled={generateSummaryMutation.isPending}
            >
              <FileText className="w-4 h-4 mr-2" />
              {generateSummaryMutation.isPending ? "Generating..." : "Generate Summary"}
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {isLoading ? (
              <div className="text-center text-slate-500">Loading controls...</div>
            ) : (
              soxControls.map((control: any) => (
                <div
                  key={control.id}
                  className={`flex items-center justify-between p-3 rounded-lg border ${
                    control.status === "Complete" 
                      ? "border-green-200 bg-green-50" 
                      : control.status === "In Progress"
                      ? "border-yellow-200 bg-yellow-50"
                      : "border-slate-200 bg-slate-50"
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    {getStatusIcon(control.status)}
                    <div>
                      <span className="font-medium text-slate-900">{control.controlName}</span>
                      {control.responsible && (
                        <p className="text-xs text-slate-500">Owner: {control.responsible}</p>
                      )}
                    </div>
                  </div>
                  {getStatusBadge(control.status)}
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Business Self-Identified Issues */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5" />
              <span>Business Self-Identified Issues</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {bsiControls.map((control: any) => (
              <div key={control.id} className="p-3 border border-slate-200 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-slate-900">{control.controlName}</span>
                  {getStatusBadge(control.status)}
                </div>
                {control.nextReview && (
                  <p className="text-sm text-slate-600">
                    Target resolution: {formatDate(control.nextReview)}
                  </p>
                )}
                {control.responsible && (
                  <p className="text-xs text-slate-500 mt-1">
                    Assigned to: {control.responsible}
                  </p>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Control Summary Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <p className="text-sm font-medium text-slate-600">Total Controls</p>
              <p className="text-2xl font-bold text-slate-900">
                {riskControls?.length || 0}
              </p>
              <p className="text-sm text-slate-500">Monitored actively</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <p className="text-sm font-medium text-slate-600">Complete</p>
              <p className="text-2xl font-bold text-green-600">
                {riskControls?.filter((c: any) => c.status === "Complete").length || 0}
              </p>
              <p className="text-sm text-slate-500">Controls validated</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <p className="text-sm font-medium text-slate-600">In Progress</p>
              <p className="text-2xl font-bold text-yellow-600">
                {riskControls?.filter((c: any) => c.status === "In Progress").length || 0}
              </p>
              <p className="text-sm text-slate-500">Under review</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <p className="text-sm font-medium text-slate-600">Open Issues</p>
              <p className="text-2xl font-bold text-red-600">
                {riskControls?.filter((c: any) => c.status === "Open").length || 0}
              </p>
              <p className="text-sm text-slate-500">Require attention</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Audit Log Timeline */}
      <Card>
        <CardHeader>
          <CardTitle>Audit Log Timeline</CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[300px] pr-4">
            <div className="space-y-4">
              {auditLog.map((event) => (
                <div key={event.id} className="flex space-x-3">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                      <FileText className="w-4 h-4 text-primary" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-slate-900">{event.event}</p>
                      <p className="text-xs text-slate-500">
                        {event.timestamp.toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                    <p className="text-sm text-slate-600">{event.details}</p>
                    <p className="text-xs text-slate-500 mt-1">by {event.user}</p>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
