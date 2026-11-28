import React, { useEffect, useState } from 'react';
import { Check, Download, Share2, X } from 'lucide-react';
import {
  formatAccountDisplay,
  formatAmountParts,
  formatLiveDateTime,
  TransferRecord,
} from '../data/pakistanBanks';

interface ReceiptModalProps {
  transfer: TransferRecord | null;
  onClose: () => void;
  onBackToHome: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  transfer,
  onClose,
  onBackToHome,
}) => {
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!transfer) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [transfer, onClose]);

  if (!transfer) return null;

  const { integer, decimals } = formatAmountParts(transfer.amount);
  const { fullDateStr, timeStr } = formatLiveDateTime(transfer.timestamp);
  const displayAccount = formatAccountDisplay(transfer.accountNumber, transfer.maskAccount);
  const cleanAcc = transfer.accountNumber.replace(/\s+/g, '');
  const ibanSuffix = cleanAcc.length >= 4 ? cleanAcc.slice(-4) : cleanAcc;
  const maskedRaastIban = `PK****************${ibanSuffix}`;

  const senderName = transfer.senderName || 'Muhammad Javid';
  const senderAccount = transfer.senderAccount || '03251450800';

  const handleShare = async () => {
    const text = [
      `PakPay Wallet (Test Mode)`,
      `Transaction ID: #${transfer.transactionId}`,
      `Date & Time: ${fullDateStr}, ${timeStr}`,
      `Sent to: ${transfer.receiverName} (${transfer.bank.name})`,
      `Account Number: ${displayAccount}`,
      `Sent by: ${senderName} (${senderAccount})`,
      `Total Amount: Rs. ${integer}${decimals}`,
    ].join('\n');

    if (navigator.share) {
      try {
        await navigator.share({
          title: `PakPay Receipt - Rs. ${integer}${decimals}`,
          text,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(text);
      setToast('Sample receipt copied to clipboard');
      setTimeout(() => setToast(null), 2200);
    } catch {
      setToast('Unable to copy receipt');
      setTimeout(() => setToast(null), 2200);
    }
  };

  const handleDownloadPng = () => {
    const canvas = document.createElement('canvas');
    const scale = 2;
    const width = 420;
    const height = 740;
    canvas.width = width * scale;
    canvas.height = height * scale;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.scale(scale, scale);

    // Mint backdrop matching screen
    ctx.fillStyle = '#DCF3E6';
    ctx.fillRect(0, 0, width, height);

    // Inner white receipt card
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(18, 22, width - 36, height - 44, 18);
    ctx.fill();

    // Gold coin emblem
    const cx = width / 2;
    const cy = 78;
    const grad = ctx.createRadialGradient(cx - 8, cy - 8, 4, cx, cy, 32);
    grad.addColorStop(0, '#F5DFA4');
    grad.addColorStop(1, '#CFA653');
    ctx.beginPath();
    ctx.arc(cx, cy, 30, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    // Green checkmark inside coin
    ctx.strokeStyle = '#08B665';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy);
    ctx.lineTo(cx - 3, cy + 9);
    ctx.lineTo(cx + 13, cy - 8);
    ctx.stroke();

    // Title & Status Label
    ctx.fillStyle = '#1E1E1E';
    ctx.font = '700 19px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Transaction Successful', cx, 134);

    ctx.fillStyle = '#52525B';
    ctx.font = '500 12.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Money has been sent  •  Simulated', cx, 155);

    const drawRow = (label: string, value: string, y: number, boldValue = false) => {
      ctx.textAlign = 'left';
      ctx.fillStyle = '#52525B';
      ctx.font = '500 12.5px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(label, 36, y);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#1E1E1E';
      ctx.font = `${boldValue ? '700' : '600'} 12.5px "Plus Jakarta Sans", sans-serif`;
      const clipped = value.length > 30 ? value.slice(0, 29) + '…' : value;
      ctx.fillText(clipped, width - 36, y);
    };

    const drawDivider = (y: number) => {
      ctx.strokeStyle = '#EAEAEA';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(36, y);
      ctx.lineTo(width - 36, y);
      ctx.stroke();
    };

    drawDivider(174);
    drawRow('Transaction ID', `#${transfer.transactionId}`, 202);
    drawRow('Date & Time', `${fullDateStr}, ${timeStr}`, 232);
    drawRow('Funding Source', 'PakPay Test Wallet', 262);
    drawDivider(284);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#1E1E1E';
    ctx.font = '700 13.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Sent to', 36, 312);

    drawRow('Name', transfer.receiverName, 342);
    drawRow('Bank / Wallet', transfer.bank.shortName, 372);
    drawRow('Raast IBAN', maskedRaastIban, 402);
    drawRow('Account Number', displayAccount, 432);
    drawDivider(454);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#1E1E1E';
    ctx.font = '700 13.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Sent by', 36, 482);

    drawRow('Name', senderName, 512);
    drawRow('Account Number', senderAccount, 542);
    drawDivider(564);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#1E1E1E';
    ctx.font = '700 13.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Charges', 36, 592);

    drawRow('Amount', `Rs. ${integer}${decimals}`, 620);
    drawRow('Fee', 'Rs. 0.00', 648);
    drawDivider(666);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#1E1E1E';
    ctx.font = '700 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Total Amount', 36, 694);
    ctx.textAlign = 'right';
    ctx.fillText(`Rs. ${integer}${decimals}`, width - 36, 694);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#6B7280';
    ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Paid via PakPay  •  Simulated Transaction', cx, 718);

    const link = document.createElement('a');
    link.download = `pakpay-receipt-${transfer.transactionId}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-gradient-to-b from-[#BDE8CF] via-[#D9F2E4] to-[#FFFFFF] flex flex-col justify-between overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-page-title"
    >
      {/* Top close affordance without UI Demo label */}
      <div className="w-full max-w-[430px] mx-auto px-4 pt-3 flex items-center justify-end">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close receipt"
          className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-[#1E563B] hover:bg-black/5 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main White Receipt Card */}
      <div className="w-full max-w-[430px] mx-auto px-4 pb-4 flex-1 flex flex-col justify-center">
        <div className="bg-white rounded-2xl shadow-sm border border-[#E6EFEA] px-5 pt-6 pb-5">
          {/* Gold Coin Check Emblem + Title */}
          <div className="flex flex-col items-center text-center pb-5 border-b border-[#EFEFEF]">
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center shadow-inner mb-3.5 border border-[#C99E49]/40"
              style={{
                background: 'radial-gradient(circle at 32% 28%, #F8E5B2 0%, #D9B15E 65%, #BA8F39 100%)',
              }}
            >
              <Check className="w-9 h-9 text-[#08B665] stroke-[3.5] drop-shadow-xs" />
            </div>
            <h2
              id="receipt-page-title"
              className="text-[20px] font-bold text-[#1E1E1E] tracking-tight"
            >
              Transaction Successful
            </h2>
            <p className="text-[13px] text-[#52525B] mt-0.5 text-center">
              Money has been sent
            </p>
            <p className="text-[11px] text-[#6B7280] mt-0.5 text-center">
              Simulated Transfer
            </p>
          </div>

          {/* Transaction Metadata */}
          <div className="py-4 space-y-3 text-[13.5px] border-b border-[#EFEFEF]">
            <div className="flex items-center justify-between gap-4">
              <span className="text-[#52525B]">Transaction ID</span>
              <span className="font-semibold text-[#1E1E1E] tabular-nums">
                #{transfer.transactionId}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-[#52525B]">Date &amp; Time</span>
              <span className="font-medium text-[#1E1E1E] tabular-nums text-right">
                {fullDateStr}, {timeStr}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-[#52525B]">Funding Source</span>
              <span className="font-medium text-[#1E1E1E] text-right">
                PakPay Test Wallet
              </span>
            </div>
          </div>

          {/* Sent to */}
          <div className="py-4 space-y-2.5 text-[13.5px] border-b border-[#EFEFEF]">
            <h3 className="text-[14px] font-bold text-[#1E1E1E] pb-0.5">Sent to</h3>
            <div className="flex items-center justify-between gap-4">
              <span className="text-[#52525B]">Name</span>
              <span className="font-medium text-[#1E1E1E] text-right">
                {transfer.receiverName}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-[#52525B]">Bank / Wallet</span>
              <span className="font-medium text-[#1E1E1E] text-right">
                {transfer.bank.name}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-[#52525B]">Raast IBAN</span>
              <span className="font-medium text-[#1E1E1E] tabular-nums text-right">
                {maskedRaastIban}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-[#52525B]">Account Number</span>
              <span className="font-medium text-[#1E1E1E] tabular-nums text-right">
                {displayAccount}
              </span>
            </div>
          </div>

          {/* Sent by */}
          <div className="py-4 space-y-2.5 text-[13.5px] border-b border-[#EFEFEF]">
            <h3 className="text-[14px] font-bold text-[#1E1E1E] pb-0.5">Sent by</h3>
            <div className="flex items-center justify-between gap-4">
              <span className="text-[#52525B]">Name</span>
              <span className="font-medium text-[#1E1E1E] text-right">{senderName}</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-[#52525B]">Account Number</span>
              <span className="font-medium text-[#1E1E1E] tabular-nums text-right">
                {senderAccount}
              </span>
            </div>
          </div>

          {/* Charges */}
          <div className="py-4 space-y-2.5 text-[13.5px] border-b border-[#EFEFEF]">
            <h3 className="text-[14px] font-bold text-[#1E1E1E] pb-0.5">Charges</h3>
            <div className="flex items-center justify-between gap-4">
              <span className="text-[#52525B]">Amount</span>
              <span className="font-medium text-[#1E1E1E] tabular-nums">
                Rs. {integer}
                {decimals}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-[#52525B]">Fee</span>
              <span className="font-medium text-[#1E1E1E] tabular-nums">Rs. 0.00</span>
            </div>
          </div>

          {/* Total Amount */}
          <div className="pt-4 pb-4 flex items-center justify-between gap-4 border-b border-[#EFEFEF]">
            <span className="text-[15px] font-bold text-[#1E1E1E]">Total Amount</span>
            <span className="text-[16px] font-bold text-[#1E1E1E] tabular-nums">
              Rs. {integer}
              {decimals}
            </span>
          </div>

          {/* Footer Brand Mark */}
          <div className="pt-4 flex items-center justify-center gap-1.5 text-[12px] text-[#52525B]">
            <span>Paid via</span>
            <span className="font-bold text-[#08B665]">PakPay</span>
            <span className="text-[11px] text-[#6B7280]">(Simulated)</span>
          </div>
        </div>
      </div>

      {/* Bottom Action Bar: Back to Home + Share + Download */}
      <div className="w-full max-w-[430px] mx-auto px-4 pb-6 pt-1 space-y-2">
        {toast && (
          <div className="text-center">
            <span className="inline-block px-3.5 py-1.5 rounded-lg bg-[#1E1E1E] text-white text-xs font-medium">
              {toast}
            </span>
          </div>
        )}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToHome}
            className="flex-1 h-12 rounded-full border-[1.5px] border-[#08B665] bg-white text-[14px] font-semibold text-[#1E1E1E] hover:bg-[#08B665]/5 active:scale-[0.99] transition-all"
          >
            Back to Home
          </button>
          <button
            type="button"
            onClick={handleShare}
            aria-label="Share receipt"
            className="w-12 h-12 rounded-full border-[1.5px] border-[#08B665] bg-white flex items-center justify-center text-[#1E1E1E] hover:bg-[#08B665]/5 active:scale-95 transition-all shrink-0"
          >
            <Share2 className="w-5 h-5 stroke-[1.8]" />
          </button>
          <button
            type="button"
            onClick={handleDownloadPng}
            aria-label="Download receipt image"
            className="w-12 h-12 rounded-full border-[1.5px] border-[#08B665] bg-white flex items-center justify-center text-[#1E1E1E] hover:bg-[#08B665]/5 active:scale-95 transition-all shrink-0"
          >
            <Download className="w-5 h-5 stroke-[1.8]" />
          </button>
        </div>
      </div>
    </div>
  );
};
