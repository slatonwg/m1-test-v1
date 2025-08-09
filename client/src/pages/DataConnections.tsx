import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Database, 
  RefreshCw, 
  Eye, 
  Settings, 
  CheckCircle, 
  AlertTriangle, 
  XCircle,
  Link,
  Server,
  Building2,
  BarChart3
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

export default function DataConnections() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedConnection, setSelectedConnection] = useState<any>(null);
  const [schemaDialogOpen, setSchemaDialogOpen] = useState(false);

  const { data: connections, isLoading } = useQuery({
    queryKey: ["/api/data-connections"],
  });

  const refreshConnectionMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest("PUT", `/api/data-connections/${id}`, {
        lastSync: new Date().toISOString()
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/data-connections"] });
      toast({
        title: "Connection Refreshed",
        description: "Data connection has been synchronized successfully.",
      });
    }
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Connected":
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case "Simulated":
        return <AlertTriangle className="w-4 h-4 text-yellow-600" />;
      case "Offline":
        return <XCircle className="w-4 h-4 text-red-600" />;
      default:
        return <Database className="w-4 h-4 text-slate-400" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Connected":
        return <Badge className="bg-green-100 text-green-800">Connected</Badge>;
      case "Simulated":
        return <Badge className="bg-yellow-100 text-yellow-800">Simulated</Badge>;
      case "Offline":
        return <Badge className="bg-red-100 text-red-800">Offline</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "ERP":
        return <Building2 className="w-5 h-5" />;
      case "Banking":
        return <Database className="w-5 h-5" />;
      case "Market Data":
        return <BarChart3 className="w-5 h-5" />;
      case "CRM":
        return <Server className="w-5 h-5" />;
      default:
        return <Database className="w-5 h-5" />;
    }
  };

  const handleViewSchema = (connection: any) => {
    setSelectedConnection(connection);
    setSchemaDialogOpen(true);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="space-y-6">
      {/* Connection Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <p className="text-sm font-medium text-slate-600">Total Connections</p>
              <p className="text-2xl font-bold text-slate-900">
                {connections?.length || 0}
              </p>
              <p className="text-sm text-slate-500">Data sources</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <p className="text-sm font-medium text-slate-600">Connected</p>
              <p className="text-2xl font-bold text-green-600">
                {connections?.filter((c: any) => c.status === "Connected").length || 0}
              </p>
              <p className="text-sm text-slate-500">Live connections</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <p className="text-sm font-medium text-slate-600">Simulated</p>
              <p className="text-2xl font-bold text-yellow-600">
                {connections?.filter((c: any) => c.status === "Simulated").length || 0}
              </p>
              <p className="text-sm text-slate-500">Mock data</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <p className="text-sm font-medium text-slate-600">Offline</p>
              <p className="text-2xl font-bold text-red-600">
                {connections?.filter((c: any) => c.status === "Offline").length || 0}
              </p>
              <p className="text-sm text-slate-500">Disconnected</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Data Connections Grid */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Link className="w-5 h-5" />
            <span>Data Connections</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {isLoading ? (
              <div className="col-span-3 text-center text-slate-500">Loading connections...</div>
            ) : (
              connections?.map((connection: any) => (
                <Card key={connection.id} className="relative">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        {getTypeIcon(connection.type)}
                        <div>
                          <CardTitle className="text-lg">{connection.name}</CardTitle>
                          <p className="text-sm text-slate-500">{connection.type}</p>
                        </div>
                      </div>
                      {getStatusIcon(connection.status)}
                    </div>
                    {getStatusBadge(connection.status)}
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-slate-600">{connection.description}</p>
                    
                    {connection.lastSync && (
                      <div className="text-xs text-slate-500">
                        Last sync: {formatDate(connection.lastSync)}
                      </div>
                    )}

                    <div className="flex space-x-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => handleViewSchema(connection)}
                        className="flex-1"
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        View Schema
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => refreshConnectionMutation.mutate(connection.id)}
                        disabled={refreshConnectionMutation.isPending}
                      >
                        <RefreshCw className={`w-4 h-4 ${refreshConnectionMutation.isPending ? 'animate-spin' : ''}`} />
                      </Button>
                      <Button variant="outline" size="sm">
                        <Settings className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Architecture Diagram */}
      <Card>
        <CardHeader>
          <CardTitle>m1 Data Architecture</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-slate-50 p-8 rounded-lg">
            <div className="flex items-center justify-center">
              <div className="grid grid-cols-5 gap-8 items-center">
                {/* External Systems */}
                <div className="space-y-4">
                  <div className="text-xs font-medium text-slate-500 text-center">EXTERNAL SYSTEMS</div>
                  <div className="space-y-2">
                    {["ERP Systems", "Banking APIs", "Market Data", "CRM Platforms"].map((system) => (
                      <div key={system} className="bg-white p-3 rounded border text-xs text-center">
                        {system}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Arrows */}
                <div className="flex justify-center">
                  <div className="text-slate-400">→</div>
                </div>

                {/* m1 Hub */}
                <div className="text-center">
                  <div className="text-xs font-medium text-slate-500 mb-2">SECURE HUB</div>
                  <div className="w-24 h-24 bg-primary rounded-lg flex items-center justify-center text-white font-bold text-xl">
                    m1
                  </div>
                  <div className="text-xs text-slate-600 mt-2">Data Integration Layer</div>
                </div>

                {/* Arrows */}
                <div className="flex justify-center">
                  <div className="text-slate-400">→</div>
                </div>

                {/* Applications */}
                <div className="space-y-4">
                  <div className="text-xs font-medium text-slate-500 text-center">APPLICATIONS</div>
                  <div className="space-y-2">
                    {["Treasury Dashboard", "Risk Analytics", "Board Reporting", "AI Copilot"].map((app) => (
                      <div key={app} className="bg-white p-3 rounded border text-xs text-center">
                        {app}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Schema Dialog */}
      <Dialog open={schemaDialogOpen} onOpenChange={setSchemaDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <Database className="w-5 h-5" />
              <span>{selectedConnection?.name} - Schema</span>
            </DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <ScrollArea className="h-[400px] pr-4">
              {selectedConnection?.schema ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <strong>Connection Type:</strong> {selectedConnection.type}
                    </div>
                    <div>
                      <strong>Status:</strong> {selectedConnection.status}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold mb-2">Schema Details:</h4>
                    <div className="bg-slate-50 p-4 rounded text-sm font-mono">
                      <pre>{JSON.stringify(selectedConnection.schema, null, 2)}</pre>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center text-slate-500">
                  No schema information available for this connection.
                </div>
              )}
            </ScrollArea>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
