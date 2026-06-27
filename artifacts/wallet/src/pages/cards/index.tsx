import { useListCards } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { CardVisual } from "@/components/card-visual";
import { Link } from "wouter";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function CardsPage() {
  const { data: cards, isLoading } = useListCards();

  return (
    <Layout>
      <div className="p-6 md:p-10 max-w-6xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Cards</h1>
            <p className="text-muted-foreground mt-2">Manage your credit, debit, and fuel cards.</p>
          </div>
          <Button className="gap-2">
            <Plus className="w-4 h-4" />
            Add Card
          </Button>
        </div>

        {isLoading ? (
          <div className="text-muted-foreground">Loading cards...</div>
        ) : cards && cards.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cards.map(card => (
              <Link key={card.id} href={`/cards/${card.id}`}>
                <div className="cursor-pointer block">
                  <CardVisual card={card} />
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="p-12 border border-dashed rounded-xl flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
              <Plus className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="font-medium text-lg">No cards yet</h3>
            <p className="text-muted-foreground max-w-sm mt-1 mb-6">Add your first card to start tracking transactions and balances.</p>
            <Button variant="outline">Add a Card</Button>
          </div>
        )}
      </div>
    </Layout>
  );
}
