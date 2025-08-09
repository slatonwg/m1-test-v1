import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

// Mock execution data
const executionData = [
  { month: 'Jan', actual: 150, plan: 180 },
  { month: 'Feb', actual: 170, plan: 180 },
  { month: 'Mar', actual: 190, plan: 180 },
  { month: 'Apr', actual: 160, plan: 180 },
  { month: 'May', actual: 185, plan: 180 },
  { month: 'Jun', actual: 200, plan: 180 },
  { month: 'Jul', actual: 175, plan: 180 },
  { month: 'Aug', actual: 195, plan: 180 },
  { month: 'Sep', actual: 180, plan: 180 },
  { month: 'Oct', actual: 165, plan: 180 },
  { month: 'Nov', actual: 185, plan: 180 },
  { month: 'Dec', actual: 185, plan: 180 },
];

export default function ShareRepurchase() {
  const { data: repurchaseData, isLoading } = useQuery({
    queryKey: ["/api/share-repurchase"],
  });

  const formatCurrency = (amount: string) => {
    const num = parseFloat(amount);
    return `$${(num / 1e9).toFixed(1)}B`;
  };

  const progressPercentage = repurchaseData ? 
    (parseFloat(repurchaseData.completedAmount) / parseFloat(repurchaseData.totalAuthorization)) * 100 : 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Authorization Progress */}
        <Card>
          <CardHeader>
            <CardTitle>Authorization Progress</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {isLoading ? (
              <div className="text-center text-slate-500">Loading...</div>
            ) : (
              <>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Completed</span>
                    <span>
                      {repurchaseData?.completedAmount && formatCurrency(repurchaseData.completedAmount)} / {repurchaseData?.totalAuthorization && formatCurrency(repurchaseData.totalAuthorization)}
                    </span>
                  </div>
                  <Progress value={progressPercentage} className="h-2" />
                  <p className="text-sm text-slate-600">
                    {repurchaseData?.remainingAmount && formatCurrency(repurchaseData.remainingAmount)} remaining authorization
                  </p>
                </div>
                <div className="pt-4 border-t border-slate-200">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Current Month</span>
                    <span className="font-semibold">
                      {repurchaseData?.monthlyExecution && formatCurrency(repurchaseData.monthlyExecution)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm mt-2">
                    <span className="text-slate-600">Target Completion</span>
                    <span className="font-semibold">
                      {repurchaseData?.targetCompletionDate && 
                        new Date(repurchaseData.targetCompletionDate).toLocaleDateString('en-US', {
                          month: 'short',
                          year: 'numeric'
                        })
                      }
                    </span>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Execution Pace */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Execution to Date vs Plan</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={executionData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis tickFormatter={(value) => `$${value}M`} />
                    <Tooltip formatter={(value, name) => [
                      `$${value}M`, 
                      name === 'actual' ? 'Actual Execution' : 'Planned Execution'
                    ]} />
                    <Line 
                      type="monotone" 
                      dataKey="actual" 
                      stroke="hsl(var(--primary))" 
                      strokeWidth={2}
                      name="Actual"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="plan" 
                      stroke="hsl(var(--muted-foreground))" 
                      strokeDasharray="5 5"
                      strokeWidth={2}
                      name="Plan"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Dynamic Grid */}
      <Card>
        <CardHeader>
          <CardTitle>10b5-1 Execution Grid</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Price Band</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Daily Volume</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Max Daily</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Execution Rate</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                <tr>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">$95.00 - $100.00</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">$2.5M</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">$5.0M</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">85%</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex px-2 py-1 text-xs font-semibold bg-green-100 text-green-800 rounded-full">Active</span>
                  </td>
                </tr>
                <tr>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">$100.01 - $105.00</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">$3.0M</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">$6.0M</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">92%</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex px-2 py-1 text-xs font-semibold bg-green-100 text-green-800 rounded-full">Active</span>
                  </td>
                </tr>
                <tr>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">$105.01 - $110.00</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">$1.8M</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">$4.0M</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">68%</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex px-2 py-1 text-xs font-semibold bg-yellow-100 text-yellow-800 rounded-full">Monitoring</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Q&A Helper */}
      <Card>
        <CardHeader>
          <CardTitle>CFO Q&A Helper</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="font-medium text-blue-800 mb-2">Q: How do we complete the remaining $1.3B authorization?</p>
            <p className="text-sm text-blue-700">
              Based on current execution pace of ~$185M/month, we're on track to complete the remaining authorization by Q2 2024. 
              Current market conditions support continuation of the program with price execution averaging $98.50/share.
            </p>
          </div>
          <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="font-medium text-green-800 mb-2">Q: What's our progress relative to plan?</p>
            <p className="text-sm text-green-700">
              We're 57% complete with $1.7B executed YTD. Execution is slightly ahead of plan due to favorable market conditions 
              and opportunistic increases during market volatility in Q3.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
