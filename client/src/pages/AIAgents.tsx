import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Brain, Search, Shield, TestTube, FileSearch, Zap } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

export default function AIAgents() {
  const [hedgehogTask, setHedgehogTask] = useState('');
  const [marketScoutType, setMarketScoutType] = useState<'rates' | 'credit' | 'fx' | 'equity' | 'macro'>('credit');
  const [complianceAction, setComplianceAction] = useState<'propose_hedge' | 'submit_repurchase' | 'modify_policy' | 'execute_trade'>('propose_hedge');
  const [dryRunAction, setDryRunAction] = useState<'propose_hedge' | 'submit_repurchase_plan' | 'modify_policy'>('propose_hedge');
  const [documentQuery, setDocumentQuery] = useState('');
  const [results, setResults] = useState<Record<string, any>>({});
  const { toast } = useToast();

  // Hedgehog Orchestrator
  const hedgehogMutation = useMutation({
    mutationFn: async (task: string) => {
      const response = await fetch('/api/ai/hedgehog', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          task,
          context: {
            pageContext: 'ai_agents',
            userAction: 'analyze',
          },
          preferences: {
            riskTolerance: 'moderate',
            timeHorizon: 'medium',
            prioritizeCompliance: true,
          }
        }),
      });
      return response.json();
    },
    onSuccess: (data) => {
      setResults(prev => ({ ...prev, hedgehog: data }));
      toast({ title: "Hedgehog Analysis Complete", description: "AI orchestrator has provided recommendations" });
    },
    onError: () => {
      toast({ title: "Analysis Failed", description: "Failed to get Hedgehog recommendations", variant: "destructive" });
    },
  });

  // Market Scout
  const marketScoutMutation = useMutation({
    mutationFn: async (analysisType: string) => {
      const response = await fetch('/api/ai/market-scout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          analysisType,
          timeframe: 'weekly',
          markets: ['IG', 'HY', 'Treasury', 'EUR/USD'],
          includeRecap: true,
        }),
      });
      return response.json();
    },
    onSuccess: (data) => {
      setResults(prev => ({ ...prev, marketScout: data }));
      toast({ title: "Market Analysis Complete", description: "Market Scout has analyzed current conditions" });
    },
  });

  // Compliance Sentinel AI
  const complianceMutation = useMutation({
    mutationFn: async (actionType: string) => {
      const response = await fetch('/api/ai/compliance-sentinel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: {
            type: actionType,
            details: { currency: 'EUR', amount: 50000000 },
            amount: 50000000,
            currency: 'USD',
          },
          dryRun: true,
          includeDocumentReferences: true,
        }),
      });
      return response.json();
    },
    onSuccess: (data) => {
      setResults(prev => ({ ...prev, compliance: data }));
      toast({ title: "Compliance Check Complete", description: "Compliance Sentinel has validated the action" });
    },
  });

  // Dry Run Engine
  const dryRunMutation = useMutation({
    mutationFn: async (actionType: string) => {
      const response = await fetch('/api/ai/dry-run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          actionType,
          parameters: { currency: 'EUR', amount: 50000000, hedgeRatio: 0.75 },
          scenario: {
            marketConditions: { volatility: 0.15, correlation: 0.65 },
            timeHorizon: '6 months',
            confidenceLevel: 0.95,
          }
        }),
      });
      return response.json();
    },
    onSuccess: (data) => {
      setResults(prev => ({ ...prev, dryRun: data }));
      toast({ title: "Dry Run Complete", description: "Scenario analysis has been completed" });
    },
  });

  // Document Vault RAG
  const documentMutation = useMutation({
    mutationFn: async (query: string) => {
      const response = await fetch('/api/ai/document-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query,
          documentTypes: ['policy', 'procedure'],
          includeVersionHistory: true,
          maxResults: 5,
        }),
      });
      return response.json();
    },
    onSuccess: (data) => {
      setResults(prev => ({ ...prev, documents: data }));
      toast({ title: "Document Search Complete", description: `Found ${data.totalResults} relevant documents` });
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">AI Agent Layer</h1>
          <p className="text-gray-500 mt-1">Opinionated, auditable AI for treasury operations</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Hedgehog Orchestrator */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5 text-purple-600" />
              Hedgehog Orchestrator
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="hedgehog-task">Treasury Task</Label>
              <Textarea
                id="hedgehog-task"
                placeholder="e.g., Analyze FX exposure and recommend hedging strategy"
                value={hedgehogTask}
                onChange={(e) => setHedgehogTask(e.target.value)}
                rows={3}
              />
            </div>
            <Button 
              onClick={() => hedgehogMutation.mutate(hedgehogTask)}
              disabled={hedgehogMutation.isPending || !hedgehogTask.trim()}
              className="w-full"
            >
              {hedgehogMutation.isPending && <Zap className="h-4 w-4 mr-2 animate-spin" />}
              Analyze with Hedgehog
            </Button>
            
            {results.hedgehog && (
              <div className="mt-4 p-4 bg-purple-50 rounded-lg">
                <h4 className="font-medium mb-2">Recommendations ({results.hedgehog.recommendations?.length || 0})</h4>
                {results.hedgehog.recommendations?.slice(0, 2).map((rec: any, i: number) => (
                  <div key={i} className="text-sm space-y-1 mb-2">
                    <div className="flex items-center gap-2">
                      <Badge variant={rec.priority === 'high' ? 'destructive' : 'secondary'}>
                        {rec.priority}
                      </Badge>
                      <span className="font-medium">{rec.title}</span>
                    </div>
                    <p className="text-gray-600">{rec.description}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Market Scout */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5 text-blue-600" />
              Market Scout
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="market-type">Analysis Type</Label>
              <Select value={marketScoutType} onValueChange={(value) => setMarketScoutType(value as any)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="rates">Interest Rates</SelectItem>
                  <SelectItem value="credit">Credit Markets</SelectItem>
                  <SelectItem value="fx">Foreign Exchange</SelectItem>
                  <SelectItem value="equity">Equity Markets</SelectItem>
                  <SelectItem value="macro">Macro Economics</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button 
              onClick={() => marketScoutMutation.mutate(marketScoutType)}
              disabled={marketScoutMutation.isPending}
              className="w-full"
            >
              {marketScoutMutation.isPending && <Search className="h-4 w-4 mr-2 animate-spin" />}
              Analyze Markets
            </Button>

            {results.marketScout && (
              <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                <h4 className="font-medium mb-2">Market Summary</h4>
                <p className="text-sm text-gray-700 mb-2">{results.marketScout.summary}</p>
                <div className="text-sm">
                  <strong>Key Movers:</strong>
                  {results.marketScout.keyMovers?.slice(0, 2).map((mover: any, i: number) => (
                    <div key={i} className="ml-2">
                      • {mover.asset}: {mover.changePercent > 0 ? '+' : ''}{mover.changePercent.toFixed(1)}%
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Compliance Sentinel AI */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-green-600" />
              Compliance Sentinel AI
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="compliance-action">Action Type</Label>
              <Select value={complianceAction} onValueChange={(value) => setComplianceAction(value as any)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="propose_hedge">Propose Hedge</SelectItem>
                  <SelectItem value="submit_repurchase">Submit Repurchase</SelectItem>
                  <SelectItem value="modify_policy">Modify Policy</SelectItem>
                  <SelectItem value="execute_trade">Execute Trade</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button 
              onClick={() => complianceMutation.mutate(complianceAction)}
              disabled={complianceMutation.isPending}
              className="w-full"
            >
              {complianceMutation.isPending && <Shield className="h-4 w-4 mr-2 animate-spin" />}
              Validate Action
            </Button>

            {results.compliance && (
              <div className="mt-4 p-4 bg-green-50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant={results.compliance.approved ? 'default' : 'destructive'}>
                    {results.compliance.approved ? 'Approved' : 'Requires Review'}
                  </Badge>
                </div>
                <p className="text-sm text-gray-700">{results.compliance.recommendation}</p>
                {results.compliance.violations?.length > 0 && (
                  <div className="mt-2">
                    <strong className="text-sm">Violations:</strong>
                    {results.compliance.violations.slice(0, 1).map((violation: any, i: number) => (
                      <div key={i} className="ml-2 text-sm text-red-600">
                        • {violation.violation}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Dry Run Engine */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TestTube className="h-5 w-5 text-orange-600" />
              Dry Run Engine
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="dry-run-action">Dry Run Action</Label>
              <Select value={dryRunAction} onValueChange={(value) => setDryRunAction(value as any)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="propose_hedge">Propose Hedge</SelectItem>
                  <SelectItem value="submit_repurchase_plan">Submit Repurchase Plan</SelectItem>
                  <SelectItem value="modify_policy">Modify Policy</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button 
              onClick={() => dryRunMutation.mutate(dryRunAction)}
              disabled={dryRunMutation.isPending}
              className="w-full"
            >
              {dryRunMutation.isPending && <TestTube className="h-4 w-4 mr-2 animate-spin" />}
              Run Scenario Analysis
            </Button>

            {results.dryRun && (
              <div className="mt-4 p-4 bg-orange-50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant={results.dryRun.success ? 'default' : 'destructive'}>
                    {results.dryRun.success ? 'Success' : 'Failed'}
                  </Badge>
                </div>
                <div className="text-sm space-y-1">
                  <div><strong>Time to Complete:</strong> {results.dryRun.estimatedOutcomes?.timeToComplete}</div>
                  {results.dryRun.estimatedOutcomes?.expectedRisk && (
                    <div><strong>Risk Reduction:</strong> {results.dryRun.estimatedOutcomes.expectedRisk}%</div>
                  )}
                  <div><strong>Compliant:</strong> {results.dryRun.complianceCheck?.compliant ? 'Yes' : 'No'}</div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Document Vault RAG */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileSearch className="h-5 w-5 text-indigo-600" />
            Document Vault RAG
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-3 space-y-2">
              <Label htmlFor="document-query">Search Query</Label>
              <Textarea
                id="document-query"
                placeholder="e.g., hedge coverage minimum requirements"
                value={documentQuery}
                onChange={(e) => setDocumentQuery(e.target.value)}
                rows={2}
              />
            </div>
            <div className="flex items-end">
              <Button 
                onClick={() => documentMutation.mutate(documentQuery)}
                disabled={documentMutation.isPending || !documentQuery.trim()}
                className="w-full"
              >
                {documentMutation.isPending && <FileSearch className="h-4 w-4 mr-2 animate-spin" />}
                Search Documents
              </Button>
            </div>
          </div>

          {results.documents && (
            <div className="mt-4 p-4 bg-indigo-50 rounded-lg">
              <h4 className="font-medium mb-2">
                Found {results.documents.totalResults} documents in {results.documents.searchTime}ms
              </h4>
              <div className="space-y-2">
                {results.documents.documents?.slice(0, 3).map((doc: any, i: number) => (
                  <div key={i} className="p-2 bg-white rounded border text-sm">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="outline">{doc.type}</Badge>
                      <span className="font-medium">{doc.title}</span>
                      <span className="text-gray-500">v{doc.version}</span>
                    </div>
                    <p className="text-gray-600">{doc.excerpt}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}