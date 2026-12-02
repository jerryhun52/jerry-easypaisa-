import React, { useEffect, useState } from 'react';
import { Check, ChevronRight, X } from 'lucide-react';
import {
  formatAccountDisplay,
  formatAmountParts,
  formatLiveDateTime,
  TransferRecord,
} from '../data/pakistanBanks';
import {
  BankEmblemCircle,
  BankMicroIcon,
  EasypaisaSmallLogo,
  ReceiptLineIcon,
  ShareNodesIcon,
  StarBadgeIcon,
  YellowInfoIcon,
} from './EasypaisaIcons';

interface SuccessScreenProps {
  transfer: TransferRecord;
  onClose: () => void;
  onViewReceipt: () => void;
}

export const SuccessScreen: React.FC<SuccessScreenProps> = ({
  transfer,
  onClose,
  onViewReceipt,
}) => {
  const [shareToast, setShareToast] = useState<string | null>(null);
  const [showConfetti, setShowConfetti] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShowConfetti(false), 900);
    return () => clearTimeout(timer);
  }, [transfer.id]);

  const { integer, decimals } = formatAmountParts(transfer.amount);
  const displayAccount = formatAccountDisplay(transfer.accountNumber, transfer.maskAccount);
  const { dateStr, timeStr } = formatLiveDateTime(transfer.timestamp);
  const isEasypaisa = Boolean(transfer.bank.isEasypaisa);
  const isWallet = transfer.bank.category === 'wallet';
  const initialLetter =
    transfer.receiverName.trim().charAt(0).toUpperCase() ||
    transfer.bank.shortName.charAt(0).toUpperCase() ||
    'P';

  const handleShare = async () => {
    const shareText = [
      `Rs. ${integer}${decimals} Successfully Sent${
        transfer.receiverName ? ` to ${transfer.receiverName}` : ''
      }`,
      `Bank/Wallet: ${transfer.bank.name}`,
      displayAccount ? `Account/Number: ${displayAccount}` : '',
      `Date & Time: ${dateStr}, ${timeStr}`,
      `Transaction ID: ${transfer.transactionId}`,
    ]
      .filter(Boolean)
      .join('\n');

    if (navigator.share) {
      try {
        await navigator.share({
          title: `Transfer Receipt - Rs. ${integer}${decimals}`,
          text: shareText,
        });
        return;
      } catch {
        // User cancelled or share failed; fall back to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(shareText);
      setShareToast('Receipt details copied to clipboard');
    } catch {
      setShareToast('Receipt ready — tap View Receipt to save image');
    }
    setTimeout(() => setShareToast(null), 2600);
  };

  return (
    <div className="min-h-screen md:min-h-[780px] w-full bg-white flex flex-col justify-between relative select-none">
      {/* Top Bar with Close Button */}
      <div className="flex items-center justify-end px-4 pt-4">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close confirmation and start new transfer"
          className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-full text-[#9E9E9E] hover:text-[#1E1E1E] hover:bg-slate-100 active:scale-95 transition-all"
        >
          <X className="w-8 h-8 stroke-[1.6]" />
        </button>
      </div>

      {/* Center Confirmation Content */}
      <div className="flex-1 flex flex-col items-center pt-6 pb-8">
        {/* Green Checkmark Emblem with Celebration Burst */}
        <div className="relative flex items-center justify-center w-28 h-28 mb-6">
          {showConfetti && (
            <div className="absolute inset-0 pointer-events-none animate-confetti-fade">
              <span className="absolute top-1 left-6 w-2.5 h-2.5 rounded-xs bg-[#6366F1] rotate-12" />
              <span className="absolute top-2 right-5 w-2.5 h-2.5 rounded-full bg-[#08B665]" />
              <span className="absolute top-11 left-1 w-2.5 h-2 rounded-xs bg-[#FACC15] -rotate-12" />
              <span className="absolute top-10 right-1 w-2.5 h-2.5 rounded-xs bg-[#EF4444] rotate-45" />
              <span className="absolute bottom-2 left-7 w-2.5 h-2.5 rounded-xs bg-[#0EA5E9] rotate-12" />
              <span className="absolute bottom-3 right-6 w-2 h-2.5 rounded-full bg-[#F97316]" />
            </div>
          )}
          <div className="w-[88px] h-[88px] rounded-full bg-[#08B665] flex items-center justify-center shadow-xs animate-pop-in">
            <Check className="w-12 h-12 text-white stroke-[3.2]" />
          </div>
        </div>

        {/* Amount Display matching screenshot typography */}
        <div className="flex items-baseline justify-center tabular-nums px-4">
          <span className="text-[22px] font-semibold text-[#1E1E1E] self-start mt-1.5 mr-1 leading-none">
            Rs.
          </span>
          <span className="text-[52px] font-semibold text-[#1E1E1E] tracking-[-0.025em] leading-none">
            {integer}
          </span>
          <span className="text-[25px] font-normal text-[#1E1E1E] leading-none ml-0.5">
            {decimals}
          </span>
        </div>

        {/* Status Text */}
        <p className="text-[19px] font-semibold text-[#1E1E1E] mt-3.5">
          Successfully Sent to
        </p>

        {/* Receiver Circle Emblem */}
        <div className="mt-6 relative">
          <div className="w-[88px] h-[88px] rounded-full border-[1.6px] border-[#08B665] bg-white flex items-center justify-center">
            {isEasypaisa ? (
              <span className="text-[28px] font-medium text-[#1E1E1E] leading-none">
                {initialLetter}
              </span>
            ) : (
              <BankEmblemCircle className="w-14 h-14" />
            )}
          </div>
          {!isEasypaisa && (
            <StarBadgeIcon className="w-6 h-6 absolute -bottom-0.5 -right-0.5" />
          )}
        </div>

        {/* Receiver Details */}
        <div className="mt-4 px-6 text-center max-w-full">
          {transfer.receiverName && (
            <p className="text-[17px] font-medium text-[#1E1E1E] leading-snug break-words">
              {transfer.receiverName}
            </p>
          )}

          {!isEasypaisa && (
            <p className="text-[16px] font-normal text-[#1E1E1E] mt-1 leading-snug break-words">
              {transfer.bank.name}
            </p>
          )}

          {displayAccount && (
            <div className="mt-1.5 flex items-center justify-center gap-2">
              {isEasypaisa ? (
                <EasypaisaSmallLogo className="w-[19px] h-[19px] shrink-0" />
              ) : (
                <BankMicroIcon className="w-[19px] h-[19px] shrink-0" />
              )}
              <span className="text-[16px] font-normal text-[#262626] tabular-nums tracking-tight">
                {displayAccount}
              </span>
            </div>
          )}

          {/* Live Date & Time */}
          <p className="mt-2.5 text-[13.5px] font-normal text-[#6B7280] tabular-nums">
            {dateStr} &bull; {timeStr}
          </p>
        </div>

        {/* Important Details Section (shown for Banks and non-Easypaisa Wallets) */}
        {!isEasypaisa && (
          <div className="w-full mt-8">
            <p className="px-5 pb-3 text-[15.5px] font-semibold text-[#1E1E1E]">
              Important Details for you
            </p>
            <div className="border-t border-[#F1F1F1] bg-[#FAFAFA]/70 px-5 py-4 flex items-start gap-3.5">
              <YellowInfoIcon className="w-6 h-6 shrink-0 mt-0.5" />
              <p className="text-[14px] leading-[1.45] text-[#262626]">
                Money has been sent from Easypaisa to receiver&apos;s{' '}
                {isWallet ? 'wallet' : 'bank'} account. To confirm check with the receiver
              </p>
            </div>
          </div>
        )}

        {/* Action List Rows (View Receipt & Share) */}
        <div className={`w-full ${isEasypaisa ? 'mt-10' : 'mt-2'} border-t border-b border-[#EAEAEA] divide-y divide-[#EAEAEA]`}>
          <button
            type="button"
            onClick={onViewReceipt}
            className="w-full min-h-[62px] px-5 py-4 flex items-center justify-between hover:bg-slate-50 active:bg-slate-100 transition-colors text-left"
          >
            <span className="flex items-center gap-4">
              <ReceiptLineIcon className="w-[22px] h-[22px] shrink-0" />
              <span className="text-[16px] font-medium text-[#1E1E1E]">View Receipt</span>
            </span>
            <ChevronRight className="w-5 h-5 text-[#1E1E1E] stroke-[1.8]" />
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="w-full min-h-[62px] px-5 py-4 flex items-center justify-between hover:bg-slate-50 active:bg-slate-100 transition-colors text-left"
          >
            <span className="flex items-center gap-4">
              <ShareNodesIcon className="w-[22px] h-[22px] shrink-0" />
              <span className="text-[16px] font-medium text-[#1E1E1E]">Share</span>
            </span>
            <ChevronRight className="w-5 h-5 text-[#1E1E1E] stroke-[1.8]" />
          </button>
        </div>
      </div>

      {/* Bottom Safe Spacer + Toast */}
      <div className="px-5 pb-6 pt-2 flex justify-center">
        {shareToast && (
          <div className="px-4 py-2.5 rounded-xl bg-[#1E1E1E] text-white text-xs font-medium shadow-lg">
            {shareToast}
          </div>
        )}
      </div>
    </div>
  );
};
