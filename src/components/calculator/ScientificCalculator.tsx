import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Delete, Trash2, Equal, Parentheses } from 'lucide-react';
import { create, all } from 'mathjs';

const math = create(all);

export function ScientificCalculator() {
  const [expression, setExpression] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const [history, setHistory] = useState<string[]>([]);

  const append = (val: string) => {
    setExpression(prev => prev + val);
  };

  const clear = () => {
    setExpression('');
    setResult(null);
  };

  const backspace = () => {
    setExpression(prev => prev.slice(0, -1));
  };

  const evaluate = () => {
    try {
      if (!expression.trim()) return;
      
      // Before evaluation, check if it's a simple percentage calculation
      // like "100 + 10%" -> mathjs might handle it or not depending on config
      const res = math.evaluate(expression);
      
      // If result is a unit (e.g. "5 m"), format it nicely
      let resStr: string;
      if (typeof res === 'object' && res !== null && 'format' in res) {
        resStr = (res as any).format();
      } else {
        resStr = String(res);
      }
      
      setResult(resStr);
      setHistory(prev => [expression + ' = ' + resStr, ...prev].slice(0, 10));
    } catch (err) {
      console.error('Math evaluation error:', err);
      setResult('Error');
    }
  };

  const buttonRows = [
    [
      { label: 'sin', val: 'sin(', variant: 'secondary' }, 
      { label: 'cos', val: 'cos(', variant: 'secondary' }, 
      { label: 'tan', val: 'tan(', variant: 'secondary' }, 
      { label: 'deg', val: ' deg', variant: 'secondary' }
    ],
    [
      { label: 'log', val: 'log10(', variant: 'secondary' }, 
      { label: 'ln', val: 'log(', variant: 'secondary' }, 
      { label: '(', val: '(', variant: 'secondary' }, 
      { label: ')', val: ')', variant: 'secondary' }
    ],
    [
      { label: '^', val: '^', variant: 'secondary' }, 
      { label: '√', val: 'sqrt(', variant: 'secondary' }, 
      { label: 'mod', val: '%', variant: 'secondary' }, 
      { label: '÷', val: '/', variant: 'secondary' }
    ],
    [
      { label: '7', val: '7', variant: 'outline', className: 'text-lg bg-card' }, 
      { label: '8', val: '8', variant: 'outline', className: 'text-lg bg-card' }, 
      { label: '9', val: '9', variant: 'outline', className: 'text-lg bg-card' }, 
      { label: '×', val: '*', variant: 'secondary' }
    ],
    [
      { label: '4', val: '4', variant: 'outline', className: 'text-lg bg-card' }, 
      { label: '5', val: '5', variant: 'outline', className: 'text-lg bg-card' }, 
      { label: '6', val: '6', variant: 'outline', className: 'text-lg bg-card' }, 
      { label: '−', val: '-', variant: 'secondary' }
    ],
    [
      { label: '1', val: '1', variant: 'outline', className: 'text-lg bg-card' }, 
      { label: '2', val: '2', variant: 'outline', className: 'text-lg bg-card' }, 
      { label: '3', val: '3', variant: 'outline', className: 'text-lg bg-card' }, 
      { label: '+', val: '+', variant: 'secondary' }
    ],
    [
      { label: '0', val: '0', variant: 'outline', className: 'text-lg bg-card' }, 
      { label: '.', val: '.', variant: 'outline', className: 'text-lg bg-card' }, 
      { label: '%', val: '%', variant: 'secondary' }, 
      { label: 'π', val: 'PI', variant: 'secondary' }
    ]
  ];

  return (
    <div className="flex flex-col gap-3">
      <div className="bg-muted p-3 rounded-xl space-y-2 border-2 border-primary/20 shadow-inner">
        <div className="text-xs text-muted-foreground text-right h-4 overflow-hidden truncate">
          {expression}
        </div>
        <div className="text-2xl font-black text-right truncate">
          {result !== null ? result : (expression || '0')}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-1.5">
        <Button variant="destructive" size="sm" className="h-10 font-bold" onClick={clear}>
          AC
        </Button>
        <Button variant="outline" size="sm" className="h-10 font-bold" onClick={backspace}>
          <Delete className="h-4 w-4" />
        </Button>
        <Button variant="secondary" size="sm" className="h-10 font-bold" onClick={() => append('PI')}>π</Button>
        <Button variant="secondary" size="sm" className="h-10 font-bold" onClick={() => append('e')}>e</Button>
        
        {buttonRows.map((row, rIdx) => (
          <React.Fragment key={rIdx}>
            {row.map((btn, bIdx) => (
              <Button
                key={`${rIdx}-${bIdx}`}
                variant={btn.variant as any}
                size="sm"
                className={`h-10 font-bold text-xs ${btn.className || ''}`}
                onClick={() => append(btn.val)}
              >
                {btn.label}
              </Button>
            ))}
          </React.Fragment>
        ))}
        
        <Button variant="default" className="col-span-4 h-12 font-black text-xl shadow-lg" onClick={evaluate}>
          <Equal className="h-6 w-6 mr-2" />
          CALCULATE
        </Button>
      </div>

      {history.length > 0 && (
        <div className="mt-2">
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">History</p>
          <div className="max-h-24 overflow-y-auto space-y-1 pr-1 scrollbar-hide">
            {history.map((h, i) => (
              <div key={i} className="text-[10px] p-1.5 bg-muted/50 rounded border flex justify-between items-center group hover:bg-muted transition-colors">
                <span className="truncate flex-1">{h.split('=')[0]}</span>
                <span className="font-bold text-primary ml-2">{h.split('=')[1]}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
