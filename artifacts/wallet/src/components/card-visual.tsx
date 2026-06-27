import { FC } from "react";
import { Card as CardType } from "@workspace/api-client-react";
import { Fuel, CreditCard, Wifi } from "lucide-react";
import { cn } from "@/lib/utils";

interface CardVisualProps {
  card: CardType;
  className?: string;
}

const isAmpol = (card: CardType) =>
  card.color === "#ampol" || card.label.toLowerCase().includes("ampol");

export const CardVisual: FC<CardVisualProps> = ({ card, className }) => {
  const isFuel = card.cardType === "fuel";
  const ampol = isAmpol(card);

  if (ampol) {
    return (
      <div
        className={cn(
          "relative rounded-xl overflow-hidden shadow-lg transition-transform hover:scale-[1.02]",
          className
        )}
        style={{ background: "#e8e8e8", minHeight: 200 }}
      >
        <svg
          className="absolute inset-0 w-full h-full"
          viewBox="0 0 480 300"
          preserveAspectRatio="xMidYMid slice"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect width="480" height="300" fill="#e8e8e8" />
          <polygon points="230,0 310,0 480,300 400,300" fill="#d10a10" />
          <polygon points="280,0 340,0 480,300 420,300" fill="#1c3b8e" />
        </svg>

        <div className="relative z-10 flex flex-col h-full justify-between gap-4 p-6" style={{ minHeight: 200 }}>
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-2">
              <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="4" y="4" width="7" height="20" rx="1.5" transform="rotate(-15 4 4)" fill="#d10a10" />
                <rect x="14" y="4" width="7" height="20" rx="1.5" transform="rotate(-15 14 4)" fill="#1c3b8e" />
              </svg>
              <span className="font-bold text-lg tracking-tight text-gray-900">AmpolCard</span>
            </div>
            <Fuel className="w-6 h-6 text-gray-700 opacity-80" />
          </div>

          <div className="flex flex-col gap-1 mt-4">
            <div className="text-[10px] text-gray-500 uppercase tracking-widest">Card Number</div>
            <div className="font-mono text-xl tracking-widest text-gray-900 flex gap-2">
              <span>••••</span>
              <span>••••</span>
              <span>••••</span>
              <span>{card.last4}</span>
            </div>
          </div>

          <div className="flex justify-between items-end mt-2">
            <div>
              <div className="text-[10px] text-gray-500 uppercase tracking-wider">Cardholder</div>
              <div className="font-semibold tracking-widest text-gray-900 text-sm uppercase">
                {card.holderName || "CARDHOLDER"}
              </div>
              {card.notes && (
                <div className="text-[10px] text-gray-600 tracking-wider mt-0.5 uppercase">
                  {card.notes.split(" - ")[0]}
                </div>
              )}
            </div>
            {card.expiryMonth && card.expiryYear && (
              <div className="text-right">
                <div className="text-[10px] text-gray-500 uppercase tracking-wider">Expires</div>
                <div className="font-mono text-sm text-gray-900">
                  {card.expiryMonth.toString().padStart(2, "0")}/{card.expiryYear.toString().slice(-2)}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative rounded-xl p-6 text-white overflow-hidden shadow-lg transition-transform hover:scale-[1.02]",
        className
      )}
      style={{
        background: isFuel
          ? `linear-gradient(135deg, ${card.color || "#333"} 0%, #111 100%)`
          : `linear-gradient(135deg, ${card.color || "#4338ca"} 0%, #312e81 100%)`,
      }}
    >
      <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 rounded-full bg-white opacity-10" />
      <div className="absolute bottom-0 left-0 -ml-8 -mb-8 w-24 h-24 rounded-full bg-black opacity-10" />

      <div className="relative z-10 flex flex-col h-full justify-between gap-6">
        <div className="flex justify-between items-start">
          <div className="font-semibold tracking-wider text-lg">{card.label}</div>
          {isFuel ? (
            <Fuel className="w-6 h-6 opacity-80" />
          ) : (
            <Wifi className="w-6 h-6 opacity-80 rotate-90" />
          )}
        </div>

        <div className="flex flex-col gap-1">
          <div className="text-xs opacity-70 uppercase tracking-widest">
            {isFuel ? "Fuel Card" : "Card Number"}
          </div>
          <div className="font-mono text-xl tracking-widest flex gap-2">
            <span>••••</span>
            <span>••••</span>
            <span>••••</span>
            <span>{card.last4}</span>
          </div>
        </div>

        <div className="flex justify-between items-end">
          <div>
            <div className="text-xs opacity-70 uppercase tracking-wider">Cardholder</div>
            <div className="font-medium tracking-wide">{card.holderName || "CARDHOLDER"}</div>
          </div>

          <div className="flex items-center gap-4">
            {card.expiryMonth && card.expiryYear && (
              <div className="text-right">
                <div className="text-[10px] opacity-70 uppercase tracking-wider">Expires</div>
                <div className="font-mono text-sm">
                  {card.expiryMonth.toString().padStart(2, "0")}/{card.expiryYear.toString().slice(-2)}
                </div>
              </div>
            )}
            {!isFuel && (
              <div className="font-bold text-lg italic pr-2 uppercase">{card.network}</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
