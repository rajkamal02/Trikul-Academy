import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Calculator, CreditCard, Percent, Clock } from 'lucide-react';

export function EMICalculator() {
  const [amount, setAmount] = useState('');
  const [rate, setRate] = useState('');
  const [tenure, setTenure] = useState('');
  const [emi, setEmi] = useState<number | null>(null);
  const [totalInterest, setTotalInterest] = useState<number | null>(null);
  const [totalPayment, setTotalPayment] = useState<number | null>(null);

  const calculateEMI = () => {
    if (!amount || !rate || !tenure) return;
    const p = parseFloat(amount);
    const r = parseFloat(rate) / (12 * 100);
    const n = parseFloat(tenure);

    const emiVal = (p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    const totalP = emiVal * n;
    const totalI = totalP - p;

    setEmi(Math.round(emiVal));
    setTotalInterest(Math.round(totalI));
    setTotalPayment(Math.round(totalP));
  };

  return (
    <div className="space-y-4">
      <div className="bg-primary/5 p-3 rounded-lg border border-primary/10">
        <Label className="text-[10px] font-black uppercase tracking-widest text-primary/70">Formula</Label>
        <p className="text-[10px] italic text-muted-foreground whitespace-pre-wrap">EMI = [P * r * (1+r)^n] / [(1+r)^n - 1]</p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="amount" className="flex items-center gap-2"><CreditCard className="h-3 w-3" /> Principal Amount (₹)</Label>
        <Input id="amount" type="number" placeholder="e.g., 500000" value={amount} onChange={(e) => setAmount(e.target.value)} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="rate" className="flex items-center gap-2"><Percent className="h-3 w-3" /> Interest Rate (% p.a.)</Label>
          <Input id="rate" type="number" placeholder="e.g., 8.5" value={rate} onChange={(e) => setRate(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="tenure" className="flex items-center gap-2"><Clock className="h-3 w-3" /> Tenure (Months)</Label>
          <Input id="tenure" type="number" placeholder="e.g., 60" value={tenure} onChange={(e) => setTenure(e.target.value)} />
        </div>
      </div>

      <Button onClick={calculateEMI} className="w-full h-10 font-bold">
        <Calculator className="h-4 w-4 mr-2" />
        CALCULATE EMI
      </Button>

      {emi !== null && (
        <div className="space-y-2">
          <div className="bg-primary/10 p-4 rounded-xl text-center shadow-inner">
            <p className="text-[10px] font-bold uppercase tracking-widest text-primary/70">Monthly EMI</p>
            <p className="text-3xl font-black text-primary">₹{emi.toLocaleString()}</p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-muted p-2 rounded-lg text-center">
              <p className="text-sm font-black">₹{totalInterest?.toLocaleString()}</p>
              <p className="text-[10px] font-bold uppercase opacity-60">Total Interest</p>
            </div>
            <div className="bg-muted p-2 rounded-lg text-center">
              <p className="text-sm font-black">₹{totalPayment?.toLocaleString()}</p>
              <p className="text-[10px] font-bold uppercase opacity-60">Total Payment</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
