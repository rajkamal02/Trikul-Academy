import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Calculator, 
  ArrowLeft, 
  CalendarIcon, 
  Activity, 
  CreditCard, 
  ShoppingCart, 
  Percent, 
  ArrowRightLeft, 
  FlaskConical,
  Scale
} from 'lucide-react';
import { ScientificCalculator } from './ScientificCalculator';
import SimpleCalculator from './SimpleCalculator';
import { AgeCalculator } from './calculators/AgeCalculator';
import { BMICalculator } from './calculators/BMICalculator';
import { EMICalculator } from './calculators/EMICalculator';
import { DiscountCalculator } from './calculators/DiscountCalculator';
import { PercentageCalculator } from './calculators/PercentageCalculator';
import { UnitConverter } from './calculators/UnitConverter';

type CalculatorType = 'basic' | 'scientific' | 'age' | 'bmi' | 'emi' | 'discount' | 'percentage' | 'unit' | null;

const CALCULATORS = [
  { id: 'basic', label: 'Basic', icon: Calculator, color: 'text-blue-500' },
  { id: 'scientific', label: 'Scientific', icon: FlaskConical, color: 'text-purple-500' },
  { id: 'age', label: 'Age', icon: CalendarIcon, color: 'text-orange-500' },
  { id: 'bmi', label: 'BMI', icon: Activity, color: 'text-green-500' },
  { id: 'percentage', label: 'Percentage', icon: Percent, color: 'text-pink-500' },
  { id: 'emi', label: 'EMI / Loan', icon: CreditCard, color: 'text-indigo-500' },
  { id: 'discount', label: 'Discount', icon: ShoppingCart, color: 'text-red-500' },
  { id: 'unit', label: 'Unit Converter', icon: ArrowRightLeft, color: 'text-teal-500' }
];

export function CalculatorHub() {
  const [activeCalc, setActiveCalc] = useState<CalculatorType>(null);

  const renderCalculator = () => {
    switch (activeCalc) {
      case 'basic': return <SimpleCalculator />;
      case 'scientific': return <ScientificCalculator />;
      case 'age': return <AgeCalculator />;
      case 'bmi': return <BMICalculator />;
      case 'emi': return <EMICalculator />;
      case 'discount': return <DiscountCalculator />;
      case 'percentage': return <PercentageCalculator />;
      case 'unit': return <UnitConverter />;
      default: return null;
    }
  };

  const activeInfo = CALCULATORS.find(c => c.id === activeCalc);

  if (activeCalc) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b pb-2 mb-2">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setActiveCalc(null)}
            className="h-8 px-2 gap-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors"
          >
            <ArrowLeft className="h-3 w-3" />
            BACK TO ALL
          </Button>
          {activeInfo && (
            <div className="flex items-center gap-2">
              <activeInfo.icon className={`h-4 w-4 ${activeInfo.color}`} />
              <span className="text-xs font-black uppercase tracking-widest opacity-80">{activeInfo.label}</span>
            </div>
          )}
        </div>
        
        <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
          {renderCalculator()}
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-2 animate-in fade-in zoom-in-95 duration-300 p-1">
      {CALCULATORS.map((calc) => (
        <Button
          key={calc.id}
          variant="outline"
          className="flex flex-col items-center justify-center h-24 p-2 gap-2 hover:bg-primary/5 hover:border-primary/30 transition-all border-2 rounded-2xl group overflow-hidden relative"
          onClick={() => setActiveCalc(calc.id as CalculatorType)}
        >
          <div className={`p-3 rounded-full bg-muted/50 group-hover:scale-110 group-hover:rotate-12 transition-transform duration-300 ${calc.color}`}>
            <calc.icon className="h-5 w-5" />
          </div>
          <span className="text-[10px] font-black uppercase tracking-tighter opacity-70 group-hover:opacity-100">{calc.label}</span>
          <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-primary/5 scale-0 group-hover:scale-100 transition-transform" />
        </Button>
      ))}
    </div>
  );
}
