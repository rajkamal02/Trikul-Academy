/**
 * Draggable Calculator Component
 * 
 * Features:
 * - Fully draggable across the screen
 * - Minimizable/Expandable
 * - Admin-controlled visibility
 * - Persists position in localStorage
 * - Clean, minimal UI
 */

import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calculator, Minimize2, Maximize2, X, GripVertical } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCalculator } from '@/contexts/CalculatorContext';
import { CalculatorHub } from './CalculatorHub';

interface Position {
  x: number;
  y: number;
}

export function DraggableCalculator() {
  const { isOpen, close } = useCalculator();
  const [isMinimized, setIsMinimized] = useState(false);
  const [position, setPosition] = useState<Position>({ x: 100, y: 100 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState<Position>({ x: 0, y: 0 });

  const calculatorRef = useRef<HTMLDivElement>(null);

  // Load position on mount
  useEffect(() => {
    const saved = localStorage.getItem('calculator_position');
    if (saved) {
      const parsed = JSON.parse(saved);
      // Validate saved position is within viewport
      if (parsed.x < window.innerWidth && parsed.y < window.innerHeight) {
        setPosition(parsed);
      }
    }
  }, []);

  const savePosition = (pos: Position) => {
    localStorage.setItem('calculator_position', JSON.stringify(pos));
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.calculator-drag-handle')) {
      e.preventDefault();
      setIsDragging(true);
      setDragOffset({
        x: e.clientX - position.x,
        y: e.clientY - position.y,
      });
    }
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (isDragging) {
      const newX = e.clientX - dragOffset.x;
      const newY = e.clientY - dragOffset.y;

      // Keep calculator within viewport with some margin
      const maxX = window.innerWidth - (calculatorRef.current?.offsetWidth || 300);
      const maxY = window.innerHeight - (calculatorRef.current?.offsetHeight || 400);

      const boundedX = Math.max(0, Math.min(newX, maxX));
      const boundedY = Math.max(0, Math.min(newY, maxY));

      setPosition({ x: boundedX, y: boundedY });
    }
  };

  const handleMouseUp = () => {
    if (isDragging) {
      setIsDragging(false);
      savePosition(position);
    }
  };

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, dragOffset]);

  if (!isOpen) return null;

  return (
    <div
      ref={calculatorRef}
      className={cn(
        'fixed z-[100] shadow-2xl transition-shadow',
        isDragging ? 'cursor-grabbing shadow-primary/40' : 'cursor-default'
      )}
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        width: isMinimized ? '200px' : '320px',
      }}
      onMouseDown={handleMouseDown}
    >
      <Card className="border-2 border-primary/20 overflow-hidden bg-card/95 backdrop-blur-md">
        <CardHeader className="p-2 cursor-grab calculator-drag-handle bg-primary text-primary-foreground select-none">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <GripVertical className="h-4 w-4 opacity-50" />
              <Calculator className="h-4 w-4" />
              <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em]">Universal Calculator Hub</CardTitle>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 hover:bg-white/20 text-white transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsMinimized(!isMinimized);
                }}
              >
                {isMinimized ? <Maximize2 className="h-3.5 w-3.5" /> : <Minimize2 className="h-3.5 w-3.5" />}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 hover:bg-white/20 text-white transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                  close();
                }}
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </CardHeader>

        {!isMinimized && (
          <CardContent className="p-3 bg-card/80">
            <CalculatorHub />
          </CardContent>
        )}
        
        {isMinimized && (
          <div className="p-2 text-center text-[10px] font-bold opacity-50 uppercase tracking-tighter">
            Minimized
          </div>
        )}
      </Card>
    </div>
  );
}
