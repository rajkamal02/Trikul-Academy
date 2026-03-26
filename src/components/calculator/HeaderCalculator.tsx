import React from 'react';
import { Calculator as CalcIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCalculator } from '@/contexts/CalculatorContext';

export function HeaderCalculator() {
  const { toggle } = useCalculator();

  return (
    <Button 
      variant="ghost" 
      size="icon" 
      className="h-9 w-9 rounded-full bg-primary/5 hover:bg-primary/20 transition-all border-2 border-primary/10 shadow-sm" 
      title="Calculator"
      onClick={toggle}
    >
      <CalcIcon className="h-5 w-5 text-primary" />
    </Button>
  );
}
