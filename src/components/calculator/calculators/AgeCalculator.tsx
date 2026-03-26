import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { CalendarIcon, Clock } from 'lucide-react';

export function AgeCalculator() {
  const [dob, setDob] = useState('');
  const [age, setAge] = useState<{ years: number; months: number; days: number } | null>(null);

  const calculateAge = () => {
    if (!dob) return;
    const birthDate = new Date(dob);
    const today = new Date();

    let years = today.getFullYear() - birthDate.getFullYear();
    let months = today.getMonth() - birthDate.getMonth();
    let days = today.getDate() - birthDate.getDate();

    if (days < 0) {
      months--;
      const lastMonth = new Date(today.getFullYear(), today.getMonth(), 0);
      days += lastMonth.getDate();
    }
    if (months < 0) {
      years--;
      months += 12;
    }

    setAge({ years, months, days });
  };

  return (
    <div className="space-y-4">
      <div className="bg-primary/5 p-3 rounded-lg border border-primary/10">
        <Label className="text-[10px] font-black uppercase tracking-widest text-primary/70">Formula</Label>
        <p className="text-xs italic text-muted-foreground">Age = Today's Date - Date of Birth</p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="dob">Select Date of Birth</Label>
        <Input 
          id="dob" 
          type="date" 
          value={dob} 
          onChange={(e) => setDob(e.target.value)}
          className="bg-card"
        />
      </div>

      <Button onClick={calculateAge} className="w-full h-10 font-bold">
        <CalendarIcon className="h-4 w-4 mr-2" />
        CALCULATE AGE
      </Button>

      {age && (
        <div className="grid grid-cols-3 gap-2">
          <div className="bg-muted p-2 rounded-lg text-center">
            <p className="text-lg font-black text-primary">{age.years}</p>
            <p className="text-[10px] font-bold uppercase opacity-60">Years</p>
          </div>
          <div className="bg-muted p-2 rounded-lg text-center">
            <p className="text-lg font-black text-primary">{age.months}</p>
            <p className="text-[10px] font-bold uppercase opacity-60">Months</p>
          </div>
          <div className="bg-muted p-2 rounded-lg text-center">
            <p className="text-lg font-black text-primary">{age.days}</p>
            <p className="text-[10px] font-bold uppercase opacity-60">Days</p>
          </div>
        </div>
      )}
    </div>
  );
}
