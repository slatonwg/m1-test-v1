import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Clock, Zap, Mail, Calendar, CheckCircle } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

interface NewAutomation {
  name: string;
  description: string;
  frequency: string;
  isEnabled: boolean;
}

export default function Automations() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [newAutomation, setNewAutomation] = useState<NewAutomation>({
    name: "",
    description: "",
    frequency: "",
    isEnabled: false
  });
  const [dialogOpen, setDialogOpen] = useState(false);

  const { data: workflows, isLoading } = useQuery({
    queryKey: ["/api/automation-workflows"],
  });

  const toggleWorkflowMutation = useMutation({
    mutationFn: async ({ id, isEnabled }: { id: string; isEnabled: boolean }) => {
      const response = await apiRequest("PUT", `/api/automation-workflows/${id}`, {
        isEnabled
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/automation-workflows"] });
      toast({
        title: "Workflow Updated",
        description: "Automation workflow status has been updated.",
      });
    }
  });

  const handleToggleWorkflow = (id: string, currentStatus: boolean) => {
    toggleWorkflowMutation.mutate({ id, isEnabled: !currentStatus });
  };

  const handleCreateAutomation = () => {
    if (!newAutomation.name || !newAutomation.frequency) {
      toast({
        title: "Missing Information",
        description: "Please provide name and frequency for the automation.",
        variant: "destructive",
      });
      return;
    }

    // Simulate creation - in real app would call API
    toast({
      title: "Automation Created",
      description: `${newAutomation.name} has been created successfully.`,
    });

    setNewAutomation({
      name: "",
      description: "",
      frequency: "",
      isEnabled: false
    });
    setDialogOpen(false);
  };

  const getFrequencyIcon = (frequency: string) => {
    switch (frequency) {
      case "Daily":
        return <Clock className="w-4 h-4" />;
      case "Weekly":
        return <Calendar className="w-4 h-4" />;
      case "Monthly":
        return <Mail className="w-4 h-4" />;
      default:
        return <Zap className="w-4 h-4" />;
    }
  };

  const getFrequencyBadge = (frequency: string) => {
    const colors = {
      "Daily": "bg-blue-100 text-blue-800",
      "Weekly": "bg-green-100 text-green-800", 
      "Monthly": "bg-purple-100 text-purple-800"
    };

    return (
      <Badge className={colors[frequency as keyof typeof colors] || "bg-slate-100 text-slate-800"}>
        {frequency}
      </Badge>
    );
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
      {/* Header with Create Button */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900">Automation Workflows</h2>
          <p className="text-slate-600">Manage automated processes and scheduled tasks</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center space-x-2">
              <Plus className="w-4 h-4" />
              <span>Create New Automation</span>
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Create New Automation</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Automation Name</Label>
                <Input
                  id="name"
                  value={newAutomation.name}
                  onChange={(e) => setNewAutomation(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g., Daily Cash Position Report"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={newAutomation.description}
                  onChange={(e) => setNewAutomation(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe what this automation does..."
                  className="min-h-[80px]"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="frequency">Frequency</Label>
                <Select value={newAutomation.frequency} onValueChange={(value) => setNewAutomation(prev => ({ ...prev, frequency: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select frequency" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Daily">Daily</SelectItem>
                    <SelectItem value="Weekly">Weekly</SelectItem>
                    <SelectItem value="Monthly">Monthly</SelectItem>
                    <SelectItem value="Quarterly">Quarterly</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  id="enabled"
                  checked={newAutomation.isEnabled}
                  onCheckedChange={(checked) => setNewAutomation(prev => ({ ...prev, isEnabled: checked }))}
                />
                <Label htmlFor="enabled">Enable immediately</Label>
              </div>
            </div>
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateAutomation}>
                Create Automation
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Workflow Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          <div className="col-span-3 text-center text-slate-500">Loading workflows...</div>
        ) : (
          workflows?.map((workflow: any) => (
            <Card key={workflow.id} className="relative">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    {getFrequencyIcon(workflow.frequency)}
                    <CardTitle className="text-lg">{workflow.name}</CardTitle>
                  </div>
                  <Switch
                    checked={workflow.isEnabled}
                    onCheckedChange={() => handleToggleWorkflow(workflow.id, workflow.isEnabled)}
                    disabled={toggleWorkflowMutation.isPending}
                  />
                </div>
                <div className="flex items-center space-x-2">
                  {getFrequencyBadge(workflow.frequency)}
                  {workflow.isEnabled ? (
                    <Badge className="bg-green-100 text-green-800">
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Active
                    </Badge>
                  ) : (
                    <Badge variant="secondary">Inactive</Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-slate-600">{workflow.description}</p>
                
                <div className="space-y-2 text-xs text-slate-500">
                  {workflow.lastRun && (
                    <div className="flex justify-between">
                      <span>Last Run:</span>
                      <span>{formatDate(workflow.lastRun)}</span>
                    </div>
                  )}
                  {workflow.nextRun && workflow.isEnabled && (
                    <div className="flex justify-between">
                      <span>Next Run:</span>
                      <span>{formatDate(workflow.nextRun)}</span>
                    </div>
                  )}
                </div>

                <div className="flex space-x-2">
                  <Button variant="outline" size="sm" className="flex-1">
                    Edit
                  </Button>
                  <Button variant="outline" size="sm" className="flex-1">
                    Run Now
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Workflow Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <p className="text-sm font-medium text-slate-600">Total Workflows</p>
              <p className="text-2xl font-bold text-slate-900">
                {workflows?.length || 0}
              </p>
              <p className="text-sm text-slate-500">Configured</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <p className="text-sm font-medium text-slate-600">Active</p>
              <p className="text-2xl font-bold text-green-600">
                {workflows?.filter((w: any) => w.isEnabled).length || 0}
              </p>
              <p className="text-sm text-slate-500">Running</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <p className="text-sm font-medium text-slate-600">Daily Tasks</p>
              <p className="text-2xl font-bold text-blue-600">
                {workflows?.filter((w: any) => w.frequency === "Daily" && w.isEnabled).length || 0}
              </p>
              <p className="text-sm text-slate-500">Scheduled</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <p className="text-sm font-medium text-slate-600">Success Rate</p>
              <p className="text-2xl font-bold text-green-600">98.5%</p>
              <p className="text-sm text-slate-500">Last 30 days</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              { task: "Weekly Treasury Watch", status: "completed", time: "2 hours ago" },
              { task: "Daily Liquidity Digest", status: "completed", time: "1 day ago" },
              { task: "Monthly FX Newsletter", status: "running", time: "Running now" },
              { task: "10b5-1 Compliance Check", status: "completed", time: "1 day ago" },
            ].map((activity, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  {activity.status === "completed" ? (
                    <CheckCircle className="w-4 h-4 text-green-600" />
                  ) : (
                    <Clock className="w-4 h-4 text-blue-600 animate-spin" />
                  )}
                  <span className="text-sm font-medium text-slate-900">{activity.task}</span>
                </div>
                <span className="text-xs text-slate-500">{activity.time}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
