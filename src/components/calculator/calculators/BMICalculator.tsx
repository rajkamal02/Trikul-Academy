import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Activity, Weight, Ruler } from 'lucide-react';

export function BMICalculator() {
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [bmi, setBmi] = useState<number | null>(null);
  const [category, setCategory] = useState('');

  const calculateBMI = () => {
    if (!weight || !height) return;
    const hInMeters = parseFloat(height) / 100;
    const w = parseFloat(weight);
    const bmiVal = w / (hInMeters * hInMeters);
    const rounded = Math.round(bmiVal * 10) / 10;
    setBmi(rounded);

    if (rounded < 18.5) setCategory('Underweight');
    else if (rounded < 25) setCategory('Normal weight');
    else if (rounded < 30) setCategory('Overweight');
    else setCategory('Obese');
  };

  const getCategoryColor = () => {
    if (category === 'Underweight') return 'text-blue-500';
    if (category === 'Normal weight') return 'text-green-500';
    if (category === 'Overweight') return 'text-orange-500';
    return 'text-red-500';
  };

  return (
    <div className="space-y-4">
      <div className="bg-primary/5 p-3 rounded-lg border border-primary/10">
        <Label className="text-[10px] font-black uppercase tracking-widest text-primary/70">Formula</Label>
        <p className="text-xs italic text-muted-foreground">BMI = Weight(kg) / (Height(m) * Height(m))</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="weight" className="flex items-center gap-2"><Weight className="h-3 w-3" /> Weight (kg)</Label>
          <Input id="weight" type="number" placeholder="e.g., 70" value={weight} onChange={(e) => setWeight(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="height" className="flex items-center gap-2"><Ruler className="h-3 w-3" /> Height (cm)</Label>
          <Input id="height" type="number" placeholder="e.g., 175" value={height} onChange={(e) => setHeight(e.target.value)} />
        </div>
      </div>

      <Button onClick={calculateBMI} className="w-full h-10 font-bold">
        <Activity className="h-4 w-4 mr-2" />
        CALCULATE BMI
      </Button>

      {bmi !== null && (
        <div className="p-4 bg-muted rounded-xl text-center space-y-1">
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Your BMI Result</p>
          <p className="text-4xl font-black text-primary">{bmi}</p>
          <p className={`text-sm font-black uppercase tracking-widest ${getCategoryColor()}`}>{category}</p>
        </div>
      )}
    </div>
  );
}
