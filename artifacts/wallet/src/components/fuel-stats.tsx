import { FC, useMemo } from "react";
import { Transaction } from "@workspace/api-client-react";
import { TrendingUp, TrendingDown, Fuel, Calendar, Minus } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

interface FuelStatsProps {
  transactions: Transaction[];
  currency: string;
}

function getMonthKey(dateStr: string) {
  const d = new Date(dateStr);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function getMonthLabel(key: string) {
  const [year, month] = key.split("-");
  return new Date(parseInt(year), parseInt(month) - 1, 1).toLocaleString("en-AU", {
    month: "short",
  });
}

const fmt = (amount: number, currency: string) =>
  new Intl.NumberFormat("en-AU", { style: "currency", currency, maximumFractionDigits: 2 }).format(amount);

export const FuelStats: FC<FuelStatsProps> = ({ transactions, currency }) => {
  const fuelTxs = useMemo(
    () => transactions.filter((tx) => tx.category === "fuel" && tx.type === "debit"),
    [transactions]
  );

  const now = new Date();
  const thisMonthKey = getMonthKey(now.toISOString());
  const lastMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonthKey = getMonthKey(lastMonthDate.toISOString());

  const thisMonth = useMemo(
    () => fuelTxs.filter((tx) => getMonthKey(tx.date) === thisMonthKey),
    [fuelTxs, thisMonthKey]
  );
  const lastMonth = useMemo(
    () => fuelTxs.filter((tx) => getMonthKey(tx.date) === lastMonthKey),
    [fuelTxs, lastMonthKey]
  );

  const thisMonthTotal = thisMonth.reduce((s, tx) => s + tx.amount, 0);
  const lastMonthTotal = lastMonth.reduce((s, tx) => s + tx.amount, 0);
  const thisMonthCount = thisMonth.length;
  const thisMonthAvg = thisMonthCount > 0 ? thisMonthTotal / thisMonthCount : 0;

  const delta =
    lastMonthTotal > 0
      ? ((thisMonthTotal - lastMonthTotal) / lastMonthTotal) * 100
      : null;
  const deltaUp = delta !== null && delta > 0;
  const deltaDown = delta !== null && delta < 0;

  // Last 6 months bar chart data
  const chartData = useMemo(() => {
    const months: { key: string; label: string; total: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = getMonthKey(d.toISOString());
      const total = fuelTxs
        .filter((tx) => getMonthKey(tx.date) === key)
        .reduce((s, tx) => s + tx.amount, 0);
      months.push({ key, label: getMonthLabel(key), total });
    }
    return months;
  }, [fuelTxs]);

  if (fuelTxs.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-muted/10 p-6 text-center text-sm text-muted-foreground">
        No fill-ups recorded yet. Hit <strong>Log Fill-up</strong> after your next visit to start tracking.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-4">
        {/* This month spend */}
        <div className="rounded-xl border border-border bg-card p-4 col-span-1">
          <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1">
            <Calendar className="w-3 h-3" /> This Month
          </div>
          <div className="text-2xl font-bold font-mono text-red-500">
            {fmt(thisMonthTotal, currency)}
          </div>
          {delta !== null && (
            <div
              className={cn(
                "flex items-center gap-1 text-xs mt-1 font-medium",
                deltaUp ? "text-red-500" : deltaDown ? "text-green-500" : "text-muted-foreground"
              )}
            >
              {deltaUp ? (
                <TrendingUp className="w-3 h-3" />
              ) : deltaDown ? (
                <TrendingDown className="w-3 h-3" />
              ) : (
                <Minus className="w-3 h-3" />
              )}
              {Math.abs(delta).toFixed(1)}% vs last month
            </div>
          )}
        </div>

        {/* Fill-ups */}
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1">
            <Fuel className="w-3 h-3" /> Fill-ups
          </div>
          <div className="text-2xl font-bold">{thisMonthCount}</div>
          <div className="text-xs text-muted-foreground mt-1">this month</div>
        </div>

        {/* Average */}
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Avg / Fill-up</div>
          <div className="text-2xl font-bold font-mono">
            {thisMonthCount > 0 ? fmt(thisMonthAvg, currency) : "—"}
          </div>
          <div className="text-xs text-muted-foreground mt-1">this month</div>
        </div>
      </div>

      {/* 6-month bar chart */}
      <div className="rounded-xl border border-border bg-card p-4">
        <div className="text-xs text-muted-foreground uppercase tracking-wider mb-4">Monthly Spend — Last 6 Months</div>
        <ResponsiveContainer width="100%" height={120}>
          <BarChart data={chartData} barSize={28} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `$${v}`}
            />
            <Tooltip
              formatter={(v: number) => [fmt(v, currency), "Spend"]}
              contentStyle={{
                background: "var(--card)",
                border: "1px solid var(--border)",
                borderRadius: 8,
                fontSize: 12,
              }}
              cursor={{ fill: "var(--muted)", opacity: 0.3 }}
            />
            <Bar dataKey="total" radius={[4, 4, 0, 0]}>
              {chartData.map((entry, i) => (
                <Cell
                  key={entry.key}
                  fill={entry.key === thisMonthKey ? "#dc2626" : "#dc262655"}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
