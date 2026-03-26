import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tag, ShoppingCart, Percent } from 'lucide-react';

export function DiscountCalculator() {
  const [originalPrice, setOriginalPrice] = useState('');
  const [discountPercent, setDiscountPercent] = useState('');
  const [finalPrice, setFinalPrice] = useState<number | null>(null);
  const [discountAmount, setDiscountAmount] = useState<number | null>(null);

  const calculateDiscount = () => {
    if (!originalPrice || !discountPercent) return;
    const p = parseFloat(originalPrice);
    const d = parseFloat(discountPercent);

    const amount = (p * d) / 100;
    const final = p - amount;

    setDiscountAmount(Math.round(amount * 100) / 100);
    setFinalPrice(Math.round(final * 100) / 100);
  };

  return (
    <div className="space-y-4">
      <div className="bg-primary/5 p-3 rounded-lg border border-primary/10">
        <Label className="text-[10px] font-black uppercase tracking-widest text-primary/70">Formula</Label>
        <p className="text-xs italic text-muted-foreground">Final Price = Price - (Price * Discount / 100)</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="price" className="flex items-center gap-2"><Tag className="h-3 w-3" /> Original Price (₹)</Label>
          <Input id="price" type="number" placeholder="e.g., 2999" value={originalPrice} onChange={(e) => setOriginalPrice(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="discount" className="flex items-center gap-2"><Percent className="h-3 w-3" /> Discount (%)</Label>
          <Input id="discount" type="number" placeholder="e.g., 25" value={discountPercent} onChange={(e) => setDiscountPercent(e.target.value)} />
        </div>
      </div>

      <Button onClick={calculateDiscount} className="w-full h-10 font-bold">
        <ShoppingCart className="h-4 w-4 mr-2" />
        CALCULATE DISCOUNT
      </Button>

      {finalPrice !== null && (
        <div className="space-y-2">
          <div className="bg-success/10 p-4 rounded-xl text-center shadow-inner">
            <p className="text-[10px] font-bold uppercase tracking-widest text-success/70">Final Price to Pay</p>
            <p className="text-3xl font-black text-success">₹{finalPrice.toLocaleString()}</p>
          </div>
          <div className="bg-muted p-2 rounded-lg text-center">
            <p className="text-sm font-black text-destructive">₹{discountAmount?.toLocaleString()} Off</p>
            <p className="text-[10px] font-bold uppercase opacity-60">You Saved</p>
          </div>
        </div>
      )}
    </div>
  );
}
