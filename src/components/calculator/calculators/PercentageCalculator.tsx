import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Percent, TrendingUp, Equal } from 'lucide-react';

export function PercentageCalculator() {
  const [num, setNum] = useState('');
  const [perc, setPerc] = useState('');
  const [result, setResult] = useState<number | null>(null);

  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [percChange, setPercChange] = useState<number | null>(null);

  const calculatePerc = () => {
    if (!num || !perc) return;
    const n = parseFloat(num);
    const p = parseFloat(perc);
    setResult(Math.round(((n * p) / 100) * 100) / 100);
  };

  const calculateChange = () => {
    if (!from || !to) return;
    const f = parseFloat(from);
    const t = parseFloat(to);
    const change = ((t - f) / f) * 100;
    setPercChange(Math.round(change * 100) / 100);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/50 flex items-center gap-2">
          <Percent className="h-3 w-3" /> Percentage of a Number
        </h4>
        <div className="flex items-end gap-2">
          <div className="flex-1 space-y-1">
            <Label className="text-[10px] opacity-60 uppercase font-black">Percentage (%)</Label>
            <Input type="number" value={perc} onChange={(e) => setPerc(e.target.value)} placeholder="e.g., 20" />
          </div>
          <p className="text-xs font-bold mb-3 opacity-50 uppercase tracking-widest">of</p>
          <div className="flex-1 space-y-1">
            <Label className="text-[10px] opacity-60 uppercase font-black">Number</Label>
            <Input type="number" value={num} onChange={(e) => setNum(e.target.value)} placeholder="e.g., 500" />
          </div>
          <Button size="icon" className="mb-0.5" onClick={calculatePerc}><Equal className="h-4 w-4" /></Button>
        </div>
        {result !== null && (
          <div className="p-3 bg-muted rounded-lg text-center font-black text-primary text-xl shadow-inner">
            {result}
          </div>
        )}
      </div>

      <div className="h-px bg-border w-full" />

      <div className="space-y-3">
        <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/50 flex items-center gap-2">
          <TrendingUp className="h-3 w-3" /> Percentage Change
        </h4>
        <div className="flex items-end gap-2">
          <div className="flex-1 space-y-1">
            <Label className="text-[10px] opacity-60 uppercase font-black">From</Label>
            <Input type="number" value={from} onChange={(e) => setFrom(e.target.value)} placeholder="e.g., 100" />
          </div>
          <p className="text-xs font-bold mb-3 opacity-50 uppercase tracking-widest">to</p>
          <div className="flex-1 space-y-1">
            <Label className="text-[10px] opacity-60 uppercase font-black">To</Label>
            <Input type="number" value={to} onChange={(e) => setTo(e.target.value)} placeholder="e.g., 150" />
          </div>
          <Button size="icon" className="mb-0.5" onClick={calculateChange}><Equal className="h-4 w-4" /></Button>
        </div>
        {percChange !== null && (
          <div className={`p-3 rounded-lg text-center font-black text-xl shadow-inner ${percChange >= 0 ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive'}`}>
            {percChange > 0 ? '+' : ''}{percChange}%
          </div>
        )}
      </div>
    </div>
  );
}
