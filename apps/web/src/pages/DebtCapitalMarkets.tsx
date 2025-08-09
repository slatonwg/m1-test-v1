import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";

// Mock data for charts
const maturityScheduleData = [
  { year: '2024', amount: 1.2 },
  { year: '2025', amount: 0.8 },
  { year: '2026', amount: 2.0 },
  { year: '2027', amount: 1.5 },
  { year: '2028', amount: 1.8 },
  { year: '2029', amount: 1.5 },
  { year: '2030+', amount: 0.7 },
];

const interestExpenseData = [
  { year: '2020', fixed: 180, floating: 45 },
  { year: '2021', fixed: 195, floating: 38 },
  { year: '2022', fixed: 210, floating: 52 },
  { year: '2023', fixed: 225, floating: 48 },
  { year: '2024E', fixed: 240, floating: 55 },
];

export default function DebtCapitalMarkets() {
  const { data: debtInstruments, isLoading } = useQuery({
    queryKey: ["/api/debt-instruments"],
  });

  const formatCurrency = (amount: string, currency = "USD") => {
    const num = parseFloat(amount);
    if (currency === "EUR") {
      return `€${(num / 1e9).toFixed(1)}B`;
    }
    return `$${(num / 1e9).toFixed(1)}B`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="space-y-6">
      {/* Debt Portfolio Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Debt Portfolio Overview</CardTitle>
          <div className="flex space-x-2">
            <Button variant="outline" size="sm">Add Hypothetical Issuance</Button>
            <Button variant="outline" size="sm">Refi Scenario</Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">ISIN</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Currency</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Coupon</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Maturity</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Size</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Issuer</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-4 text-center text-slate-500">Loading...</td>
                  </tr>
                ) : (
                  debtInstruments?.map((instrument: any) => (
                    <tr key={instrument.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">
                        {instrument.isin}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                        <Badge variant="outline">{instrument.currency}</Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                        {parseFloat(instrument.coupon).toFixed(3)}%
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                        {formatDate(instrument.maturityDate)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                        {formatCurrency(instrument.principalAmount, instrument.currency)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                        {instrument.issuerEntity}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Maturity Schedule */}
        <Card>
          <CardHeader>
            <CardTitle>Maturity Schedule</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={maturityScheduleData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="year" />
                  <YAxis tickFormatter={(value) => `$${value}B`} />
                  <Tooltip formatter={(value) => [`$${value}B`, 'Principal Amount']} />
                  <Bar dataKey="amount" fill="hsl(var(--primary))" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Interest Expense Trajectory */}
        <Card>
          <CardHeader>
            <CardTitle>Interest Expense Trajectory</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={interestExpenseData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="year" />
                  <YAxis tickFormatter={(value) => `$${value}M`} />
                  <Tooltip formatter={(value, name) => [
                    `$${value}M`, 
                    name === 'fixed' ? 'Fixed Rate' : 'Floating Rate'
                  ]} />
                  <Line 
                    type="monotone" 
                    dataKey="fixed" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={2}
                    name="Fixed Rate"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="floating" 
                    stroke="hsl(var(--chart-3))" 
                    strokeWidth={2}
                    name="Floating Rate"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Portfolio Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <p className="text-sm font-medium text-slate-600">Total Outstanding</p>
              <p className="text-2xl font-bold text-slate-900">$8.2B</p>
              <p className="text-sm text-slate-500">Across all instruments</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <p className="text-sm font-medium text-slate-600">Weighted Average Coupon</p>
              <p className="text-2xl font-bold text-slate-900">4.35%</p>
              <p className="text-sm text-slate-500">Fixed rate portfolio</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <p className="text-sm font-medium text-slate-600">Average Maturity</p>
              <p className="text-2xl font-bold text-slate-900">5.2 yrs</p>
              <p className="text-sm text-slate-500">Duration-weighted</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
