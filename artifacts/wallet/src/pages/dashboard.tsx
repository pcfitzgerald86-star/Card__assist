import { FC } from "react";
import { useGetDashboardSummary, useGetRecentTransactions, useGetSpendingByCategory } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ArrowUpRight, ArrowDownRight, CreditCard, Landmark, Activity, PieChart as PieChartIcon } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";

const formatCurrency = (amount: number, currency: string = "AUD") => {
  return new Intl.NumberFormat("en-AU", { style: "currency", currency }).format(amount);
};

export default function Dashboard() {
  const { data: summary, isLoading: isSummaryLoading } = useGetDashboardSummary();
  const { data: recentTx, isLoading: isRecentLoading } = useGetRecentTransactions();
  const { data: spending, isLoading: isSpendingLoading } = useGetSpendingByCategory();

  const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

  return (
    <Layout>
      <div className="p-6 md:p-10 max-w-6xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Overview</h1>
          <p className="text-muted-foreground mt-2">Your unified financial dashboard.</p>
        </div>

        {/* Top Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-card border-border shadow-sm">
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-2">
                <Landmark className="w-4 h-4" />
                Total Net Worth
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold font-mono tracking-tighter">
                {isSummaryLoading ? "---" : formatCurrency(summary?.totalBalanceAUD || 0)}
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-2">
                <ArrowDownRight className="w-4 h-4 text-green-500" />
                Inflow (This Month)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tracking-tight text-green-500">
                {isSummaryLoading ? "---" : formatCurrency(summary?.totalReceivedThisMonth || 0)}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-2">
                <ArrowUpRight className="w-4 h-4 text-destructive" />
                Outflow (This Month)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tracking-tight text-destructive">
                {isSummaryLoading ? "---" : formatCurrency(summary?.totalSpentThisMonth || 0)}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Chart */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChartIcon className="w-5 h-5" />
                Spending by Category
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full flex items-center justify-center">
                {isSpendingLoading ? (
                  <div className="text-muted-foreground">Loading chart...</div>
                ) : spending && spending.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={spending}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={2}
                        dataKey="total"
                        nameKey="category"
                      >
                        {spending.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        formatter={(value: number) => formatCurrency(value)}
                        contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))' }}
                      />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-muted-foreground text-sm">No spending data available.</div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Asset Summary */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm uppercase tracking-wider text-muted-foreground">Assets Breakdown</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-muted rounded-md"><CreditCard className="w-4 h-4 text-foreground" /></div>
                    <span className="font-medium">Cards</span>
                  </div>
                  <span className="font-mono">{summary?.totalCards || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-muted rounded-md"><Landmark className="w-4 h-4 text-foreground" /></div>
                    <span className="font-medium">Bank Accounts</span>
                  </div>
                  <span className="font-mono">{summary?.totalAccounts || 0}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm uppercase tracking-wider text-muted-foreground">Currency Exposure</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {summary?.currencyBreakdown?.map((item) => (
                  <div key={item.currency} className="flex items-center justify-between">
                    <span className="font-medium">{item.currency}</span>
                    <div className="text-right">
                      <div className="font-mono font-medium">{formatCurrency(item.balance, item.currency)}</div>
                      <div className="text-xs text-muted-foreground">{formatCurrency(item.balanceAUD, "AUD")}</div>
                    </div>
                  </div>
                )) || <div className="text-sm text-muted-foreground">No exposure</div>}
              </CardContent>
            </Card>
          </div>
        </div>

      </div>
    </Layout>
  );
}
