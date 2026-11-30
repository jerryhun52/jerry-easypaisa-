import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  CreditCard,
  Eye,
  EyeOff,
  QrCode,
  Search,
  User,
} from 'lucide-react';
import {
  CATEGORY_LABELS,
  formatAmountParts,
  formatLiveDateTime,
  PAKISTAN_BANKS,
  PakistanBank,
  PAKPAY_WALLET,
  TransferChannel,
  TransferRecord,
} from '../data/pakistanBanks';
import { ParsedQrPayment } from '../utils/qrParser';
import { BankSelectorModal } from './BankSelectorModal';
import { QrScannerModal } from './QrScannerModal';

interface TransferScreenProps {
  channel: TransferChannel;
  initialBank: PakistanBank;
  initialName?: string;
  initialNumber?: string;
  initialMask?: boolean;
  history: TransferRecord[];
  onBack: () => void;
  onContinue: (data: {
    receiverName: string;
    accountNumber: string;
    bank: PakistanBank;
    maskAccount: boolean;
  }) => void;
  onOpenHistoryTransfer: (record: TransferRecord) => void;
}

const DEFAULT_FAVOURITES = [
  { name: 'Samreem Bibi', number: '03001234567', initials: 'SB' },
  { name: 'Ehsan Khan', number: '03129876543', initials: 'EK' },
  { name: 'Muhammad Tahir', number: '03155462965', initials: 'MT' },
];

const CHANNEL_TITLES: Record<TransferChannel, string> = {
  pakpay: 'PakPay Transfer',
  bank: 'Bank Transfer',
  wallet: 'Wallet Transfer',
  raast: 'Raast Transfer',
  cnic: 'CNIC Transfer',
};

export const TransferScreen: React.FC<TransferScreenProps> = ({
  channel,
  initialBank,
  initialName = '',
  initialNumber = '',
  initialMask = false,
  history,
  onBack,
  onContinue,
  onOpenHistoryTransfer,
}) => {
  const [activeTab, setActiveTab] = useState<'send' | 'history'>('send');
  const [modeToggle, setModeToggle] = useState<'mobile' | 'digital'>('mobile');
  const [accountNumber, setAccountNumber] = useState(initialNumber);
  const [receiverName, setReceiverName] = useState(initialName);
  const [selectedBank, setSelectedBank] = useState<PakistanBank>(
    channel === 'pakpay'
      ? PAKPAY_WALLET
      : channel === 'bank' && initialBank.isPakPay
        ? PAKISTAN_BANKS.find((b) => b.category === 'commercial') || PAKISTAN_BANKS[0]
        : initialBank
  );
  const [maskAccount, setMaskAccount] = useState(initialMask);
  const [isBankModalOpen, setIsBankModalOpen] = useState(false);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [helpText, setHelpText] = useState<string | null>(null);

  const showBankPicker = channel === 'bank' || channel === 'wallet' || channel === 'raast';

  const favourites = React.useMemo(() => {
    const fromHistory = history.slice(0, 4).map((h) => {
      const parts = h.receiverName.trim().split(/\s+/);
      const initials =
        parts.length >= 2
          ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
          : h.receiverName.slice(0, 2).toUpperCase();
      return {
        name: h.receiverName,
        number: h.accountNumber,
        initials: initials || 'R',
        bank: h.bank,
      };
    });

    const merged = [...fromHistory];
    DEFAULT_FAVOURITES.forEach((fav) => {
      if (!merged.some((m) => m.number === fav.number)) {
        merged.push({ ...fav, bank: PAKPAY_WALLET });
      }
    });
    return merged.slice(0, 5);
  }, [history]);

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accountNumber.trim()) {
      setError('Please enter receiver account or mobile number.');
      return;
    }
    if (!receiverName.trim()) {
      setError('Please enter the receiver name.');
      return;
    }
    onContinue({
      receiverName: receiverName.trim(),
      accountNumber: accountNumber.trim(),
      bank: selectedBank,
      maskAccount,
    });
  };

  const handleQrScanned = (parsed: ParsedQrPayment) => {
    if (parsed.accountNumber) setAccountNumber(parsed.accountNumber);
    if (parsed.receiverName) setReceiverName(parsed.receiverName);
    if (parsed.bank) setSelectedBank(parsed.bank);
    setError(null);
  };

  return (
    <div className="min-h-screen sm:min-h-[780px] bg-white flex flex-col">
      {/* Header */}
      <div className="px-4 pt-4 pb-2 flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to home"
          className="w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center text-[#1A1A1A] hover:bg-slate-50 active:scale-95 transition-all"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => {
            setHelpText('Enter receiver number and name, or tap a favourite contact to prefill.');
            setTimeout(() => setHelpText(null), 3200);
          }}
          className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-[#1A1A1A] hover:bg-slate-50"
        >
          Help
        </button>
      </div>

      {/* Screen Title */}
      <div className="px-4 pt-2 pb-3">
        <h1 className="text-[26px] font-bold text-[#222222] tracking-tight">
          {CHANNEL_TITLES[channel]}
        </h1>
      </div>

      {helpText && (
        <div className="mx-4 mb-2 px-3.5 py-2.5 rounded-xl bg-[#08B665]/10 text-xs font-medium text-[#066B3B]">
          {helpText}
        </div>
      )}

      {/* Underline Tabs: Send Money | History */}
      <div className="grid grid-cols-2 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setActiveTab('send')}
          className={`py-3 text-[14px] font-semibold transition-colors border-b-2 ${
            activeTab === 'send'
              ? 'border-[#08B665] text-[#1A1A1A]'
              : 'border-transparent text-slate-500'
          }`}
        >
          Send Money
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('history')}
          className={`py-3 text-[14px] font-semibold transition-colors border-b-2 ${
            activeTab === 'history'
              ? 'border-[#08B665] text-[#1A1A1A]'
              : 'border-transparent text-slate-500'
          }`}
        >
          History
        </button>
      </div>

      {activeTab === 'send' ? (
        <form onSubmit={handleNext} className="flex-1 flex flex-col justify-between p-4 space-y-5">
          <div className="space-y-5">
            {/* Favourites Row */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[13.5px] font-bold text-[#1A1A1A]">
                  My PakPay Favourites
                </span>
                <span className="text-[12.5px] font-semibold text-[#1A1A1A]">
                  Quick Pick
                </span>
              </div>
              <div className="flex items-start gap-4 overflow-x-auto pb-1 no-scrollbar">
                {favourites.map((fav) => (
                  <button
                    key={`${fav.name}-${fav.number}`}
                    type="button"
                    onClick={() => {
                      setAccountNumber(fav.number);
                      setReceiverName(fav.name);
                      if (fav.bank && !showBankPicker) {
                        setSelectedBank(PAKPAY_WALLET);
                      } else if (fav.bank && showBankPicker) {
                        setSelectedBank(fav.bank);
                      }
                      setError(null);
                    }}
                    className="flex flex-col items-center gap-1.5 w-[64px] shrink-0 group"
                  >
                    <div className="w-14 h-14 rounded-full bg-[#F7F8FA] border border-slate-200/80 group-hover:border-[#08B665] flex items-center justify-center text-[15px] font-medium text-[#1A1A1A] transition-colors">
                      {fav.initials}
                    </div>
                    <span className="text-[11px] text-[#374151] text-center leading-tight line-clamp-2">
                      {fav.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Bank / Wallet Picker (shown for Bank, Wallet, or Raast) */}
            {showBankPicker && (
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Select Pakistani Bank or Wallet
                </label>
                <button
                  type="button"
                  onClick={() => setIsBankModalOpen(true)}
                  className="w-full min-h-[54px] px-3.5 py-2 rounded-2xl border border-slate-200 bg-white hover:border-[#08B665] flex items-center justify-between gap-3 text-left transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 text-white text-xs font-bold"
                      style={{ backgroundColor: selectedBank.brandColor }}
                    >
                      {selectedBank.code}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#1A1A1A] truncate">
                        {selectedBank.name}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {CATEGORY_LABELS[selectedBank.category]} &middot; Tap to change
                      </p>
                    </div>
                  </div>
                  <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              </div>
            )}

            {/* Segmented Toggle: Mobile No. | Digital Account No. */}
            <div className="p-1 rounded-xl border border-slate-200 bg-white grid grid-cols-2 gap-1">
              <button
                type="button"
                onClick={() => setModeToggle('mobile')}
                className={`h-10 rounded-lg text-[13px] font-medium flex items-center justify-center gap-1.5 transition-colors ${
                  modeToggle === 'mobile'
                    ? 'bg-[#C8EAD5] text-[#1A1A1A] font-semibold'
                    : 'text-[#374151] hover:bg-slate-50'
                }`}
              >
                <User className="w-4 h-4" />
                <span>{channel === 'cnic' ? 'CNIC Number' : 'Mobile No.'}</span>
              </button>
              <button
                type="button"
                onClick={() => setModeToggle('digital')}
                className={`h-10 rounded-lg text-[13px] font-medium flex items-center justify-center gap-1.5 transition-colors ${
                  modeToggle === 'digital'
                    ? 'bg-[#C8EAD5] text-[#1A1A1A] font-semibold'
                    : 'text-[#374151] hover:bg-slate-50'
                }`}
              >
                <CreditCard className="w-4 h-4" />
                <span>
                  {channel === 'raast' || channel === 'bank'
                    ? 'IBAN / Account No.'
                    : 'Digital Account No.'}
                </span>
              </button>
            </div>

            {/* Receiver Number Input Pill */}
            <div className="space-y-3">
              <div className="h-13 rounded-full border border-slate-200 bg-white px-4 flex items-center gap-2.5 focus-within:border-[#08B665] transition-colors">
                <Search className="w-5 h-5 text-[#1A1A1A] shrink-0 stroke-[1.6]" />
                <input
                  type="text"
                  value={accountNumber}
                  onChange={(e) => {
                    setAccountNumber(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder={
                    channel === 'cnic'
                      ? 'Enter Receiver CNIC (e.g. 35202-1234567-1)'
                      : modeToggle === 'mobile'
                        ? 'Enter or Select Receiver Number'
                        : 'Enter Account No. or Raast IBAN'
                  }
                  className="w-full bg-transparent text-[14px] text-[#1A1A1A] tabular-nums placeholder:text-slate-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setIsQrModalOpen(true)}
                  aria-label="Scan payment QR"
                  className="p-1.5 rounded-full text-[#08B665] hover:bg-[#08B665]/10 shrink-0"
                >
                  <QrCode className="w-5 h-5" />
                </button>
              </div>

              {/* Extra Receiver Name Input Field right underneath as requested */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between px-1">
                  <label
                    htmlFor="receiver-name-step"
                    className="text-xs font-semibold text-slate-600"
                  >
                    Receiver Name
                  </label>
                  {showBankPicker && (
                    <button
                      type="button"
                      onClick={() => setMaskAccount((prev) => !prev)}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-[#08B665]"
                    >
                      {maskAccount ? (
                        <EyeOff className="w-3.5 h-3.5" />
                      ) : (
                        <Eye className="w-3.5 h-3.5" />
                      )}
                      <span>{maskAccount ? 'Masked on receipt' : 'Full number'}</span>
                    </button>
                  )}
                </div>
                <div className="h-12 rounded-2xl border border-slate-200 bg-[#FAFAFA] px-4 flex items-center gap-2.5 focus-within:border-[#08B665] focus-within:bg-white transition-colors">
                  <User className="w-4 h-4 text-slate-400 shrink-0" />
                  <input
                    id="receiver-name-step"
                    type="text"
                    value={receiverName}
                    onChange={(e) => {
                      setReceiverName(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="Enter Receiver Name (e.g. Muhammad Tahir)"
                    className="w-full bg-transparent text-[14px] text-[#1A1A1A] placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="px-4 py-2.5 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700"
              >
                {error}
              </div>
            )}
          </div>

          {/* Bottom Next CTA */}
          <div className="pt-4 pb-2">
            <button
              type="submit"
              className={`w-full h-12 rounded-full text-[15px] font-semibold transition-all ${
                accountNumber.trim() && receiverName.trim()
                  ? 'bg-[#08B665] hover:bg-[#079E57] text-white shadow-xs active:scale-[0.99]'
                  : 'bg-[#9E9E9E] text-white'
              }`}
            >
              Next
            </button>
          </div>
        </form>
      ) : (
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
          {history.length === 0 ? (
            <div className="py-16 px-6 text-center text-xs text-slate-500">
              No past transfers yet.
            </div>
          ) : (
            history.map((item) => {
              const { integer, decimals } = formatAmountParts(item.amount);
              const dt = formatLiveDateTime(item.timestamp);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onOpenHistoryTransfer(item)}
                  className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50 text-left"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#1A1A1A]">{item.receiverName}</p>
                    <p className="text-xs text-slate-500">
                      {item.bank.shortName} &middot; {dt.dateStr}
                    </p>
                  </div>
                  <p className="text-sm font-bold text-[#1A1A1A] tabular-nums">
                    Rs. {integer}
                    {decimals}
                  </p>
                </button>
              );
            })
          )}
        </div>
      )}

      <BankSelectorModal
        isOpen={isBankModalOpen}
        selectedBankId={selectedBank.id}
        onSelect={(bank) => {
          setSelectedBank(bank);
          setError(null);
        }}
        onClose={() => setIsBankModalOpen(false)}
      />

      <QrScannerModal
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
        onScanSuccess={handleQrScanned}
      />
    </div>
  );
};
