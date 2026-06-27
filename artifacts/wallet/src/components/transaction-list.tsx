import { FC } from "react";
import { format } from "date-fns";
import { Transaction } from "@workspace/api-client-react";
import { 
  Fuel, ShoppingCart, Utensils, Train, MonitorPlay, Zap, 
  HeartPulse, Plane, ArrowLeftRight, HelpCircle
} from "lucide-react";
import { cn } from "@/lib/utils";

interface TransactionListProps {
  transactions: Transaction[];
  isLoading?: boolean;
}

const getCategoryIcon = (category: string) => {
  switch (category) {
    case 'fuel': return <Fuel className="w-4 h-4" />;
    case 'groceries': return <ShoppingCart className="w-4 h-4" />;
    case 'dining': return <Utensils className="w-4 h-4" />;
    case 'transport': return <Train className="w-4 h-4" />;
    case 'shopping': return <ShoppingCart className="w-4 h-4" />;
    case 'utilities': return <Zap className="w-4 h-4" />;
    case 'entertainment': return <MonitorPlay className="w-4 h-4" />;
    case 'healthcare': return <HeartPulse className="w-4 h-4" />;
    case 'travel': return <Plane className="w-4 h-4" />;
    case 'transfer': return <ArrowLeftRight className="w-4 h-4" />;
    default: return <HelpCircle className="w-4 h-4" />;
  }
};

export const TransactionList: FC<TransactionListProps> = ({ transactions, isLoading }) => {
  if (isLoading) {
    return <div className="p-8 text-center text-muted-foreground">Loading transactions...</div>;
  }

  if (!transactions.length) {
    return <div className="p-8 text-center text-muted-foreground bg-muted/20 rounded-lg border border-dashed">No transactions found.</div>;
  }

  return (
    <div className="space-y-4">
      {transactions.map((tx) => {
        const isCredit = tx.type === 'credit' || tx.type === 'refund';
        return (
          <div key={tx.id} className="flex items-center justify-between p-4 rounded-xl border border-border bg-card shadow-sm hover:border-primary/50 transition-colors">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-foreground">
                {getCategoryIcon(tx.category)}
              </div>
              <div>
                <div className="font-semibold text-sm">{tx.description}</div>
                <div className="text-xs text-muted-foreground flex items-center gap-2">
                  {format(new Date(tx.date), "MMM d, yyyy")}
                  {tx.merchant && (
                    <>
                      <span className="w-1 h-1 rounded-full bg-muted-foreground/50" />
                      <span>{tx.merchant}</span>
                    </>
                  )}
                </div>
              </div>
            </div>
            <div className={cn("font-mono font-medium", isCredit ? "text-green-500" : "text-foreground")}>
              {isCredit ? "+" : "-"}{new Intl.NumberFormat("en-AU", { style: "currency", currency: tx.currency }).format(tx.amount)}
            </div>
          </div>
        );
      })}
    </div>
  );
};
