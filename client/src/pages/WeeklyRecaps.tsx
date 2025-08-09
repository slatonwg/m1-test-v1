import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { RefreshCw, Download, FileText, Mail, Eye } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

interface WeeklyRecap {
  id: string;
  reportType: 'IG' | 'LevFin';
  title: string;
  weekEnding: string;
  generatedAt: string;
  primaryMarketData: {
    supply: {
      weeklyIssuance: number;
      weeklyIssuanceChange: number;
      ytdIssuance: number;
      ytdIssuanceChange: number;
    };
    spreads: {
      igIndex: number;
      igIndexChange: number;
      hvIndex: number;
      hvIndexChange: number;
    };
    outlook: string;
    sentiment: string;
  };
  notableIssuances: Array<{
    issuer: string;
    size: number;
    ticker: string;
    sector: string;
    rating: string;
    pricing: string;
    useOfProceeds: string;
    commentary: string[];
  }>;
  secondaryMarketData: {
    fundFlows: {
      igFlows: number;
      hvFlows: number;
      weeklyChange: number;
    };
    tradingVolumes: {
      igVolume: number;
      hvVolume: number;
      volumeChange: number;
    };
  };
  marketCommentary: {
    usMacro: string[];
    ratesOutlook: string[];
    sentimentStrategy: string[];
    globalContext: string[];
  };
  keyTakeaways: string[];
  nextWeekOutlook: string;
}

export default function WeeklyRecaps() {
  const [selectedReportType, setSelectedReportType] = useState<'IG' | 'LevFin'>('IG');
  const [customTheme, setCustomTheme] = useState('');
  const [currentRecap, setCurrentRecap] = useState<WeeklyRecap | null>(null);
  const { toast } = useToast();

  const generateRecapMutation = useMutation({
    mutationFn: async (request: { reportType: 'IG' | 'LevFin'; customTheme?: string }) => {
      const response = await apiRequest('/api/recap/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reportType: request.reportType,
          customTheme: request.customTheme || undefined,
        }),
      });
      return response.json();
    },
    onSuccess: (data) => {
      setCurrentRecap(data);
      toast({
        title: "Recap Generated",
        description: `${data.reportType} weekly recap generated successfully`,
      });
    },
    onError: (error) => {
      toast({
        title: "Generation Failed", 
        description: "Failed to generate weekly recap",
        variant: "destructive",
      });
    },
  });

  const exportRecapMutation = useMutation({
    mutationFn: async (request: { format: 'markdown' | 'html' | 'pdf' | 'email' }) => {
      const response = await apiRequest('/api/recap/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recapId: currentRecap?.id || 'sample',
          format: request.format,
          includeCharts: true,
        }),
      });
      
      // Handle file download
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `${selectedReportType}_Weekly_Recap.${request.format === 'markdown' ? 'md' : request.format === 'pdf' ? 'pdf' : 'html'}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      
      return response;
    },
    onSuccess: () => {
      toast({
        title: "Export Successful",
        description: "Weekly recap exported successfully",
      });
    },
  });

  const handleGenerate = () => {
    generateRecapMutation.mutate({
      reportType: selectedReportType,
      customTheme: customTheme.trim() || undefined,
    });
  };

  const handleRegenerate = () => {
    generateRecapMutation.mutate({
      reportType: selectedReportType,
      customTheme: customTheme.trim() || undefined,
    });
  };

  const handleExport = (format: 'markdown' | 'html' | 'pdf' | 'email') => {
    if (!currentRecap) {
      toast({
        title: "No Recap Available",
        description: "Please generate a recap first",
        variant: "destructive",
      });
      return;
    }
    exportRecapMutation.mutate({ format });
  };

  const formatCurrency = (amount: number) => `$${amount.toFixed(1)}B`;
  const formatChange = (change: number) => `${change > 0 ? '+' : ''}${change.toFixed(1)}%`;
  const formatBps = (bps: number, change: number) => `${bps}bps (${change > 0 ? '+' : ''}${change}bps)`;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Weekly Recap Generator</h1>
          <p className="text-gray-500 mt-1">One-click IG & LevFin market reports</p>
        </div>
      </div>

      {/* Generation Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Report Configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="reportType">Report Type</Label>
              <Select value={selectedReportType} onValueChange={(value) => setSelectedReportType(value as 'IG' | 'LevFin')}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="IG">Investment Grade (IG)</SelectItem>
                  <SelectItem value="LevFin">Leveraged Finance (LevFin)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="customTheme">Custom Theme (Optional)</Label>
              <Textarea
                id="customTheme"
                placeholder="e.g., 'Credit Markets Rally on Fed Dovish Signals'"
                value={customTheme}
                onChange={(e) => setCustomTheme(e.target.value)}
                rows={2}
              />
            </div>
          </div>
          
          <div className="flex gap-2">
            <Button 
              onClick={handleGenerate}
              disabled={generateRecapMutation.isPending}
              className="flex items-center gap-2"
            >
              {generateRecapMutation.isPending && <RefreshCw className="h-4 w-4 animate-spin" />}
              <FileText className="h-4 w-4" />
              Generate {selectedReportType} Recap
            </Button>
            
            {currentRecap && (
              <Button 
                variant="outline" 
                onClick={handleRegenerate}
                disabled={generateRecapMutation.isPending}
                className="flex items-center gap-2"
              >
                <RefreshCw className="h-4 w-4" />
                Regenerate with New Data
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Generated Recap Display */}
      {currentRecap && (
        <div className="space-y-6">
          {/* Export Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Download className="h-5 w-5" />
                Export Options
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleExport('markdown')}
                  disabled={exportRecapMutation.isPending}
                  className="flex items-center gap-2"
                >
                  <FileText className="h-4 w-4" />
                  Markdown
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleExport('html')}
                  disabled={exportRecapMutation.isPending}
                  className="flex items-center gap-2"
                >
                  <Eye className="h-4 w-4" />
                  HTML
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleExport('pdf')}
                  disabled={exportRecapMutation.isPending}
                  className="flex items-center gap-2"
                >
                  <Download className="h-4 w-4" />
                  PDF
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleExport('email')}
                  disabled={exportRecapMutation.isPending}
                  className="flex items-center gap-2"
                >
                  <Mail className="h-4 w-4" />
                  Email HTML
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Recap Preview */}
          <Card>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-2xl">{currentRecap.title}</CardTitle>
                  <p className="text-gray-500 mt-1">Week ending {currentRecap.weekEnding}</p>
                </div>
                <Badge variant="secondary">{currentRecap.reportType}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              
              {/* Primary Market Data */}
              <div>
                <h3 className="text-lg font-semibold mb-3">Primary Market Data</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <h4 className="font-medium mb-2">Supply & Issuance</h4>
                    <div className="space-y-1 text-sm">
                      <div>Weekly: {formatCurrency(currentRecap.primaryMarketData.supply.weeklyIssuance)} ({formatChange(currentRecap.primaryMarketData.supply.weeklyIssuanceChange)})</div>
                      <div>YTD: {formatCurrency(currentRecap.primaryMarketData.supply.ytdIssuance)} ({formatChange(currentRecap.primaryMarketData.supply.ytdIssuanceChange)})</div>
                    </div>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg">
                    <h4 className="font-medium mb-2">Spreads</h4>
                    <div className="space-y-1 text-sm">
                      <div>IG Index: {formatBps(currentRecap.primaryMarketData.spreads.igIndex, currentRecap.primaryMarketData.spreads.igIndexChange)}</div>
                      <div>HY Index: {formatBps(currentRecap.primaryMarketData.spreads.hvIndex, currentRecap.primaryMarketData.spreads.hvIndexChange)}</div>
                    </div>
                  </div>
                </div>
                <div className="mt-4 space-y-2">
                  <div><strong>Outlook:</strong> {currentRecap.primaryMarketData.outlook}</div>
                  <div><strong>Sentiment:</strong> {currentRecap.primaryMarketData.sentiment}</div>
                </div>
              </div>

              <Separator />

              {/* Notable Issuances */}
              <div>
                <h3 className="text-lg font-semibold mb-3">Notable Issuances</h3>
                <div className="space-y-4">
                  {currentRecap.notableIssuances.map((issuance, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h4 className="font-semibold">{issuance.issuer} ({issuance.ticker})</h4>
                          <div className="text-sm text-gray-600">
                            {formatCurrency(issuance.size)} | {issuance.sector} | {issuance.rating}
                          </div>
                        </div>
                      </div>
                      <div className="text-sm space-y-1">
                        <div><strong>Pricing:</strong> {issuance.pricing}</div>
                        <div><strong>Use of Proceeds:</strong> {issuance.useOfProceeds}</div>
                        <div className="mt-2">
                          <ul className="space-y-1">
                            {issuance.commentary.map((comment, i) => (
                              <li key={i} className="text-gray-700">• {comment}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <Separator />

              {/* Market Commentary */}
              <div>
                <h3 className="text-lg font-semibold mb-3">Market Commentary</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium mb-2">US Macro</h4>
                    <ul className="text-sm space-y-1">
                      {currentRecap.marketCommentary.usMacro.map((comment, i) => (
                        <li key={i} className="text-gray-700">• {comment}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">Rates Outlook</h4>
                    <ul className="text-sm space-y-1">
                      {currentRecap.marketCommentary.ratesOutlook.map((comment, i) => (
                        <li key={i} className="text-gray-700">• {comment}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">Sentiment & Strategy</h4>
                    <ul className="text-sm space-y-1">
                      {currentRecap.marketCommentary.sentimentStrategy.map((comment, i) => (
                        <li key={i} className="text-gray-700">• {comment}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">Global Context</h4>
                    <ul className="text-sm space-y-1">
                      {currentRecap.marketCommentary.globalContext.map((comment, i) => (
                        <li key={i} className="text-gray-700">• {comment}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Key Takeaways */}
              <div>
                <h3 className="text-lg font-semibold mb-3">Key Takeaways</h3>
                <ul className="space-y-2">
                  {currentRecap.keyTakeaways.map((takeaway, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-blue-600 mt-1">•</span>
                      <span>{takeaway}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Separator />

              {/* Next Week Outlook */}
              <div>
                <h3 className="text-lg font-semibold mb-3">Next Week Outlook</h3>
                <p className="text-gray-700">{currentRecap.nextWeekOutlook}</p>
              </div>

              <div className="text-xs text-gray-500 pt-4 border-t">
                Generated on {new Date(currentRecap.generatedAt).toLocaleString()}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}