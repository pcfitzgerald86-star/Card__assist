import { FC } from "react";
import { Card as CardType } from "@workspace/api-client-react";
import { Fuel, CreditCard, Wifi } from "lucide-react";
import { cn } from "@/lib/utils";

interface CardVisualProps {
  card: CardType;
  className?: string;
}

export const CardVisual: FC<CardVisualProps> = ({ card, className }) => {
  const isFuel = card.cardType === 'fuel';
  
  return (
    <div 
      className={cn(
        "relative rounded-xl p-6 text-white overflow-hidden shadow-lg transition-transform hover:scale-[1.02]",
        className
      )}
      style={{
        background: isFuel 
          ? `linear-gradient(135deg, ${card.color || '#333'} 0%, #111 100%)`
          : `linear-gradient(135deg, ${card.color || '#4338ca'} 0%, #312e81 100%)`
      }}
    >
      <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 rounded-full bg-white opacity-10" />
      <div className="absolute bottom-0 left-0 -ml-8 -mb-8 w-24 h-24 rounded-full bg-black opacity-10" />
      
      <div className="relative z-10 flex flex-col h-full justify-between gap-6">
        <div className="flex justify-between items-start">
          <div className="font-semibold tracking-wider text-lg">
            {card.label}
          </div>
          {isFuel ? <Fuel className="w-6 h-6 opacity-80" /> : <Wifi className="w-6 h-6 opacity-80 rotate-90" />}
        </div>
        
        <div className="flex flex-col gap-1">
          <div className="text-xs opacity-70 uppercase tracking-widest">
            {isFuel ? 'Fuel Card' : 'Card Number'}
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
            <div className="font-medium tracking-wide">{card.holderName || 'CARDHOLDER'}</div>
          </div>
          
          <div className="flex items-center gap-4">
            {card.expiryMonth && card.expiryYear && (
              <div className="text-right">
                <div className="text-[10px] opacity-70 uppercase tracking-wider">Expires</div>
                <div className="font-mono text-sm">{card.expiryMonth.toString().padStart(2, '0')}/{card.expiryYear.toString().slice(-2)}</div>
              </div>
            )}
            
            {!isFuel && (
              <div className="font-bold text-lg italic pr-2 uppercase">
                {card.network}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
