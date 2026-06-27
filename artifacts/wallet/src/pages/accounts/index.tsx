import { useListAccounts } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { Link } from "wouter";
import { Plus, Landmark, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AccountsPage() {
  const { data: accounts, isLoading } = useListAccounts();

  return (
    <Layout>
      <div className="p-6 md:p-10 max-w-6xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Accounts</h1>
            <p className="text-muted-foreground mt-2">Manage your domestic and international bank accounts.</p>
          </div>
          <Button className="gap-2">
            <Plus className="w-4 h-4" />
            Add Account
          </Button>
        </div>

        {isLoading ? (
          <div className="text-muted-foreground">Loading accounts...</div>
        ) : accounts && accounts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {accounts.map(account => {
              const isDomestic = account.accountType === 'domestic';
              return (
                <Link key={account.id} href={`/accounts/${account.id}`}>
                  <div className="cursor-pointer block p-6 rounded-xl border border-border bg-card hover:border-primary/50 transition-colors shadow-sm">
                    <div className="flex items-start justify-between mb-4">
                      <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                        {isDomestic ? <Landmark className="w-5 h-5" /> : <Globe className="w-5 h-5" />}
                      </div>
                      <div className="text-right">
                        <div className="font-mono text-xl font-bold">
                          {new Intl.NumberFormat("en-AU", { style: "currency", currency: account.currency }).format(account.balance)}
                        </div>
                        <div className="text-xs text-muted-foreground uppercase tracking-wider">{account.currency}</div>
                      </div>
                    </div>
                    
                    <div className="space-y-1">
                      <h3 className="font-semibold text-lg">{account.label}</h3>
                      <p className="text-sm text-muted-foreground">{account.bankName || "Unknown Bank"}</p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-border/50">
                      {isDomestic ? (
                        <div className="flex justify-between items-center text-sm font-mono">
                          <span className="text-muted-foreground">BSB/ACC</span>
                          <span>{account.bsb} / {account.accountNumber}</span>
                        </div>
                      ) : (
                        <div className="flex justify-between items-center text-sm font-mono">
                          <span className="text-muted-foreground">IBAN</span>
                          <span className="truncate ml-2">{account.iban}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="p-12 border border-dashed rounded-xl flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
              <Landmark className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="font-medium text-lg">No accounts yet</h3>
            <p className="text-muted-foreground max-w-sm mt-1 mb-6">Add your first bank account to track balances and transactions.</p>
            <Button variant="outline">Add an Account</Button>
          </div>
        )}
      </div>
    </Layout>
  );
}
