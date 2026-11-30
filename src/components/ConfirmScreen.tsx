import React, { useState } from 'react';
import { Check, ChevronDown, ChevronLeft } from 'lucide-react';
import {
  formatAccountDisplay,
  formatAmountParts,
  PakistanBank,
} from '../data/pakistanBanks';
import { PakPayLogo, WalletGraphicBadge } from './EasypaisaIcons';

interface ConfirmScreenProps {
  receiverName: string;
  accountNumber: string;
  maskAccount: boolean;
  bank: PakistanBank;
  amount: number;
  message?: string;
  balance: number;
  onBack: () => void;
  onSendNow: (fundingSource: string) => void;
}

const FUNDING_SOURCES = ['PakPay Test Wallet', 'PakPay Savings (Test)'];

export const ConfirmScreen: React.FC<ConfirmScreenProps> = ({
  receiverName,
  accountNumber,
  maskAccount,
  bank,
  amount,
  message,
  balance,
  onBack,
  onSendNow,
}) => {
  const [sourceIndex, setSourceIndex] = useState(0);

  const { integer: balInt, decimals: balDec } = formatAmountParts(balance);
  const { integer: amtInt, decimals: amtDec } = formatAmountParts(amount);
  const displayAccount = formatAccountDisplay(accountNumber, maskAccount);
  const transferLabel =
    Number(amount) % 1 === 0 ? `Rs. ${amtInt}` : `Rs. ${amtInt}${amtDec}`;

  return (
    <div className="min-h-screen sm:min-h-[780px] bg-[#F7F8FA] flex flex-col justify-between">
      <div className="p-4 space-y-5">
        {/* Back Button */}
        <div>
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to amount entry"
            className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-[#1A1A1A] hover:bg-slate-50 active:scale-95 transition-all"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        </div>

        {/* Title */}
        <h1 className="text-[26px] font-bold text-[#222222] tracking-tight">
          Confirm Transaction
        </h1>

        {/* Pay From */}
        <div className="space-y-2">
          <p className="text-[13.5px] font-bold text-[#222222]">Pay From</p>
          <div className="bg-white rounded-2xl border border-slate-100 px-4 py-3.5 shadow-2xs flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <WalletGraphicBadge className="w-11 h-9 shrink-0" />
              <div className="min-w-0">
                <p className="text-[14px] font-medium text-[#1A1A1A] truncate">
                  {FUNDING_SOURCES[sourceIndex]}
                </p>
                <p className="text-[13px] font-bold text-[#1A1A1A] tabular-nums mt-0.5">
                  Balance: Rs. {balInt}
                  {balDec}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSourceIndex((prev) => (prev + 1) % FUNDING_SOURCES.length)}
              className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#08B665] hover:text-[#079E57] shrink-0"
            >
              <span>Change</span>
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Pay To */}
        <div className="space-y-2">
          <p className="text-[13.5px] font-bold text-[#222222]">Pay To</p>
          <div className="bg-white rounded-2xl border border-slate-100 px-4 py-3.5 shadow-2xs flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 rounded-full border border-slate-100 bg-white flex items-center justify-center shrink-0">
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
              <div className="min-w-0">
                <p className="text-[15px] font-bold text-[#1A1A1A] truncate">
                  {receiverName}
                </p>
                {!bank.isPakPay && (
                  <p className="text-[12px] text-slate-500 truncate">{bank.name}</p>
                )}
                <p className="text-[13.5px] text-[#374151] tabular-nums mt-0.5 truncate">
                  {displayAccount}
                </p>
              </div>
            </div>

            <div className="w-7 h-7 rounded-full border-[1.6px] border-[#1A1A1A] flex items-center justify-center shrink-0">
              <Check className="w-4 h-4 text-[#08B665] stroke-[2.8]" />
            </div>
          </div>
        </div>

        {/* Payment Summary */}
        <div className="space-y-2">
          <p className="text-[13.5px] font-bold text-[#222222]">Payment Summary</p>
          <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-2xs space-y-3">
            <div className="flex items-center justify-between text-[14px]">
              <span className="text-[#374151]">Transfer Amount</span>
              <span className="font-medium text-[#1A1A1A] tabular-nums">
                {transferLabel}
              </span>
            </div>
            <div className="flex items-center justify-between text-[14px]">
              <span className="text-[#374151]">Fee (including tax)</span>
              <span className="font-medium text-[#1A1A1A]">Free</span>
            </div>
            {message && (
              <div className="flex items-center justify-between gap-4 text-[13px]">
                <span className="text-[#374151]">Note</span>
                <span className="text-[#1A1A1A] truncate text-right">{message}</span>
              </div>
            )}
            <div className="border-t border-slate-200/80 pt-3 flex items-center justify-between">
              <span className="text-[16px] font-bold text-[#1A1A1A]">Total Amount</span>
              <span className="text-[17px] font-bold text-[#1A1A1A] tabular-nums">
                Rs. {amtInt}
                {amtDec}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Send Now Button */}
      <div className="px-6 pb-8 pt-4">
        <button
          type="button"
          onClick={() => onSendNow(FUNDING_SOURCES[sourceIndex])}
          className="w-full h-12 rounded-full bg-[#08B665] hover:bg-[#079E57] active:scale-[0.99] text-white text-[15px] font-semibold shadow-sm transition-all"
        >
          Send Now
        </button>
      </div>
    </div>
  );
};
