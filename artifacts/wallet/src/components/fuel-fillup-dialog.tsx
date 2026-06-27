import { FC, useState } from "react";
import { Fuel, MapPin, Droplets, DollarSign, Zap } from "lucide-react";
import { useCreateTransaction, getListTransactionsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface FuelFillupDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  cardId: number;
  cardCurrency: string;
}

const FUEL_TYPES = [
  { label: "Unleaded 91", value: "unleaded91" },
  { label: "Unleaded 95", value: "unleaded95" },
  { label: "Premium 98", value: "premium98" },
  { label: "E10", value: "e10" },
  { label: "Diesel", value: "diesel" },
  { label: "LPG", value: "lpg" },
];

export const FuelFillupDialog: FC<FuelFillupDialogProps> = ({
  open,
  onOpenChange,
  cardId,
  cardCurrency,
}) => {
  const queryClient = useQueryClient();
  const createTransaction = useCreateTransaction();

  const [litres, setLitres] = useState("");
  const [pricePerLitre, setPricePerLitre] = useState("");
  const [station, setStation] = useState("");
  const [fuelType, setFuelType] = useState("unleaded91");
  const [odometer, setOdometer] = useState("");

  const parsedLitres = parseFloat(litres) || 0;
  const parsedPrice = parseFloat(pricePerLitre) || 0;
  const total = parsedLitres * parsedPrice;
  const isValid = parsedLitres > 0 && parsedPrice > 0 && station.trim().length > 0;

  const handleSubmit = () => {
    if (!isValid) return;
    const fuelLabel = FUEL_TYPES.find((f) => f.value === fuelType)?.label ?? fuelType;
    const description = `Fuel fill-up — ${fuelLabel}${odometer ? ` @ ${odometer}km` : ""}`;
    const todayStr = new Date().toISOString().slice(0, 10);

    createTransaction.mutate(
      {
        data: {
          cardId,
          accountId: null,
          amount: Math.round(total * 100) / 100,
          currency: cardCurrency,
          type: "debit",
          category: "fuel",
          description,
          merchant: station.trim(),
          date: todayStr,
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListTransactionsQueryKey({ cardId }) });
          queryClient.invalidateQueries({ queryKey: getListTransactionsQueryKey() });
          setLitres("");
          setPricePerLitre("");
          setStation("");
          setOdometer("");
          setFuelType("unleaded91");
          onOpenChange(false);
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Fuel className="w-5 h-5 text-red-500" />
            Log Fill-up
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-5 py-2">
          <div className="space-y-1.5">
            <Label className="text-xs uppercase tracking-wider text-muted-foreground">Fuel Type</Label>
            <div className="grid grid-cols-3 gap-2">
              {FUEL_TYPES.map((ft) => (
                <button
                  key={ft.value}
                  onClick={() => setFuelType(ft.value)}
                  className={cn(
                    "rounded-lg border px-3 py-2 text-sm font-medium transition-colors text-left",
                    fuelType === ft.value
                      ? "border-red-500 bg-red-500/10 text-red-600"
                      : "border-border bg-muted/30 text-muted-foreground hover:border-muted-foreground"
                  )}
                >
                  {ft.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="litres" className="text-xs uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Droplets className="w-3.5 h-3.5" /> Litres
              </Label>
              <Input
                id="litres"
                type="number"
                min="0"
                step="0.01"
                placeholder="e.g. 55.4"
                value={litres}
                onChange={(e) => setLitres(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ppl" className="text-xs uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5" /> Price / Litre
              </Label>
              <Input
                id="ppl"
                type="number"
                min="0"
                step="0.001"
                placeholder="e.g. 1.879"
                value={pricePerLitre}
                onChange={(e) => setPricePerLitre(e.target.value)}
              />
            </div>
          </div>

          {total > 0 && (
            <div className="rounded-xl bg-red-500/10 border border-red-500/20 px-4 py-3 flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Total charge</span>
              <span className="text-xl font-bold font-mono text-red-600">
                {new Intl.NumberFormat("en-AU", { style: "currency", currency: cardCurrency }).format(total)}
              </span>
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="station" className="text-xs uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" /> Station / Location
            </Label>
            <Input
              id="station"
              placeholder="e.g. Ampol Coles Express Parramatta"
              value={station}
              onChange={(e) => setStation(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="odometer" className="text-xs uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5" /> Odometer (km) <span className="normal-case text-xs font-normal ml-1">(optional)</span>
            </Label>
            <Input
              id="odometer"
              type="number"
              min="0"
              placeholder="e.g. 124500"
              value={odometer}
              onChange={(e) => setOdometer(e.target.value)}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!isValid || createTransaction.isPending}
            className="bg-red-600 hover:bg-red-700 text-white"
          >
            <Fuel className="w-4 h-4 mr-2" />
            {createTransaction.isPending ? "Logging..." : "Log Fill-up"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
