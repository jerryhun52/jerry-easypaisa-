import React, { useEffect, useState } from 'react';
import { Check, ChevronLeft, Delete, RefreshCw } from 'lucide-react';
import { formatAmountParts, PakistanBank } from '../data/pakistanBanks';
import { PakPayLogo } from './EasypaisaIcons';

interface AmountScreenProps {
  receiverName: string;
  accountNumber: string;
  bank: PakistanBank;
  balance: number;
  initialAmount?: number;
  initialMessage?: string;
  onBack: () => void;
  onNext: (amount: number, message: string) => void;
}

export const AmountScreen: React.FC<AmountScreenProps> = ({
  receiverName,
  accountNumber,
  bank,
  balance,
  initialAmount = 0,
  initialMessage = '',
  onBack,
  onNext,
}) => {
  const [amountStr, setAmountStr] = useState(
    initialAmount > 0 ? String(initialAmount) : '0'
  );
  const [message, setMessage] = useState(initialMessage);
  const [showMessageInput, setShowMessageInput] = useState(Boolean(initialMessage));
  const [error, setError] = useState<string | null>(null);
  const [spinRefresh, setSpinRefresh] = useState(false);

  const numericAmount = Number(amountStr);
  const isValidAmount = Number.isFinite(numericAmount) && numericAmount > 0;
  const { integer: balInt, decimals: balDec } = formatAmountParts(balance);

  const appendDigit = (char: string) => {
    setError(null);
    setAmountStr((prev) => {
      if (char === '.') {
        if (prev.includes('.')) return prev;
        return prev === '' ? '0.' : `${prev}.`;
      }
      if (prev.includes('.')) {
        const [, dec] = prev.split('.');
        if (dec && dec.length >= 2) return prev;
      }
      if (prev === '0') {
        return char;
      }
      if (prev.length >= 9) return prev;
      return `${prev}${char}`;
    });
  };

  const handleBackspace = () => {
    setError(null);
    setAmountStr((prev) => {
      if (prev.length <= 1) return '0';
      const next = prev.slice(0, -1);
      return next === '' ? '0' : next;
    });
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showMessageInput && document.activeElement?.tagName === 'INPUT') {
        return;
      }
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        appendDigit(e.key);
      } else if (e.key === '.') {
        e.preventDefault();
        appendDigit('.');
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (isValidAmount) {
          onNext(numericAmount, message.trim());
        } else {
          setError('Please enter an amount greater than Rs. 0.');
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isValidAmount, message, numericAmount, onNext, showMessageInput]);

  const handleProceed = () => {
    if (!isValidAmount) {
      setError('Please enter an amount greater than Rs. 0.');
      return;
    }
    onNext(numericAmount, message.trim());
  };

  const formattedDisplay = (() => {
    if (amountStr === '0') return '0';
    const [intPart, decPart] = amountStr.split('.');
    const formattedInt = Number(intPart || '0').toLocaleString('en-US');
    return decPart !== undefined ? `${formattedInt}.${decPart}` : formattedInt;
  })();

  return (
    <div className="min-h-screen sm:min-h-[780px] bg-[#F7F8FA] flex flex-col justify-between">
      {/* Top White Section */}
      <div className="bg-white px-4 pt-4 pb-4 border-b border-slate-100">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to receiver details"
          className="w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center text-[#1A1A1A] hover:bg-slate-50 active:scale-95 transition-all"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="mt-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-[25px] font-bold text-[#222222] tracking-tight leading-tight">
              Enter Amount
            </h1>
            <p className="text-[13px] text-[#374151] mt-1 truncate tabular-nums">
              Pay To: <span className="font-medium">{accountNumber}</span> ({receiverName})
            </p>
          </div>
          <div className="w-12 h-12 rounded-full border border-slate-200 bg-white flex items-center justify-center shrink-0">
            {bank.isPakPay ? (
              <PakPayLogo className="w-8 h-8" />
            ) : (
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold"
                style={{ backgroundColor: bank.brandColor }}
              >
                {bank.code}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Center Amount Area */}
      <div className="flex-1 flex flex-col items-center justify-center px-5 py-6">
        <div className="flex items-start justify-center gap-1 tabular-nums">
          <span className="text-[18px] font-semibold text-[#1A1A1A] mt-2">Rs.</span>
          <span
            className={`text-[54px] font-bold leading-none tracking-tight ${
              amountStr === '0' ? 'text-[#9CA3AF]' : 'text-[#1A1A1A]'
            }`}
          >
            {formattedDisplay}
          </span>
        </div>

        <div className="mt-5 flex items-center gap-1.5 text-[13.5px]">
          <span className="text-[#222222] font-medium">My Balance:</span>
          <span className="text-[#08B665] font-semibold tabular-nums">
            Rs. {balInt}
            {balDec}
          </span>
          <button
            type="button"
            onClick={() => {
              setSpinRefresh(true);
              setTimeout(() => setSpinRefresh(false), 500);
            }}
            aria-label="Refresh balance"
            className="p-1 text-[#222222] hover:text-[#08B665]"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${spinRefresh ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {/* Add a Message Pill / Input */}
        <div className="mt-4 w-full max-w-[260px]">
          {!showMessageInput ? (
            <button
              type="button"
              onClick={() => setShowMessageInput(true)}
              className="w-full h-10 rounded-lg bg-[#E4F4EA] hover:bg-[#D4EEDF] text-[13px] font-semibold text-[#374151] transition-colors"
            >
              + Add a Message
            </button>
          ) : (
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write a note (optional)"
              autoFocus
              className="w-full h-10 px-3.5 rounded-lg bg-white border border-[#08B665]/40 text-xs text-[#1A1A1A] placeholder:text-slate-400 focus:outline-none focus:border-[#08B665]"
            />
          )}
        </div>

        {error && (
          <p role="alert" className="mt-3 text-xs font-medium text-red-600 text-center">
            {error}
          </p>
        )}

        {/* Next Button */}
        <div className="w-full max-w-[320px] mt-6">
          <button
            type="button"
            onClick={handleProceed}
            className={`w-full h-12 rounded-full text-[15px] font-semibold transition-all ${
              isValidAmount
                ? 'bg-[#08B665] hover:bg-[#079E57] text-white shadow-sm active:scale-[0.99]'
                : 'bg-[#9E9E9E] text-white'
            }`}
          >
            Next
          </button>
        </div>
      </div>

      {/* Numeric Keypad (dark ergonomic dialpad matching Screen 4) */}
      <div className="bg-[#1C1E21] px-3 pt-3 pb-5 grid grid-cols-4 gap-2 select-none">
        {['1', '2', '3'].map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => appendDigit(d)}
            className="h-12 rounded-full bg-[#2C2F34] hover:bg-[#3A3E45] active:bg-[#484D56] text-white text-xl font-medium transition-colors"
          >
            {d}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setAmountStr('0')}
          aria-label="Clear amount"
          className="h-12 rounded-full bg-[#3A3E45] hover:bg-[#4A4F57] text-slate-200 text-xs font-semibold transition-colors"
        >
          CLR
        </button>

        {['4', '5', '6'].map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => appendDigit(d)}
            className="h-12 rounded-full bg-[#2C2F34] hover:bg-[#3A3E45] active:bg-[#484D56] text-white text-xl font-medium transition-colors"
          >
            {d}
          </button>
        ))}
        <button
          type="button"
          onClick={handleBackspace}
          aria-label="Backspace"
          className="h-12 rounded-full bg-[#3A3E45] hover:bg-[#4A4F57] text-white flex items-center justify-center transition-colors"
        >
          <Delete className="w-5 h-5" />
        </button>

        {['7', '8', '9'].map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => appendDigit(d)}
            className="h-12 rounded-full bg-[#2C2F34] hover:bg-[#3A3E45] active:bg-[#484D56] text-white text-xl font-medium transition-colors"
          >
            {d}
          </button>
        ))}
        <button
          type="button"
          onClick={() => appendDigit('.')}
          className="h-12 rounded-full bg-[#3A3E45] hover:bg-[#4A4F57] text-white text-xl font-bold transition-colors"
        >
          .
        </button>

        <button
          type="button"
          onClick={() => appendDigit('00')}
          className="h-12 rounded-full bg-[#2C2F34] hover:bg-[#3A3E45] text-white text-base font-medium transition-colors"
        >
          00
        </button>
        <button
          type="button"
          onClick={() => appendDigit('0')}
          className="h-12 rounded-full bg-[#2C2F34] hover:bg-[#3A3E45] active:bg-[#484D56] text-white text-xl font-medium transition-colors"
        >
          0
        </button>
        <button
          type="button"
          onClick={() => {
            if (isValidAmount) appendDigit('000');
          }}
          className="h-12 rounded-full bg-[#2C2F34] hover:bg-[#3A3E45] text-slate-300 text-sm font-medium transition-colors"
        >
          000
        </button>
        <button
          type="button"
          onClick={handleProceed}
          aria-label="Confirm amount"
          className={`h-12 rounded-full flex items-center justify-center transition-colors ${
            isValidAmount
              ? 'bg-[#08B665] hover:bg-[#079E57] text-white'
              : 'bg-[#4B5563] text-slate-300'
          }`}
        >
          <Check className="w-5 h-5 stroke-[2.5]" />
        </button>
      </div>
    </div>
  );
};
