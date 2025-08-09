import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import DemoControls from "@/components/demo/DemoControls";
import { 
  DollarSign, 
  Waves, 
  TrendingDown, 
  Percent,
  FilePlus,
  Shield,
  Grid3X3,
  MessageCircle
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
  const { data: cashPositions } = useQuery({
    queryKey: ["/api/cash-positions"],
  });

  // Calculate total cash
  const totalCash = cashPositions?.reduce((sum: number, pos: any) => 
    sum + parseFloat(pos.balance), 0) || 0;

  return (
    <div className="space-y-8">
      {/* Demo Controls */}
      <DemoControls />
      
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Cash on Hand</p>
                <p className="text-2xl font-bold text-slate-900" data-testid="cash-balance">
                  ${(totalCash / 1e9).toFixed(1)}B
                </p>
                <p className="text-sm text-green-600">+3.2% vs last month</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Total Liquidity</p>
                <p className="text-2xl font-bold text-slate-900" data-testid="fx-exposure">$4.8B</p>
                <p className="text-sm text-green-600">+1.8% vs last month</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Waves className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Net Debt</p>
                <p className="text-2xl font-bold text-slate-900" data-testid="debt-maturity">$8.2B</p>
                <p className="text-sm text-red-600">+0.5% vs last month</p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <TrendingDown className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Weighted Avg Coupon</p>
                <p className="text-2xl font-bold text-slate-900">4.35%</p>
                <p className="text-sm text-slate-500">Fixed rate portfolio</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Percent className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Liquidity Trend</CardTitle>
            <select className="text-sm border border-slate-300 rounded-md px-3 py-1">
              <option>Last 12 months</option>
              <option>Last 6 months</option>
              <option>Last 3 months</option>
            </select>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={liquidityData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis tickFormatter={(value) => `$${value}B`} />
                  <Tooltip formatter={(value) => [`$${value}B`, 'Total Liquidity']} />
                  <Line 
                    type="monotone" 
                    dataKey="liquidity" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={2}
                    dot={{ fill: "hsl(var(--primary))" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Debt Maturity Wall</CardTitle>
            <Button variant="outline" size="sm">View Details</Button>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={maturityData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="year" />
                  <YAxis tickFormatter={(value) => `$${value}B`} />
                  <Tooltip formatter={(value) => [`$${value}B`]} />
                  <Legend />
                  <Bar dataKey="USD" stackId="a" fill="hsl(var(--primary))" name="USD ($B)" />
                  <Bar dataKey="EUR" stackId="a" fill="hsl(var(--chart-2))" name="EUR (€B)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Market Updates and Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>This Week in Markets</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="border-l-4 border-blue-500 pl-4">
              <p className="font-medium text-slate-900">Fed Holds Rates Steady</p>
              <p className="text-sm text-slate-600">Federal Reserve maintains 5.25-5.50% target range, signals data-dependent approach for 2024</p>
            </div>
            <div className="border-l-4 border-green-500 pl-4">
              <p className="font-medium text-slate-900">Credit Spreads Tighten</p>
              <p className="text-sm text-slate-600">Investment grade spreads narrow 5bps week-over-week on strong earnings momentum</p>
            </div>
            <div className="border-l-4 border-yellow-500 pl-4">
              <p className="font-medium text-slate-900">Dollar Strength Continues</p>
              <p className="text-sm text-slate-600">DXY up 0.8% on robust economic data, EUR/USD tests 1.0800 support</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Treasurer's Watch</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="font-medium text-yellow-800">Q1 Funding Window</p>
              <p className="text-sm text-yellow-700">$1.2B term loan maturing March 2024. Market conditions favorable for refinancing.</p>
            </div>
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="font-medium text-blue-800">FX Hedge Rolling</p>
              <p className="text-sm text-blue-700">EUR exposure hedges expire Dec 31. Consider extending based on forward curve.</p>
            </div>
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <p className="font-medium text-green-800">10b5-1 Execution</p>
              <p className="text-sm text-green-700">On track to complete $1.3B authorization by Q2 2024 based on current pace.</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button className="w-full justify-center" size="lg">
              <FilePlus className="w-4 h-4 mr-2" />
              Create Board Pack
            </Button>
            <Button className="w-full justify-center" variant="outline" size="lg">
              <Shield className="w-4 h-4 mr-2" />
              Run FX Hedge Plan
            </Button>
            <Button className="w-full justify-center" variant="outline" size="lg">
              <Grid3X3 className="w-4 h-4 mr-2" />
              Update 10b5-1 Grid
            </Button>
            <Button className="w-full justify-center" variant="outline" size="lg">
              <MessageCircle className="w-4 h-4 mr-2" />
              Ask AI Copilot
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
