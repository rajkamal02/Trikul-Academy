import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { useLanguage } from '@/contexts/LanguageContext';
import { Delete, RotateCcw } from 'lucide-react';

interface CalculatorProps {
  className?: string;
}

export default function AdvancedCalculator({ className = '' }: CalculatorProps) {
  const { language } = useLanguage();
  
  const [display, setDisplay] = useState('0');
  const [previousValue, setPreviousValue] = useState<string>('');
  const [operation, setOperation] = useState<string>('');
  const [waitingForOperand, setWaitingForOperand] = useState(false);

  // Input number
  const inputNumber = (num: string) => {
    if (waitingForOperand) {
      setDisplay(num);
      setWaitingForOperand(false);
    } else {
      setDisplay(display === '0' ? num : display + num);
    }
  };

  // Input decimal
  const inputDecimal = () => {
    if (waitingForOperand) {
      setDisplay('0.');
      setWaitingForOperand(false);
    } else if (display.indexOf('.') === -1) {
      setDisplay(display + '.');
    }
  };

  // Clear all
  const clearAll = () => {
    setDisplay('0');
    setPreviousValue('');
    setOperation('');
    setWaitingForOperand(false);
  };

  // Clear entry
  const clearEntry = () => {
    setDisplay('0');
  };

  // Backspace
  const backspace = () => {
    if (display.length > 1) {
      setDisplay(display.slice(0, -1));
    } else {
      setDisplay('0');
    }
  };

  // Perform operation
  const performOperation = (nextOperation: string) => {
    const inputValue = parseFloat(display);

    if (previousValue === '') {
      setPreviousValue(display);
    } else if (operation) {
      const prevValue = parseFloat(previousValue);
      let result = 0;

      switch (operation) {
        case '+':
          result = prevValue + inputValue;
          break;
        case '-':
          result = prevValue - inputValue;
          break;
        case '×':
          result = prevValue * inputValue;
          break;
        case '÷':
          if (inputValue === 0) {
            toast.error('Cannot divide by zero');
            clearAll();
            return;
          }
          result = prevValue / inputValue;
          break;
        case '%':
          result = prevValue % inputValue;
          break;
        default:
          result = inputValue;
      }

      setDisplay(String(result));
      setPreviousValue(String(result));
    }

    setWaitingForOperand(true);
    setOperation(nextOperation);
  };

  // Calculate result
  const calculate = () => {
    const inputValue = parseFloat(display);

    if (operation && previousValue !== '') {
      const prevValue = parseFloat(previousValue);
      let result = 0;

      switch (operation) {
        case '+':
          result = prevValue + inputValue;
          break;
        case '-':
          result = prevValue - inputValue;
          break;
        case '×':
          result = prevValue * inputValue;
          break;
        case '÷':
          if (inputValue === 0) {
            toast.error('Cannot divide by zero');
            clearAll();
            return;
          }
          result = prevValue / inputValue;
          break;
        case '%':
          result = prevValue % inputValue;
          break;
        default:
          result = inputValue;
      }

      setDisplay(String(result));
      setPreviousValue('');
      setOperation('');
      setWaitingForOperand(true);
    }
  };

  // Scientific functions
  const scientificOperation = (func: string) => {
    const value = parseFloat(display);
    let result = 0;

    try {
      switch (func) {
        case 'sin':
          result = Math.sin((value * Math.PI) / 180);
          break;
        case 'cos':
          result = Math.cos((value * Math.PI) / 180);
          break;
        case 'tan':
          result = Math.tan((value * Math.PI) / 180);
          break;
        case 'sqrt':
          if (value < 0) {
            toast.error('Cannot calculate square root of negative number');
            return;
          }
          result = Math.sqrt(value);
          break;
        case 'square':
          result = value * value;
          break;
        case 'cube':
          result = value * value * value;
          break;
        case 'log':
          if (value <= 0) {
            toast.error('Cannot calculate log of non-positive number');
            return;
          }
          result = Math.log10(value);
          break;
        case 'ln':
          if (value <= 0) {
            toast.error('Cannot calculate ln of non-positive number');
            return;
          }
          result = Math.log(value);
          break;
        case '1/x':
          if (value === 0) {
            toast.error('Cannot divide by zero');
            return;
          }
          result = 1 / value;
          break;
        case 'factorial':
          if (value < 0 || !Number.isInteger(value)) {
            toast.error('Factorial only works with non-negative integers');
            return;
          }
          result = 1;
          for (let i = 2; i <= value; i++) {
            result *= i;
          }
          break;
        case 'pi':
          result = Math.PI;
          break;
        case 'e':
          result = Math.E;
          break;
        default:
          result = value;
      }

      setDisplay(String(result));
      setWaitingForOperand(true);
    } catch (error) {
      toast.error('Calculation error');
      clearAll();
    }
  };

  // Button component for cleaner code
  const CalcButton = ({ 
    children, 
    onClick, 
    variant = 'outline' as const,
    className: btnClassName = '',
    size = 'lg' as const
  }: { 
    children: React.ReactNode; 
    onClick: () => void; 
    variant?: 'default' | 'outline' | 'secondary' | 'ghost';
    className?: string;
    size?: 'default' | 'sm' | 'lg' | 'icon';
  }) => (
    <Button 
      variant={variant} 
      size={size}
      onClick={onClick} 
      className={`text-lg font-semibold ${btnClassName}`}
    >
      {children}
    </Button>
  );

  return (
    <div className={className}>
      <Tabs defaultValue="basic" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-4">
          <TabsTrigger value="basic">
            Basic
          </TabsTrigger>
          <TabsTrigger value="scientific">
            Scientific
          </TabsTrigger>
        </TabsList>

        {/* Basic Calculator */}
        <TabsContent value="basic">
          <Card>
            <CardHeader>
              <CardTitle className="text-center">
                Basic Calculator
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Display */}
              <div className="rounded-lg bg-muted p-6 text-right">
                <div className="text-sm text-muted-foreground min-h-6">
                  {previousValue && operation ? `${previousValue} ${operation}` : '\u00A0'}
                </div>
                <div className="text-4xl font-bold break-all mt-2">
                  {display}
                </div>
              </div>

              {/* Calculator Buttons */}
              <div className="grid grid-cols-4 gap-3">
                {/* Row 1 */}
                <CalcButton onClick={clearAll} variant="secondary">AC</CalcButton>
                <CalcButton onClick={clearEntry} variant="secondary">CE</CalcButton>
                <CalcButton onClick={backspace} variant="secondary">
                  <Delete className="h-5 w-5" />
                </CalcButton>
                <CalcButton onClick={() => performOperation('÷')} variant="default">÷</CalcButton>

                {/* Row 2 */}
                <CalcButton onClick={() => inputNumber('7')}>7</CalcButton>
                <CalcButton onClick={() => inputNumber('8')}>8</CalcButton>
                <CalcButton onClick={() => inputNumber('9')}>9</CalcButton>
                <CalcButton onClick={() => performOperation('×')} variant="default">×</CalcButton>

                {/* Row 3 */}
                <CalcButton onClick={() => inputNumber('4')}>4</CalcButton>
                <CalcButton onClick={() => inputNumber('5')}>5</CalcButton>
                <CalcButton onClick={() => inputNumber('6')}>6</CalcButton>
                <CalcButton onClick={() => performOperation('-')} variant="default">−</CalcButton>

                {/* Row 4 */}
                <CalcButton onClick={() => inputNumber('1')}>1</CalcButton>
                <CalcButton onClick={() => inputNumber('2')}>2</CalcButton>
                <CalcButton onClick={() => inputNumber('3')}>3</CalcButton>
                <CalcButton onClick={() => performOperation('+')} variant="default">+</CalcButton>

                {/* Row 5 */}
                <CalcButton onClick={() => inputNumber('0')} className="col-span-2">0</CalcButton>
                <CalcButton onClick={inputDecimal}>.</CalcButton>
                <CalcButton onClick={calculate} variant="default">=</CalcButton>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Scientific Calculator */}
        <TabsContent value="scientific">
          <Card>
            <CardHeader>
              <CardTitle className="text-center">
                Scientific Calculator
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Display */}
              <div className="rounded-lg bg-muted p-6 text-right">
                <div className="text-sm text-muted-foreground min-h-6">
                  {previousValue && operation ? `${previousValue} ${operation}` : '\u00A0'}
                </div>
                <div className="text-4xl font-bold break-all mt-2">
                  {display}
                </div>
              </div>

              {/* Scientific Functions */}
              <div className="grid grid-cols-4 gap-2">
                <CalcButton onClick={() => scientificOperation('sin')} variant="secondary" size="default">sin</CalcButton>
                <CalcButton onClick={() => scientificOperation('cos')} variant="secondary" size="default">cos</CalcButton>
                <CalcButton onClick={() => scientificOperation('tan')} variant="secondary" size="default">tan</CalcButton>
                <CalcButton onClick={() => scientificOperation('sqrt')} variant="secondary" size="default">√</CalcButton>
              </div>

              <div className="grid grid-cols-4 gap-2">
                <CalcButton onClick={() => scientificOperation('square')} variant="secondary" size="default">x²</CalcButton>
                <CalcButton onClick={() => scientificOperation('cube')} variant="secondary" size="default">x³</CalcButton>
                <CalcButton onClick={() => scientificOperation('log')} variant="secondary" size="default">log</CalcButton>
                <CalcButton onClick={() => scientificOperation('ln')} variant="secondary" size="default">ln</CalcButton>
              </div>

              <div className="grid grid-cols-4 gap-2">
                <CalcButton onClick={() => scientificOperation('pi')} variant="secondary" size="default">π</CalcButton>
                <CalcButton onClick={() => scientificOperation('e')} variant="secondary" size="default">e</CalcButton>
                <CalcButton onClick={() => scientificOperation('factorial')} variant="secondary" size="default">n!</CalcButton>
                <CalcButton onClick={() => scientificOperation('1/x')} variant="secondary" size="default">1/x</CalcButton>
              </div>

              {/* Basic Calculator Buttons */}
              <div className="grid grid-cols-4 gap-3 mt-4">
                {/* Row 1 */}
                <CalcButton onClick={clearAll} variant="secondary">AC</CalcButton>
                <CalcButton onClick={clearEntry} variant="secondary">CE</CalcButton>
                <CalcButton onClick={backspace} variant="secondary">
                  <Delete className="h-5 w-5" />
                </CalcButton>
                <CalcButton onClick={() => performOperation('÷')} variant="default">÷</CalcButton>

                {/* Row 2 */}
                <CalcButton onClick={() => inputNumber('7')}>7</CalcButton>
                <CalcButton onClick={() => inputNumber('8')}>8</CalcButton>
                <CalcButton onClick={() => inputNumber('9')}>9</CalcButton>
                <CalcButton onClick={() => performOperation('×')} variant="default">×</CalcButton>

                {/* Row 3 */}
                <CalcButton onClick={() => inputNumber('4')}>4</CalcButton>
                <CalcButton onClick={() => inputNumber('5')}>5</CalcButton>
                <CalcButton onClick={() => inputNumber('6')}>6</CalcButton>
                <CalcButton onClick={() => performOperation('-')} variant="default">−</CalcButton>

                {/* Row 4 */}
                <CalcButton onClick={() => inputNumber('1')}>1</CalcButton>
                <CalcButton onClick={() => inputNumber('2')}>2</CalcButton>
                <CalcButton onClick={() => inputNumber('3')}>3</CalcButton>
                <CalcButton onClick={() => performOperation('+')} variant="default">+</CalcButton>

                {/* Row 5 */}
                <CalcButton onClick={() => inputNumber('0')} className="col-span-2">0</CalcButton>
                <CalcButton onClick={inputDecimal}>.</CalcButton>
                <CalcButton onClick={calculate} variant="default">=</CalcButton>
              </div>

              {/* Help Text */}
              <div className="mt-4 p-4 rounded-lg bg-muted/50 text-sm text-muted-foreground">
                <p className="font-medium mb-2">
                  Note:
                </p>
                <ul className="space-y-1 list-disc list-inside">
                  <li>Trigonometric functions work in degrees</li>
                  <li>Enter number first, then press function button</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
