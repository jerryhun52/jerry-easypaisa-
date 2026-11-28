import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Search, X } from 'lucide-react';
import {
  BankCategory,
  CATEGORY_LABELS,
  PAKISTAN_BANKS,
  PakistanBank,
} from '../data/pakistanBanks';

interface BankSelectorModalProps {
  isOpen: boolean;
  selectedBankId: string;
  onSelect: (bank: PakistanBank) => void;
  onClose: () => void;
}

type FilterOption = 'all' | BankCategory;

const FILTER_TABS: { key: FilterOption; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'wallet', label: 'Wallets' },
  { key: 'commercial', label: 'Commercial' },
  { key: 'islamic', label: 'Islamic' },
  { key: 'microfinance', label: 'Microfinance' },
];

export const BankSelectorModal: React.FC<BankSelectorModalProps> = ({
  isOpen,
  selectedBankId,
  onSelect,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterOption>('all');
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      const timer = setTimeout(() => {
        searchInputRef.current?.focus();
      }, 60);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const filteredBanks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PAKISTAN_BANKS.filter((bank) => {
      if (activeFilter !== 'all' && bank.category !== activeFilter) {
        return false;
      }
      if (!q) return true;
      return (
        bank.name.toLowerCase().includes(q) ||
        bank.shortName.toLowerCase().includes(q) ||
        bank.code.toLowerCase().includes(q)
      );
    });
  }, [query, activeFilter]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="bank-selector-title"
    >
      <div
        className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl flex flex-col max-h-[88vh] sm:max-h-[80vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle on mobile */}
        <div className="sm:hidden pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1 rounded-full bg-slate-300" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-3 sm:pt-4 pb-3 border-b border-slate-100">
          <div>
            <h2 id="bank-selector-title" className="text-base font-bold text-[#1A1A1A]">
              Select Bank or Wallet
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {PAKISTAN_BANKS.length} Pakistani banks &amp; digital wallets
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bank selector"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 active:scale-95 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Filter Tabs */}
        <div className="px-4 pt-3 pb-2 space-y-3 border-b border-slate-100 bg-[#FAFAFA]">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search HBL, Meezan, Easypaisa, JazzCash, SadaPay..."
              className="w-full h-11 pl-10 pr-9 rounded-xl bg-white border border-slate-200 text-sm text-[#1A1A1A] placeholder:text-slate-400 focus:outline-none focus:border-[#00A859] focus:ring-2 focus:ring-[#00A859]/15"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {FILTER_TABS.map((tab) => {
              const active = activeFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveFilter(tab.key)}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-[#00A859] text-white'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Bank & Wallet List */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
          {filteredBanks.length === 0 ? (
            <div className="py-12 px-6 text-center">
              <p className="text-sm font-medium text-slate-700">No bank or wallet found</p>
              <p className="text-xs text-slate-500 mt-1">
                Try searching by bank name or abbreviation like HBL, UBL, or Meezan.
              </p>
            </div>
          ) : (
            filteredBanks.map((bank) => {
              const isSelected = bank.id === selectedBankId;
              return (
                <button
                  key={bank.id}
                  type="button"
                  onClick={() => {
                    onSelect(bank);
                    onClose();
                  }}
                  className={`w-full min-h-[60px] px-5 py-3 flex items-center gap-3.5 text-left transition-colors ${
                    isSelected ? 'bg-[#00A859]/5' : 'hover:bg-slate-50 active:bg-slate-100'
                  }`}
                >
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 text-white text-xs font-bold tracking-tight shadow-xs"
                    style={{ backgroundColor: bank.brandColor }}
                  >
                    {bank.code}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-[#1A1A1A] truncate">
                      {bank.name}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {CATEGORY_LABELS[bank.category]}
                    </div>
                  </div>
                  {isSelected && (
                    <div className="w-6 h-6 rounded-full bg-[#00A859] flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5 text-white stroke-[2.5]" />
                    </div>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
