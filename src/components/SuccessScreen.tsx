import React, { useState } from 'react';
import { Check, Share2 } from 'lucide-react';
import {
  formatAccountDisplay,
  formatAmountParts,
  formatLiveDateTime,
  TransferRecord,
} from '../data/pakistanBanks';
import {
  BankEmblemCircle,
  PakPayLogo,
  ReceiptLineIcon,
  StarBadgeIcon,
} from './EasypaisaIcons';

interface SuccessScreenProps {
  transfer: TransferRecord;
  onClose: () => void;
  onViewReceipt: () => void;
}

const RAY_ANGLES = [15, 50, 90, 130, 165, 200, 240, 285, 325];

export const SuccessScreen: React.FC<SuccessScreenProps> = ({
  transfer,
  onClose,
  onViewReceipt,
}) => {
  const [shareToast, setShareToast] = useState<string | null>(null);

  const { integer, decimals } = formatAmountParts(transfer.amount);
  const displayAccount = formatAccountDisplay(transfer.accountNumber, transfer.maskAccount);
  const { dateStr, timeStr } = formatLiveDateTime(transfer.timestamp);
  const isPakPay = Boolean(transfer.bank.isPakPay);

  const handleShare = async () => {
    const shareText = [
      `PakPay Test Wallet - Simulated Transfer`,
      `Rs. ${integer}${decimals} Successfully Sent to ${transfer.receiverName}`,
      `Bank/Wallet: ${transfer.bank.name}`,
      `Account/Number: ${displayAccount}`,
      `Date & Time: ${dateStr}, ${timeStr}`,
      `Transaction ID: #${transfer.transactionId}`,
    ].join('\n');

    if (navigator.share) {
      try {
        await navigator.share({
          title: `PakPay Transfer - Rs. ${integer}${decimals}`,
          text: shareText,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(shareText);
      setShareToast('Transfer details copied to clipboard');
    } catch {
      setShareToast('Tap receipt icon to view or save');
    }
    setTimeout(() => setShareToast(null), 2400);
  };

  return (
    <div className="min-h-screen sm:min-h-[780px] w-full bg-gradient-to-b from-[#BCECD0] via-[#E5F7EC] to-[#FFFFFF] flex flex-col justify-between relative select-none">
      {/* Main Center Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 pt-12 pb-8 text-center">
        {/* Gold Coin Checkmark with Radiating Ticks */}
        <div className="relative w-36 h-36 flex items-center justify-center mb-6">
          {RAY_ANGLES.map((deg) => (
            <span
              key={deg}
              aria-hidden="true"
              className="absolute w-1 h-4 rounded-full bg-[#08B665]"
              style={{
                transform: `rotate(${deg}deg) translateY(-60px)`,
              }}
            />
          ))}
          <div
            className="w-24 h-24 rounded-full flex items-center justify-center shadow-md border border-[#C99E49]/40 animate-pop-in"
            style={{
              background:
                'radial-gradient(circle at 32% 28%, #F8E5B2 0%, #D9B15E 65%, #BA8F39 100%)',
            }}
          >
            <Check className="w-13 h-13 text-[#08B665] stroke-[3.8] drop-shadow-xs" />
          </div>
        </div>

        {/* Amount */}
        <div className="text-[34px] font-bold text-[#1E1E1E] tracking-tight tabular-nums leading-none">
          Rs. {integer}
          {decimals}
        </div>

        <p className="text-[15.5px] font-medium text-[#374151] mt-2">
          Successfully Sent to
        </p>

        <p className="text-[11.5px] font-semibold text-[#066B3B] mt-1">
          Simulated Transaction &middot; Test Mode
        </p>

        {/* Receiver Emblem */}
        <div className="mt-7 relative">
          <div className="w-16 h-16 rounded-full bg-white shadow-xs border border-slate-100 flex items-center justify-center">
            {isPakPay ? (
              <PakPayLogo className="w-10 h-10" />
            ) : (
              <BankEmblemCircle className="w-10 h-10" />
            )}
          </div>
          {!isPakPay && (
            <StarBadgeIcon className="w-5 h-5 absolute -bottom-0.5 -right-0.5" />
          )}
        </div>

        {/* Receiver Name, Bank, Number & Live Timestamp */}
        <div className="mt-3.5 space-y-0.5 max-w-full">
          <p className="text-[19px] font-bold text-[#1E1E1E] leading-snug break-words">
            {transfer.receiverName}
          </p>
          {!isPakPay && (
            <p className="text-[13.5px] font-medium text-[#374151] break-words">
              {transfer.bank.name}
            </p>
          )}
          <p className="text-[15px] text-[#262626] tabular-nums pt-0.5">
            {displayAccount}
          </p>
          <p className="text-[12px] text-[#6B7280] tabular-nums pt-1.5">
            {dateStr} &bull; {timeStr}
          </p>
        </div>
      </div>

      {/* Bottom Action Bar matching Screen 6 */}
      <div className="px-5 pb-8 pt-2 space-y-3">
        {shareToast && (
          <div className="text-center">
            <span className="inline-block px-4 py-2 rounded-xl bg-[#1E1E1E] text-white text-xs font-medium shadow-md">
              {shareToast}
            </span>
          </div>
        )}

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 h-12 rounded-full border-[1.5px] border-[#08B665] bg-white hover:bg-[#08B665]/5 text-[14.5px] font-semibold text-[#1E1E1E] active:scale-[0.99] transition-all"
          >
            Back to home
          </button>

          <button
            type="button"
            onClick={handleShare}
            aria-label="Share transfer"
            className="w-12 h-12 rounded-full border-[1.5px] border-[#08B665] bg-white hover:bg-[#08B665]/5 flex items-center justify-center text-[#1E1E1E] active:scale-95 transition-all shrink-0"
          >
            <Share2 className="w-5 h-5 stroke-[1.8]" />
          </button>

          <button
            type="button"
            onClick={onViewReceipt}
            aria-label="View transaction receipt"
            className="w-12 h-12 rounded-full border-[1.5px] border-[#08B665] bg-white hover:bg-[#08B665]/5 flex items-center justify-center text-[#1E1E1E] active:scale-95 transition-all shrink-0"
          >
            <ReceiptLineIcon className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
