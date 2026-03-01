import React, { useState, useEffect, useCallback } from 'react';
import { Delete, Info } from 'lucide-react';
import { InstructionModal } from './InstructionModal';

export const StandardCalculator = () => {
  const [display, setDisplay] = useState('0');
  const [equation, setEquation] = useState('');
  const [prevValue, setPrevValue] = useState<number | null>(null);
  const [operator, setOperator] = useState<string | null>(null);
  const [waitingForNewValue, setWaitingForNewValue] = useState(false);
  const [showInfo, setShowInfo] = useState(false);

  const calculate = useCallback((a: number, b: number, op: string) => {
    switch (op) {
      case '+': return a + b;
      case '-': return a - b;
      case '×': return a * b;
      case '÷': return b === 0 ? NaN : a / b;
      default: return b;
    }
  }, []);

  const handleNum = useCallback((num: string) => {
    if (waitingForNewValue) {
      setDisplay(num);
      setWaitingForNewValue(false);
    } else {
      setDisplay(display === '0' ? num : display + num);
    }
  }, [display, waitingForNewValue]);

  const handleOp = useCallback((op: string) => {
    const currentVal = parseFloat(display);
    
    if (waitingForNewValue && operator) {
      setOperator(op);
      setEquation(`${prevValue} ${op}`);
      return;
    }

    if (prevValue === null) {
      setPrevValue(currentVal);
      setEquation(`${currentVal} ${op}`);
    } else if (operator) {
      const result = calculate(prevValue, currentVal, operator);
      setDisplay(String(result));
      setPrevValue(result);
      setEquation(`${result} ${op}`);
    }
    
    setOperator(op);
    setWaitingForNewValue(true);
  }, [display, prevValue, operator, calculate, waitingForNewValue]);

  const handleEqual = useCallback(() => {
    const currentVal = parseFloat(display);
    if (operator && prevValue !== null) {
      const result = calculate(prevValue, currentVal, operator);
      setDisplay(String(result));
      setEquation('');
      setPrevValue(null);
      setOperator(null);
      setWaitingForNewValue(true);
    }
  }, [display, operator, prevValue, calculate]);

  const handleClear = useCallback(() => {
    setDisplay('0');
    setEquation('');
    setPrevValue(null);
    setOperator(null);
    setWaitingForNewValue(false);
  }, []);

  const handleClearEntry = useCallback(() => {
    setDisplay('0');
  }, []);

  const handleDelete = useCallback(() => {
    if (display.length > 1) {
      setDisplay(display.slice(0, -1));
    } else {
      setDisplay('0');
    }
  }, [display]);

  const handleDot = useCallback(() => {
    if (!display.includes('.')) {
      setDisplay(display + '.');
      setWaitingForNewValue(false);
    }
  }, [display]);

  const handlePercent = useCallback(() => {
    const val = parseFloat(display) / 100;
    setDisplay(String(val));
  }, [display]);

  const handleInverse = useCallback(() => {
    const val = 1 / parseFloat(display);
    setDisplay(String(val));
  }, [display]);

  const handleSquare = useCallback(() => {
    const val = Math.pow(parseFloat(display), 2);
    setDisplay(String(val));
  }, [display]);

  const handleSqrt = useCallback(() => {
    const val = Math.sqrt(parseFloat(display));
    setDisplay(String(val));
  }, [display]);

  const handleNegate = useCallback(() => {
    setDisplay(display.startsWith('-') ? display.slice(1) : '-' + display);
  }, [display]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent default behavior for calculator keys to avoid scrolling etc.
      if (['Enter', 'Escape', 'Backspace', 'Delete', ' ', '+', '-', '*', '/', '.', '=', '%'].includes(e.key) || (e.key >= '0' && e.key <= '9')) {
        // Only prevent default if it's not a tab or other navigation key
        if (e.key !== 'Tab') {
          e.preventDefault();
        }
      }

      if (e.key >= '0' && e.key <= '9') {
        handleNum(e.key);
      } else if (e.key === '.') {
        handleDot();
      } else if (e.key === '+' || e.key === '-') {
        handleOp(e.key);
      } else if (e.key === '*') {
        handleOp('×');
      } else if (e.key === '/') {
        handleOp('÷');
      } else if (e.key === 'Enter' || e.key === '=') {
        handleEqual();
      } else if (e.key === 'Escape') {
        handleClear();
      } else if (e.key === 'Backspace' || e.key === 'Delete') {
        handleDelete();
      } else if (e.key === '%') {
        handlePercent();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleNum, handleOp, handleEqual, handleClear, handleDelete, handleDot, handlePercent]);

  const btnClass = "bg-white/5 hover:bg-white/10 text-white font-medium py-4 rounded-md transition-colors text-lg border border-white/10";
  const opClass = "bg-white/5 hover:bg-white/10 text-white font-medium py-4 rounded-md transition-colors text-lg border border-white/10";
  const eqClass = "bg-white/20 hover:bg-white/30 text-white font-medium py-4 rounded-md transition-colors text-lg border border-white/20";

  return (
    <div className="w-full max-w-sm mx-auto bg-black/60 backdrop-blur-md p-6 rounded-xl border border-white/10 shadow-2xl relative">
      <button 
        onClick={() => setShowInfo(true)}
        className="absolute top-4 right-4 p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors border border-white/10"
      >
        <Info className="w-4 h-4" />
      </button>

      <div className="text-right mb-4 mt-6">
        <div className="text-gray-400 text-sm h-6">{equation}</div>
        <div className="text-4xl font-semibold text-white truncate">{display}</div>
      </div>

      <div className="grid grid-cols-4 gap-2">
        <button onClick={handlePercent} className={opClass}>%</button>
        <button onClick={handleClearEntry} className={opClass}>CE</button>
        <button onClick={handleClear} className={opClass}>C</button>
        <button onClick={handleDelete} className={`${opClass} flex items-center justify-center`}><Delete className="w-5 h-5" /></button>

        <button onClick={handleInverse} className={opClass}>¹/x</button>
        <button onClick={handleSquare} className={opClass}>x²</button>
        <button onClick={handleSqrt} className={opClass}>√x</button>
        <button onClick={() => handleOp('÷')} className={opClass}>÷</button>

        <button onClick={() => handleNum('7')} className={btnClass}>7</button>
        <button onClick={() => handleNum('8')} className={btnClass}>8</button>
        <button onClick={() => handleNum('9')} className={btnClass}>9</button>
        <button onClick={() => handleOp('×')} className={opClass}>×</button>

        <button onClick={() => handleNum('4')} className={btnClass}>4</button>
        <button onClick={() => handleNum('5')} className={btnClass}>5</button>
        <button onClick={() => handleNum('6')} className={btnClass}>6</button>
        <button onClick={() => handleOp('-')} className={opClass}>−</button>

        <button onClick={() => handleNum('1')} className={btnClass}>1</button>
        <button onClick={() => handleNum('2')} className={btnClass}>2</button>
        <button onClick={() => handleNum('3')} className={btnClass}>3</button>
        <button onClick={() => handleOp('+')} className={opClass}>+</button>

        <button onClick={handleNegate} className={btnClass}>+/−</button>
        <button onClick={() => handleNum('0')} className={btnClass}>0</button>
        <button onClick={handleDot} className={btnClass}>.</button>
        <button onClick={handleEqual} className={eqClass}>=</button>
      </div>

      <InstructionModal 
        isOpen={showInfo} 
        onClose={() => setShowInfo(false)}
        title="Standard Calculator"
        contentTh={
          <ul className="list-disc pl-5 space-y-2">
            <li><strong>การคำนวณพื้นฐาน:</strong> รองรับการบวก ลบ คูณ หาร และคำนวณผลลัพธ์อัตโนมัติเมื่อกดเครื่องหมายถัดไป</li>
            <li><strong>การใช้คีย์บอร์ด:</strong> สามารถใช้ Numpad หรือคีย์บอร์ดปกติ (0-9, +, -, *, /, Enter, Backspace, Escape) ในการคำนวณได้ทันที</li>
            <li><strong>ฟังก์ชันพิเศษ:</strong> รองรับการหาเปอร์เซ็นต์ (%), สแควร์รูท (√x), ยกกำลังสอง (x²), และส่วนกลับ (¹/x)</li>
          </ul>
        }
        contentEn={
          <ul className="list-disc pl-5 space-y-2">
            <li><strong>Basic Calculation:</strong> Supports addition, subtraction, multiplication, division, and auto-calculates when pressing the next operator.</li>
            <li><strong>Keyboard Support:</strong> You can use Numpad or normal keyboard (0-9, +, -, *, /, Enter, Backspace, Escape) to calculate immediately.</li>
            <li><strong>Special Functions:</strong> Supports percentage (%), square root (√x), square (x²), and reciprocal (¹/x).</li>
          </ul>
        }
      />
    </div>
  );
};
