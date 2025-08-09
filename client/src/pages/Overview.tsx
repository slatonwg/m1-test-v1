import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DataEmptyState, LoadingEmptyState, ErrorEmptyState } from "@/components/ui/empty-state";
import { SuccessStatus, WarningStatus, InfoStatus } from "@/components/ui/status-indicator";
import DemoControls from "@/components/demo/DemoControls";
import { 
  DollarSign, 
  Waves, 
  TrendingDown, 
  Percent,
  FilePlus,
  Shield,
  Grid3X3,
  MessageCircle,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Info
} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from "recharts";

// Mock chart data
const liquidityData = [
  { month: 'Jan', liquidity: 4.2 },
  { month: 'Feb', liquidity: 4.1 },
  { month: 'Mar', liquidity: 4.3 },
  { month: 'Apr', liquidity: 4.5 },
  { month: 'May', liquidity: 4.4 },
  { month: 'Jun', liquidity: 4.6 },
  { month: 'Jul', liquidity: 4.5 },
  { month: 'Aug', liquidity: 4.7 },
  { month: 'Sep', liquidity: 4.6 },
  { month: 'Oct', liquidity: 4.8 },
  { month: 'Nov', liquidity: 4.9 },
  { month: 'Dec', liquidity: 4.8 },
];

const maturityData = [
  { year: '2024', USD: 1.2, EUR: 0 },
  { year: '2025', USD: 0.8, EUR: 0.3 },
  { year: '2026', USD: 2.0, EUR: 0 },
  { year: '2027', USD: 1.5, EUR: 0.5 },
  { year: '2028', USD: 1.8, EUR: 0 },
  { year: '2029', USD: 1.5, EUR: 0.2 },
  { year: '2030+', USD: 0.7, EUR: 0 },
];

export default function Overview() {
  const { data: cashPositions, isLoading, error } = useQuery({
    queryKey: ["/api/cash-positions"],
  });

  // Calculate total cash
  const totalCash = cashPositions && Array.isArray(cashPositions) 
    ? cashPositions.reduce((sum: number, pos: any) => sum + parseFloat(pos.balance), 0) 
    : 0;

  return (
    <div className="page-content">
      {/* Skip link for accessibility */}
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Page Header */}
      <header className="page-header">
        <h1 className="page-title">Treasury Dashboard</h1>
        <p className="page-description">
          Monitor cash positions, liquidity metrics, and key treasury operations in real-time.
        </p>
      </header>

      {/* Demo Controls */}
      <DemoControls />
      
      <main id="main-content">
        {/* Status Banner */}
        <div className="mb-6 p-4 bg-muted/30 rounded-lg border border-border">
          <div className="flex items-center gap-4">
            <InfoStatus icon={Info}>
              Demo Environment
            </InfoStatus>
            <SuccessStatus icon={CheckCircle}>
              All Systems Operational
            </SuccessStatus>
            <WarningStatus icon={AlertTriangle}>
              Mock Data in Use
            </WarningStatus>
          </div>
        </div>

        {/* KPI Cards */}
        <section aria-labelledby="kpi-section">
          <h2 id="kpi-section" className="sr-only">Key Performance Indicators</h2>
          
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {[...Array(4)].map((_, i) => (
                <Card key={i} className="treasury-card-comfortable">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <div className="skeleton-text w-24"></div>
                      <div className="skeleton-title w-16"></div>
                      <div className="skeleton-text w-20"></div>
                    </div>
                    <div className="skeleton w-12 h-12 rounded-lg"></div>
                  </div>
                </Card>
              ))}
            </div>
          ) : error ? (
            <ErrorEmptyState 
              title="Failed to load KPI data"
              description="We couldn't retrieve the latest treasury metrics. Please try refreshing the page."
              action={{
                label: "Retry",
                onClick: () => window.location.reload()
              }}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <Card className="treasury-card-comfortable" role="article" aria-labelledby="cash-on-hand">
                <div className="flex items-start justify-between">
                  <div>
                    <p id="cash-on-hand" className="kpi-label">Cash on Hand</p>
                    <p className="kpi-value" data-testid="cash-balance">
                      ${(totalCash / 1e9).toFixed(1)}B
                    </p>
                    <p className="kpi-change positive">
                      <TrendingUp className="w-3 h-3 inline mr-1" aria-hidden="true" />
                      +3.2% vs last month
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-success/10 rounded-lg flex items-center justify-center">
                    <DollarSign className="w-6 h-6 text-success" aria-hidden="true" />
                  </div>
                </div>
              </Card>

              <Card className="treasury-card-comfortable" role="article" aria-labelledby="liquidity-ratio">
                <div className="flex items-start justify-between">
                  <div>
                    <p id="liquidity-ratio" className="kpi-label">Liquidity Ratio</p>
                    <p className="kpi-value">4.2x</p>
                    <p className="kpi-change neutral">Optimal range</p>
                  </div>
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                    <Waves className="w-6 h-6 text-primary" aria-hidden="true" />
                  </div>
                </div>
              </Card>

              <Card className="treasury-card-comfortable" role="article" aria-labelledby="total-debt">
                <div className="flex items-start justify-between">
                  <div>
                    <p id="total-debt" className="kpi-label">Total Debt</p>
                    <p className="kpi-value">$8.3B</p>
                    <p className="kpi-change negative">
                      <TrendingDown className="w-3 h-3 inline mr-1" aria-hidden="true" />
                      -1.8% vs last month
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-destructive/10 rounded-lg flex items-center justify-center">
                    <TrendingDown className="w-6 h-6 text-destructive" aria-hidden="true" />
                  </div>
                </div>
              </Card>

              <Card className="treasury-card-comfortable" role="article" aria-labelledby="hedge-coverage">
                <div className="flex items-start justify-between">
                  <div>
                    <p id="hedge-coverage" className="kpi-label">Hedge Coverage</p>
                    <p className="kpi-value">78%</p>
                    <p className="kpi-change neutral">Within policy</p>
                  </div>
                  <div className="w-12 h-12 bg-warning/10 rounded-lg flex items-center justify-center">
                    <Percent className="w-6 h-6 text-warning" aria-hidden="true" />
                  </div>
                </div>
              </Card>
            </div>
          )}
        </section>

        {/* Charts */}
        <section aria-labelledby="charts-section">
          <h2 id="charts-section" className="text-xl font-semibold mb-6">Treasury Analytics</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Liquidity Trend Chart */}
            <Card className="chart-container" role="img" aria-labelledby="liquidity-chart-title">
              <div className="chart-header">
                <h3 id="liquidity-chart-title" className="chart-title">Liquidity Trend</h3>
                <p className="text-sm text-muted-foreground">12-month rolling average</p>
              </div>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={liquidityData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis 
                      dataKey="month" 
                      tick={{ fontSize: 12 }}
                      axisLine={{ stroke: '#e2e8f0' }}
                    />
                    <YAxis 
                      tick={{ fontSize: 12 }}
                      axisLine={{ stroke: '#e2e8f0' }}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: 'var(--radius)',
                        fontSize: '12px'
                      }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="liquidity" 
                      stroke="hsl(var(--primary))" 
                      strokeWidth={3}
                      dot={{ fill: 'hsl(var(--primary))', strokeWidth: 2, r: 4 }}
                      activeDot={{ r: 6, stroke: 'hsl(var(--primary))', strokeWidth: 2 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>

            {/* Debt Maturity Profile */}
            <Card className="chart-container" role="img" aria-labelledby="maturity-chart-title">
              <div className="chart-header">
                <h3 id="maturity-chart-title" className="chart-title">Debt Maturity Wall ($B)</h3>
                <p className="text-sm text-muted-foreground">Outstanding debt by maturity</p>
              </div>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={maturityData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis 
                      dataKey="year" 
                      tick={{ fontSize: 12 }}
                      axisLine={{ stroke: '#e2e8f0' }}
                    />
                    <YAxis 
                      tick={{ fontSize: 12 }}
                      axisLine={{ stroke: '#e2e8f0' }}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: 'var(--radius)',
                        fontSize: '12px'
                      }}
                    />
                    <Legend />
                    <Bar dataKey="USD" fill="hsl(var(--primary))" radius={[2, 2, 0, 0]} />
                    <Bar dataKey="EUR" fill="hsl(var(--success))" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>
        </section>

        {/* Quick Actions */}
        <section aria-labelledby="actions-section">
          <h2 id="actions-section" className="text-xl font-semibold mb-6">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Button
              variant="outline"
              className="treasury-card-comfortable h-auto flex-col space-y-3 border-dashed hover:bg-accent/50"
              aria-describedby="new-transaction-desc"
            >
              <FilePlus className="w-8 h-8 text-muted-foreground" aria-hidden="true" />
              <div className="text-center">
                <h3 className="font-medium text-foreground">New Transaction</h3>
                <p id="new-transaction-desc" className="text-sm text-muted-foreground">Record treasury activity</p>
              </div>
            </Button>

            <Button
              variant="outline"
              className="treasury-card-comfortable h-auto flex-col space-y-3 border-dashed hover:bg-accent/50"
              aria-describedby="risk-review-desc"
            >
              <Shield className="w-8 h-8 text-muted-foreground" aria-hidden="true" />
              <div className="text-center">
                <h3 className="font-medium text-foreground">Risk Review</h3>
                <p id="risk-review-desc" className="text-sm text-muted-foreground">Check exposure limits</p>
              </div>
            </Button>

            <Button
              variant="outline"
              className="treasury-card-comfortable h-auto flex-col space-y-3 border-dashed hover:bg-accent/50"
              aria-describedby="portfolio-view-desc"
            >
              <Grid3X3 className="w-8 h-8 text-muted-foreground" aria-hidden="true" />
              <div className="text-center">
                <h3 className="font-medium text-foreground">Portfolio View</h3>
                <p id="portfolio-view-desc" className="text-sm text-muted-foreground">Analyze positions</p>
              </div>
            </Button>

            <Button
              variant="outline"
              className="treasury-card-comfortable h-auto flex-col space-y-3 border-dashed hover:bg-accent/50"
              aria-describedby="ai-assistant-desc"
            >
              <MessageCircle className="w-8 h-8 text-muted-foreground" aria-hidden="true" />
              <div className="text-center">
                <h3 className="font-medium text-foreground">AI Assistant</h3>
                <p id="ai-assistant-desc" className="text-sm text-muted-foreground">Ask treasury questions</p>
              </div>
            </Button>
          </div>
        </section>
      </main>
    </div>
  );
}
