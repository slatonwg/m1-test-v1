'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatCurrency, formatCurrencyCompact } from '../../../packages/utils/src/index';
import { 
  Search, 
  TrendingUp, 
  TrendingDown,
  FileText,
  BarChart3,
  Calendar,
  Download,
  Eye,
  DollarSign
} from 'lucide-react';

export function ResearchPage() {
  // Mock research data
  const newIssues = [
    { 
      issuer: 'Apple Inc.', 
      rating: 'AA+', 
      maturity: '2034-02-15', 
      coupon: '4.125%', 
      size: 3500000000, 
      spread: 'T+68bp', 
      status: 'Announced',
      bookrunners: 'GS, JPM, MS',
      useOfProceeds: 'General corporate purposes'
    },
    { 
      issuer: 'Microsoft Corp.', 
      rating: 'AAA', 
      maturity: '2031-08-08', 
      coupon: '3.750%', 
      size: 2750000000, 
      spread: 'T+52bp', 
      status: 'Pricing',
      bookrunners: 'BAC, C, DB',
      useOfProceeds: 'Refinancing'
    },
    { 
      issuer: 'Johnson & Johnson', 
      rating: 'AAA', 
      maturity: '2033-05-15', 
      coupon: '4.000%', 
      size: 2000000000, 
      spread: 'T+48bp', 
      status: 'Launched',
      bookrunners: 'JPM, GS, WF',
      useOfProceeds: 'Acquisitions'
    },
    { 
      issuer: 'Berkshire Hathaway', 
      rating: 'AA+', 
      maturity: '2029-11-30', 
      coupon: '3.625%', 
      size: 1500000000, 
      spread: 'T+71bp', 
      status: 'Complete',
      bookrunners: 'GS, BAC, C',
      useOfProceeds: 'Working capital'
    },
  ];

  const spreadsHeatmap = [
    { sector: 'Technology', '2Y': 45, '5Y': 62, '10Y': 78, '30Y': 95, trend: 'stable' },
    { sector: 'Healthcare', '2Y': 38, '5Y': 54, '10Y': 71, '30Y': 88, trend: 'tightening' },
    { sector: 'Financials', '2Y': 67, '5Y': 89, '10Y': 112, '30Y': 145, trend: 'widening' },
    { sector: 'Consumer Discretionary', '2Y': 78, '5Y': 98, '10Y': 125, '30Y': 165, trend: 'widening' },
    { sector: 'Industrials', '2Y': 52, '5Y': 71, '10Y': 89, '30Y': 118, trend: 'stable' },
    { sector: 'Energy', '2Y': 95, '5Y': 125, '10Y': 156, '30Y': 198, trend: 'tightening' },
  ];

  const fundFlows = [
    { week: 'Aug 5', igCorp: 2.4, igGov: -0.8, hyCredit: 1.2, munis: 0.6, total: 3.4 },
    { week: 'Jul 29', igCorp: 1.8, igGov: 1.2, hyCredit: -0.4, munis: 0.8, total: 3.4 },
    { week: 'Jul 22', igCorp: 3.2, igGov: 0.4, hyCredit: 0.8, munis: 1.1, total: 5.5 },
    { week: 'Jul 15', igCorp: 0.9, igGov: 2.1, hyCredit: -1.2, munis: 0.4, total: 2.2 },
    { week: 'Jul 8', igCorp: 4.1, igGov: -1.5, hyCredit: 2.3, munis: 1.2, total: 6.1 },
  ];

  const weeklyReports = [
    { 
      title: 'IG Weekly - August 9, 2025', 
      date: '2025-08-09', 
      status: 'Published', 
      highlights: 'New issue calendar lighter, spreads stable across sectors',
      downloads: 245
    },
    { 
      title: 'IG Weekly - August 2, 2025', 
      date: '2025-08-02', 
      status: 'Published', 
      highlights: 'Fed policy shift supports tighter spreads, tech outperforms',
      downloads: 312
    },
    { 
      title: 'IG Weekly - July 26, 2025', 
      date: '2025-07-26', 
      status: 'Published', 
      highlights: 'Earnings season positive for credit, supply/demand balanced',
      downloads: 298
    },
  ];

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'tightening':
        return <TrendingDown className="h-3 w-3 text-green-600" />;
      case 'widening':
        return <TrendingUp className="h-3 w-3 text-red-600" />;
      default:
        return <span className="h-3 w-3 text-slate-400">−</span>;
    }
  };

  const getSpreadColor = (spread: number) => {
    if (spread < 60) return 'text-green-600';
    if (spread < 100) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Research & Analysis</h1>
          <p className="text-muted-foreground">Market analysis, new issue tracker, and investment grade weekly reports</p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700">
          <FileText className="h-4 w-4 mr-2" />
          Generate IG Weekly
        </Button>
      </div>

      <Tabs defaultValue="new-issues" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="new-issues">New Issue Tracker</TabsTrigger>
          <TabsTrigger value="spreads">Spreads Heatmap</TabsTrigger>
          <TabsTrigger value="flows">Fund Flows</TabsTrigger>
          <TabsTrigger value="reports">IG Weekly Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="new-issues" className="space-y-6">
          {/* Summary Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4 text-blue-600" />
                  <div className="text-sm font-medium text-slate-600">This Week</div>
                </div>
                <div className="text-2xl font-bold">4</div>
                <div className="text-xs text-slate-500">New issues</div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center space-x-2">
                  <DollarSign className="h-4 w-4 text-green-600" />
                  <div className="text-sm font-medium text-slate-600">Total Volume</div>
                </div>
                <div className="text-2xl font-bold">$9.8B</div>
                <div className="text-xs text-slate-500">This week</div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center space-x-2">
                  <BarChart3 className="h-4 w-4 text-purple-600" />
                  <div className="text-sm font-medium text-slate-600">Avg Spread</div>
                </div>
                <div className="text-2xl font-bold">T+60bp</div>
                <div className="text-xs text-slate-500">IG corporate</div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center space-x-2">
                  <TrendingUp className="h-4 w-4 text-orange-600" />
                  <div className="text-sm font-medium text-slate-600">MTD Volume</div>
                </div>
                <div className="text-2xl font-bold">$28B</div>
                <div className="text-xs text-slate-500">vs $32B last month</div>
              </CardContent>
            </Card>
          </div>

          {/* New Issues Table */}
          <Card>
            <CardHeader>
              <CardTitle>New Issue Calendar</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Issuer</TableHead>
                      <TableHead>Rating</TableHead>
                      <TableHead>Maturity</TableHead>
                      <TableHead className="text-right">Size</TableHead>
                      <TableHead className="text-right">Coupon</TableHead>
                      <TableHead className="text-right">Spread</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Bookrunners</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {newIssues.map((issue, index) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">{issue.issuer}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{issue.rating}</Badge>
                        </TableCell>
                        <TableCell>{new Date(issue.maturity).toLocaleDateString()}</TableCell>
                        <TableCell className="text-right font-mono">
                          {formatCurrencyCompact(issue.size)}
                        </TableCell>
                        <TableCell className="text-right font-mono">{issue.coupon}</TableCell>
                        <TableCell className="text-right font-mono">{issue.spread}</TableCell>
                        <TableCell>
                          <Badge variant={
                            issue.status === 'Complete' ? 'default' :
                            issue.status === 'Pricing' ? 'secondary' : 'outline'
                          }>
                            {issue.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-slate-600">{issue.bookrunners}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="spreads" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Credit Spreads by Sector & Maturity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Sector</TableHead>
                      <TableHead className="text-right">2Y</TableHead>
                      <TableHead className="text-right">5Y</TableHead>
                      <TableHead className="text-right">10Y</TableHead>
                      <TableHead className="text-right">30Y</TableHead>
                      <TableHead>Trend</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {spreadsHeatmap.map((sector, index) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">{sector.sector}</TableCell>
                        <TableCell className={`text-right font-mono ${getSpreadColor(sector['2Y'])}`}>
                          {sector['2Y']}bp
                        </TableCell>
                        <TableCell className={`text-right font-mono ${getSpreadColor(sector['5Y'])}`}>
                          {sector['5Y']}bp
                        </TableCell>
                        <TableCell className={`text-right font-mono ${getSpreadColor(sector['10Y'])}`}>
                          {sector['10Y']}bp
                        </TableCell>
                        <TableCell className={`text-right font-mono ${getSpreadColor(sector['30Y'])}`}>
                          {sector['30Y']}bp
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-1">
                            {getTrendIcon(sector.trend)}
                            <span className="capitalize text-sm">{sector.trend}</span>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="flows" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Weekly Fund Flows ($B)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Week</TableHead>
                      <TableHead className="text-right">IG Corp</TableHead>
                      <TableHead className="text-right">IG Gov</TableHead>
                      <TableHead className="text-right">HY Credit</TableHead>
                      <TableHead className="text-right">Munis</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {fundFlows.map((flow, index) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">{flow.week}</TableCell>
                        <TableCell className={`text-right font-mono ${flow.igCorp >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {flow.igCorp >= 0 ? '+' : ''}{flow.igCorp}
                        </TableCell>
                        <TableCell className={`text-right font-mono ${flow.igGov >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {flow.igGov >= 0 ? '+' : ''}{flow.igGov}
                        </TableCell>
                        <TableCell className={`text-right font-mono ${flow.hyCredit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {flow.hyCredit >= 0 ? '+' : ''}{flow.hyCredit}
                        </TableCell>
                        <TableCell className={`text-right font-mono ${flow.munis >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {flow.munis >= 0 ? '+' : ''}{flow.munis}
                        </TableCell>
                        <TableCell className={`text-right font-mono font-semibold ${flow.total >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {flow.total >= 0 ? '+' : ''}{flow.total}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Investment Grade Weekly Reports</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {weeklyReports.map((report, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <h4 className="font-medium">{report.title}</h4>
                        <Badge variant="secondary">{report.status}</Badge>
                      </div>
                      <p className="text-sm text-slate-600 mt-1">{report.highlights}</p>
                      <div className="flex items-center space-x-4 mt-2 text-xs text-slate-500">
                        <span>Published: {new Date(report.date).toLocaleDateString()}</span>
                        <span>Downloads: {report.downloads}</span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button variant="outline" size="sm">
                        <Eye className="h-3 w-3 mr-1" />
                        View
                      </Button>
                      <Button variant="outline" size="sm">
                        <Download className="h-3 w-3 mr-1" />
                        Download
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Generate New Report */}
          <Card>
            <CardHeader>
              <CardTitle>Generate New IG Weekly Report</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <h4 className="font-medium text-blue-800 mb-2">Next Report: August 16, 2025</h4>
                  <div className="text-sm text-blue-600 space-y-1">
                    <div>• Market overview and key themes</div>
                    <div>• New issue calendar and pricing trends</div>
                    <div>• Sector rotation and relative value analysis</div>
                    <div>• Fund flow analysis and technical factors</div>
                    <div>• Outlook and recommendations</div>
                  </div>
                </div>
                <Button className="w-full">
                  <FileText className="h-4 w-4 mr-2" />
                  Generate IG Weekly Report
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}