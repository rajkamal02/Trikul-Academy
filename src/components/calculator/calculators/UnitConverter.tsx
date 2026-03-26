import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowRightLeft, Ruler, Weight, Thermometer } from 'lucide-react';

const UNIT_TYPES = [
  { label: 'Length', id: 'length', icon: Ruler, units: ['Meter', 'Kilometer', 'Mile', 'Feet', 'Inch'] },
  { label: 'Weight', id: 'weight', icon: Weight, units: ['Gram', 'Kilogram', 'Pound', 'Ounce'] },
  { label: 'Temperature', id: 'temp', icon: Thermometer, units: ['Celsius', 'Fahrenheit', 'Kelvin'] }
];

const CONVERSIONS: any = {
  length: {
    Meter: 1,
    Kilometer: 1000,
    Mile: 1609.34,
    Feet: 0.3048,
    Inch: 0.0254
  },
  weight: {
    Gram: 1,
    Kilogram: 1000,
    Pound: 453.592,
    Ounce: 28.3495
  },
  temp: {
    // Temp is special
    C_to_F: (c: number) => (c * 9/5) + 32,
    F_to_C: (f: number) => (f - 32) * 5/9,
    C_to_K: (c: number) => c + 273.15,
    K_to_C: (k: number) => k - 273.15,
    F_to_K: (f: number) => (f - 32) * 5/9 + 273.15,
    K_to_F: (k: number) => (k - 273.15) * 9/5 + 32
  }
};

export function UnitConverter() {
  const [type, setType] = useState('length');
  const [fromUnit, setFromUnit] = useState('Meter');
  const [toUnit, setToUnit] = useState('Kilometer');
  const [value, setValue] = useState('');
  const [result, setResult] = useState<number | null>(null);

  const convert = () => {
    if (!value) return;
    const val = parseFloat(value);
    
    if (type === 'temp') {
      if (fromUnit === toUnit) {
        setResult(val);
        return;
      }
      const key = `${fromUnit[0]}_to_${toUnit[0]}`;
      const convFunc = CONVERSIONS.temp[key];
      setResult(Math.round(convFunc(val) * 100) / 100);
      return;
    }

    const fromFactor = CONVERSIONS[type][fromUnit];
    const toFactor = CONVERSIONS[type][toUnit];
    const res = (val * fromFactor) / toFactor;
    setResult(Math.round(res * 10000) / 10000);
  };

  const currentType = UNIT_TYPES.find(t => t.id === type);

  return (
    <div className="space-y-4">
      <div className="flex gap-1 overflow-x-auto pb-2 scrollbar-hide">
        {UNIT_TYPES.map((t) => (
          <Button
            key={t.id}
            variant={type === t.id ? 'default' : 'outline'}
            size="sm"
            className="flex-shrink-0 h-8 gap-1 text-[10px] font-bold uppercase tracking-widest"
            onClick={() => {
              setType(t.id);
              setFromUnit(t.units[0]);
              setToUnit(t.units[1]);
              setResult(null);
            }}
          >
            <t.icon className="h-3 w-3" />
            {t.label}
          </Button>
        ))}
      </div>

      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <Label className="text-[10px] font-bold uppercase opacity-60">From</Label>
            <Select value={fromUnit} onValueChange={setFromUnit}>
              <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>{currentType?.units.map(u => <SelectItem key={u} value={u} className="text-xs">{u}</SelectItem>)}</SelectContent>
            </Select>
            <Input type="number" className="h-9 mt-1" value={value} onChange={(e) => setValue(e.target.value)} placeholder="0.00" />
          </div>
          <div className="space-y-1">
            <Label className="text-[10px] font-bold uppercase opacity-60">To</Label>
            <Select value={toUnit} onValueChange={setToUnit}>
              <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>{currentType?.units.map(u => <SelectItem key={u} value={u} className="text-xs">{u}</SelectItem>)}</SelectContent>
            </Select>
            <div className="h-9 border rounded-md bg-muted/30 flex items-center px-3 mt-1 text-xs font-black truncate">
              {result !== null ? result : '-'}
            </div>
          </div>
        </div>

        <Button onClick={convert} className="w-full h-10 font-bold uppercase tracking-widest">
          <ArrowRightLeft className="h-4 w-4 mr-2" />
          CONVERT
        </Button>
      </div>
    </div>
  );
}
