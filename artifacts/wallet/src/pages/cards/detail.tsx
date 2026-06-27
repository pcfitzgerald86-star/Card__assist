import { useState } from "react";
import { useParams, Link } from "wouter";
import { useGetCard, useListTransactions, getGetCardQueryKey } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { CardVisual } from "@/components/card-visual";
import { TransactionList } from "@/components/transaction-list";
import { FuelFillupDialog } from "@/components/fuel-fillup-dialog";
import { FuelStats } from "@/components/fuel-stats";
import { ChevronLeft, Fuel } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function CardDetailPage() {
  const { id } = useParams<{ id: string }>();
  const cardId = parseInt(id || "0", 10);
  const [fillupOpen, setFillupOpen] = useState(false);

  const { data: card, isLoading: isCardLoading } = useGetCard(cardId, {
    query: { enabled: !!cardId, queryKey: getGetCardQueryKey(cardId) }
  });

  const { data: transactions = [], isLoading: isTxLoading } = useListTransactions(
    { cardId },
    { query: { enabled: !!cardId } }
  );

  const isFuel = card?.cardType === "fuel";

  return (
    <Layout>
      <div className="p-6 md:p-10 max-w-4xl mx-auto space-y-8">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link href="/cards">
              <Button variant="outline" size="icon" className="h-8 w-8 rounded-full">
                <ChevronLeft className="w-4 h-4" />
              </Button>
            </Link>
            <h1 className="text-2xl font-bold tracking-tight">Card Details</h1>
          </div>

          {isFuel && card && (
            <Button
              onClick={() => setFillupOpen(true)}
              className="bg-red-600 hover:bg-red-700 text-white gap-2"
            >
              <Fuel className="w-4 h-4" />
              Log Fill-up
            </Button>
          )}
        </div>

        {isCardLoading ? (
          <div className="p-8 text-center text-muted-foreground">Loading...</div>
        ) : card ? (
          <div className="space-y-10">
            <div className="max-w-md mx-auto">
              <CardVisual card={card} />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
              <div className="rounded-xl border border-border bg-card p-4">
                <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Type</div>
                <div className="font-semibold capitalize">{card.cardType}</div>
              </div>
              <div className="rounded-xl border border-border bg-card p-4">
                <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Network</div>
                <div className="font-semibold uppercase">{card.network}</div>
              </div>
              <div className="rounded-xl border border-border bg-card p-4">
                <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Currency</div>
                <div className="font-semibold">{card.currency}</div>
              </div>
              <div className="rounded-xl border border-border bg-card p-4">
                <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Balance</div>
                <div className="font-semibold font-mono">
                  {new Intl.NumberFormat("en-AU", { style: "currency", currency: card.currency }).format(card.balance)}
                </div>
              </div>
              {card.creditLimit != null && (
                <div className="rounded-xl border border-border bg-card p-4">
                  <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
                    {isFuel ? "Fuel Limit" : "Credit Limit"}
                  </div>
                  <div className="font-semibold font-mono">
                    {new Intl.NumberFormat("en-AU", { style: "currency", currency: card.currency }).format(card.creditLimit)}
                  </div>
                </div>
              )}
              {card.notes && (
                <div className="rounded-xl border border-border bg-card p-4 col-span-2 sm:col-span-1">
                  <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Notes</div>
                  <div className="font-medium text-sm">{card.notes}</div>
                </div>
              )}
            </div>

            {isFuel && (
              <div>
                <h2 className="text-xl font-bold mb-4 border-b border-border pb-2">Fuel Summary</h2>
                <FuelStats transactions={transactions} currency={card.currency} />
              </div>
            )}

            <div>
              <div className="flex items-center justify-between mb-4 border-b border-border pb-2">
                <h2 className="text-xl font-bold">Transactions</h2>
                <span className="text-sm text-muted-foreground">{transactions.length} total</span>
              </div>
              <TransactionList transactions={transactions} isLoading={isTxLoading} />
            </div>
          </div>
        ) : (
          <div className="p-8 text-center text-muted-foreground">Card not found.</div>
        )}
      </div>

      {card && isFuel && (
        <FuelFillupDialog
          open={fillupOpen}
          onOpenChange={setFillupOpen}
          cardId={cardId}
          cardCurrency={card.currency}
        />
      )}
    </Layout>
  );
}
