import { useParams, Link } from "wouter";
import { useGetAccount, useListTransactions } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { TransactionList } from "@/components/transaction-list";
import { ChevronLeft, Landmark, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getGetAccountQueryKey } from "@workspace/api-client-react";

export default function AccountDetailPage() {
  const { id } = useParams<{ id: string }>();
  const accountId = parseInt(id || "0", 10);
  
  const { data: account, isLoading: isAccountLoading } = useGetAccount(accountId, {
    query: { enabled: !!accountId, queryKey: getGetAccountQueryKey(accountId) }
  });
  
  const { data: transactions = [], isLoading: isTxLoading } = useListTransactions(
    { accountId }, 
    { query: { enabled: !!accountId } }
  );

  return (
    <Layout>
      <div className="p-6 md:p-10 max-w-4xl mx-auto space-y-8">
        <div className="flex items-center gap-4">
          <Link href="/accounts">
            <Button variant="outline" size="icon" className="h-8 w-8 rounded-full">
              <ChevronLeft className="w-4 h-4" />
            </Button>
          </Link>
          <h1 className="text-2xl font-bold tracking-tight">Account Details</h1>
        </div>

        {isAccountLoading ? (
          <div>Loading...</div>
        ) : account ? (
          <div className="space-y-10">
            <div className="p-8 rounded-xl border border-border bg-card shadow-sm">
              <div className="flex items-start justify-between mb-8">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                    {account.accountType === 'domestic' ? <Landmark className="w-6 h-6" /> : <Globe className="w-6 h-6" />}
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold">{account.label}</h2>
                    <p className="text-muted-foreground">{account.bankName}</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-3xl font-bold tracking-tight">
                    {new Intl.NumberFormat("en-AU", { style: "currency", currency: account.currency }).format(account.balance)}
                  </div>
                  <div className="text-sm text-muted-foreground uppercase tracking-wider mt-1">Available Balance</div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 bg-muted/30 rounded-lg">
                <div>
                  <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Account Holder</div>
                  <div className="font-medium">{account.accountHolderName || "N/A"}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Currency</div>
                  <div className="font-medium">{account.currency}</div>
                </div>
                
                {account.accountType === 'domestic' ? (
                  <>
                    <div>
                      <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">BSB</div>
                      <div className="font-mono">{account.bsb || "N/A"}</div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Account Number</div>
                      <div className="font-mono">{account.accountNumber || "N/A"}</div>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">IBAN</div>
                      <div className="font-mono break-all">{account.iban || "N/A"}</div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">SWIFT / BIC</div>
                      <div className="font-mono">{account.swiftBic || "N/A"}</div>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div>
              <h2 className="text-xl font-bold mb-4 border-b border-border pb-2">Recent Transactions</h2>
              <TransactionList transactions={transactions} isLoading={isTxLoading} />
            </div>
          </div>
        ) : (
          <div>Account not found.</div>
        )}
      </div>
    </Layout>
  );
}
