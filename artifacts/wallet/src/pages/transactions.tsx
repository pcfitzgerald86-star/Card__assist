import { useListTransactions } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { TransactionList } from "@/components/transaction-list";

export default function TransactionsPage() {
  const { data: transactions, isLoading } = useListTransactions();

  return (
    <Layout>
      <div className="p-6 md:p-10 max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Transactions</h1>
          <p className="text-muted-foreground mt-2">All your recent activity across cards and accounts.</p>
        </div>

        <TransactionList transactions={transactions || []} isLoading={isLoading} />
      </div>
    </Layout>
  );
}
