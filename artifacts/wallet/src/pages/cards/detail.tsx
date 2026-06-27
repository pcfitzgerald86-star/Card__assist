import { useParams, Link } from "wouter";
import { useGetCard, useListTransactions } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { CardVisual } from "@/components/card-visual";
import { TransactionList } from "@/components/transaction-list";
import { ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getGetCardQueryKey } from "@workspace/api-client-react";

export default function CardDetailPage() {
  const { id } = useParams<{ id: string }>();
  const cardId = parseInt(id || "0", 10);
  
  const { data: card, isLoading: isCardLoading } = useGetCard(cardId, {
    query: { enabled: !!cardId, queryKey: getGetCardQueryKey(cardId) }
  });
  
  const { data: transactions = [], isLoading: isTxLoading } = useListTransactions(
    { cardId }, 
    { query: { enabled: !!cardId } }
  );

  return (
    <Layout>
      <div className="p-6 md:p-10 max-w-4xl mx-auto space-y-8">
        <div className="flex items-center gap-4">
          <Link href="/cards">
            <Button variant="outline" size="icon" className="h-8 w-8 rounded-full">
              <ChevronLeft className="w-4 h-4" />
            </Button>
          </Link>
          <h1 className="text-2xl font-bold tracking-tight">Card Details</h1>
        </div>

        {isCardLoading ? (
          <div>Loading...</div>
        ) : card ? (
          <div className="space-y-10">
            <div className="max-w-md mx-auto">
              <CardVisual card={card} />
            </div>

            <div>
              <h2 className="text-xl font-bold mb-4 border-b border-border pb-2">Recent Transactions</h2>
              <TransactionList transactions={transactions} isLoading={isTxLoading} />
            </div>
          </div>
        ) : (
          <div>Card not found.</div>
        )}
      </div>
    </Layout>
  );
}
