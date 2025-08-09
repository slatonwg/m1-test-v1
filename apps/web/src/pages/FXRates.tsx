import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { apiRequest } from "@/lib/queryClient";

export default function FXRates() {
  const [selectedPair, setSelectedPair] = useState("EUR/USD");

  const { data: fxRates, isLoading } = useQuery({
    queryKey: ["/api/fx-rates"],
  });

  const newsletterMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/newsletter/fx-rates", {});
      return response.json();
    }
  });

  // Filter spot rates and forward rates
  const spotRates = fxRates?.filter((rate: any) => rate.tenor === "SPOT") || [];
  const forwardRates = fxRates?.filter((rate: any) => 
    rate.currencyPair === selectedPair && rate.forwardRate
  ) || [];

  // Format forward curve data
  const forwardCurveData = forwardRates.map((rate: any) => ({
    tenor: rate.tenor,
    rate: parseFloat(rate.forwardRate || rate.spotRate)
  }));

  const formatRate = (rate: string, decimals = 4) => {
    return parseFloat(rate).toFixed(decimals);
  };

  const formatChange = (change: string, changePercent: string) => {
    const changeNum = parseFloat(change);
    const isPositive = changeNum >= 0;
    return {
      value: `${isPositive ? '+' : ''}${change} (${isPositive ? '+' : ''}${changePercent}%)`,
      className: isPositive ? 'text-green-600' : 'text-red-600'
    };
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Spot & Forwards */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Spot & Forward Rates</CardTitle>
            <Button variant="outline" size="sm">
              <Plus className="w-4 h-4 mr-1" />
              Add Ticker
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {isLoading ? (
              <div className="text-center text-slate-500">Loading rates...</div>
            ) : (
              spotRates.map((rate: any) => {
                const change = formatChange(rate.change, rate.changePercent);
                return (
                  <div key={rate.id} className="flex items-center justify-between p-4 border border-slate-200 rounded-lg">
                    <div>
                      <p className="font-semibold text-slate-900">{rate.currencyPair}</p>
                      <p className="text-sm text-slate-500">Spot Rate</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-bold text-slate-900">
                        {formatRate(rate.spotRate)}
                      </p>
                      <p className={`text-sm ${change.className}`}>
                        {change.value}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        {/* Forward Curve Chart */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>{selectedPair} Forward Curve</CardTitle>
            <select 
              className="text-sm border border-slate-300 rounded-md px-3 py-1"
              value={selectedPair}
              onChange={(e) => setSelectedPair(e.target.value)}
            >
              <option>EUR/USD</option>
              <option>GBP/USD</option>
              <option>USD/JPY</option>
            </select>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={forwardCurveData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="tenor" />
                  <YAxis tickFormatter={(value) => value.toFixed(4)} />
                  <Tooltip formatter={(value) => [value.toFixed(4), 'Forward Rate']} />
                  <Line 
                    type="monotone" 
                    dataKey="rate" 
                    stroke="hsl(var(--chart-5))" 
                    strokeWidth={2}
                    dot={{ fill: "hsl(var(--chart-5))" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Newsletter and Hedging */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Monthly FX & Rates Newsletter</CardTitle>
            <Button 
              onClick={() => newsletterMutation.mutate()}
              disabled={newsletterMutation.isPending}
            >
              {newsletterMutation.isPending ? 'Generating...' : 'Generate'}
            </Button>
          </CardHeader>
          <CardContent>
            {newsletterMutation.data ? (
              <div className="bg-slate-50 p-4 rounded-lg space-y-3">
                <h4 className="font-semibold text-slate-900">{newsletterMutation.data.title}</h4>
                <div className="space-y-3 text-sm text-slate-700">
                  <p><strong>Key Movements:</strong> {newsletterMutation.data.keyMovements}</p>
                  <p><strong>Forward Outlook:</strong> {newsletterMutation.data.forwardOutlook}</p>
                  <p><strong>P&L Impact:</strong> {newsletterMutation.data.pnlImpact}</p>
                </div>
              </div>
            ) : (
              <div className="bg-slate-50 p-4 rounded-lg">
                <p className="text-sm text-slate-600">
                  Generate monthly FX market commentary with P&L impact analysis and forward outlook for distribution to finance team.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Hedging Panel */}
        <Card>
          <CardHeader>
            <CardTitle>Current Hedge Positions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="border border-slate-200 rounded-lg p-4">
              <div className="flex justify-between mb-2">
                <span className="font-medium text-slate-900">EUR Exposure</span>
                <span className="text-sm text-slate-500">Hedge Ratio: 78%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Notional: €450M</span>
                <span className="text-slate-600">Avg Rate: 1.0920</span>
              </div>
            </div>
            <div className="border border-slate-200 rounded-lg p-4">
              <div className="flex justify-between mb-2">
                <span className="font-medium text-slate-900">GBP Exposure</span>
                <span className="text-sm text-slate-500">Hedge Ratio: 65%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Notional: £125M</span>
                <span className="text-slate-600">Avg Rate: 1.2780</span>
              </div>
            </div>
            <Button className="w-full mt-4 bg-green-500 hover:bg-green-600">
              View Proposed Hedges
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
