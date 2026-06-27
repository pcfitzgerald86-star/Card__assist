import { useState } from "react";
import { useListCurrencies } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowRightLeft } from "lucide-react";

export default function CurrenciesPage() {
  const { data: currencies, isLoading } = useListCurrencies();
  const [amount, setAmount] = useState<string>("100");
  const [selectedCurrency, setSelectedCurrency] = useState<string>("USD");

  const selectedRate = currencies?.find(c => c.code === selectedCurrency)?.rateToAUD || 1;
  const numAmount = parseFloat(amount) || 0;
  const convertedAmount = numAmount * selectedRate;

  return (
    <Layout>
      <div className="p-6 md:p-10 max-w-6xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Currencies</h1>
          <p className="text-muted-foreground mt-2">Live exchange rates and conversion tool.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Exchange Rates vs AUD</CardTitle>
                <CardDescription>Live mid-market rates</CardDescription>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="text-muted-foreground">Loading rates...</div>
                ) : (
                  <div className="divide-y divide-border">
                    {currencies?.map((currency) => (
                      <div key={currency.code} className="flex items-center justify-between py-4 first:pt-0 last:pb-0">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-lg">
                            {currency.flag || "🏳️"}
                          </div>
                          <div>
                            <div className="font-semibold">{currency.code}</div>
                            <div className="text-sm text-muted-foreground">{currency.name}</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-mono font-medium">{currency.rateToAUD.toFixed(4)}</div>
                          <div className="text-xs text-muted-foreground">AUD</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div>
            <Card className="sticky top-6">
              <CardHeader>
                <CardTitle>Quick Converter</CardTitle>
                <CardDescription>Calculate foreign exchange</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label>Amount</Label>
                  <Input 
                    type="number" 
                    value={amount} 
                    onChange={(e) => setAmount(e.target.value)} 
                    className="font-mono text-lg h-12"
                  />
                </div>

                <div className="space-y-2">
                  <Label>From Currency</Label>
                  <select 
                    className="flex h-12 w-full items-center justify-between rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    value={selectedCurrency}
                    onChange={(e) => setSelectedCurrency(e.target.value)}
                  >
                    {currencies?.map(c => (
                      <option key={c.code} value={c.code} className="bg-card">
                        {c.code} - {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex justify-center">
                  <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                    <ArrowRightLeft className="w-4 h-4 rotate-90 text-muted-foreground" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>To (AUD)</Label>
                  <div className="h-12 w-full rounded-md border border-input bg-muted/50 px-3 py-2 flex items-center font-mono text-lg font-bold">
                    {new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD" }).format(convertedAmount)}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
