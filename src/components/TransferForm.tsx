import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Building2,
  ChevronDown,
  Clock,
  Download,
  Eye,
  EyeOff,
  History,
  QrCode,
  Trash2,
  User,
  Wallet,
} from 'lucide-react';
import {
  CATEGORY_LABELS,
  formatAccountDisplay,
  formatAmountParts,
  formatLiveDateTime,
  PAKISTAN_BANKS,
  PakistanBank,
  TransferRecord,
} from '../data/pakistanBanks';
import { ParsedQrPayment } from '../utils/qrParser';
import { BankSelectorModal } from './BankSelectorModal';
import { EasypaisaSmallLogo } from './EasypaisaIcons';
import { QrScannerModal } from './QrScannerModal';

interface TransferFormProps {
  history: TransferRecord[];
  onSend: (payload: {
    amount: number;
    receiverName: string;
    accountNumber: string;
    maskAccount: boolean;
    bank: PakistanBank;
  }) => void;
  onOpenHistoryTransfer: (record: TransferRecord) => void;
  onClearHistory: () => void;
}

const QUICK_AMOUNTS = [1000, 5000, 10000, 18000, 25000];

export const TransferForm: React.FC<TransferFormProps> = ({
  history,
  onSend,
  onOpenHistoryTransfer,
  onClearHistory,
}) => {
  const [amountInput, setAmountInput] = useState('0');
  const amountInputRef = useRef<HTMLInputElement | null>(null);
  const [receiverName, setReceiverName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [selectedBank, setSelectedBank] = useState<PakistanBank>(PAKISTAN_BANKS[0]);
  const [maskAccount, setMaskAccount] = useState(false);
  const [isBankModalOpen, setIsBankModalOpen] = useState(false);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [qrNotice, setQrNotice] = useState<string | null>(null);
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nowIso, setNowIso] = useState(() => new Date().toISOString());
  const [mobileTab, setMobileTab] = useState<'send' | 'history'>('send');

  useEffect(() => {
    const interval = setInterval(() => {
      setNowIso(new Date().toISOString());
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  const parsedAmount = Number(amountInput.replace(/,/g, ''));
  const { integer: previewInt, decimals: previewDec } = formatAmountParts(
    Number.isFinite(parsedAmount) && parsedAmount > 0 ? parsedAmount : 0
  );
  const { dateStr, timeStr } = formatLiveDateTime(nowIso);

  const handleAmountChange = (val: string) => {
    let cleaned = val.replace(/[^0-9.]/g, '');
    const parts = cleaned.split('.');
    if (parts.length > 2) return;
    if (parts[1] && parts[1].length > 2) return;
    if (cleaned.length > 1 && cleaned.startsWith('0') && !cleaned.startsWith('0.')) {
      cleaned = cleaned.replace(/^0+/, '') || '0';
    }
    setAmountInput(cleaned);
    if (error) setError(null);
  };

  const handleBankSelect = (bank: PakistanBank) => {
    setSelectedBank(bank);
    // Automatically default masking off for mobile wallets, optional for banks
    if (bank.isEasypaisa) {
      setMaskAccount(false);
    }
    if (error) setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(amountInput.replace(/,/g, ''));
    if (!amountInput.trim() || !Number.isFinite(numeric) || numeric <= 0) {
      setError('Please enter an amount greater than Rs. 0 before sending.');
      amountInputRef.current?.focus();
      return;
    }

    onSend({
      amount: numeric,
      receiverName: receiverName.trim(),
      accountNumber: accountNumber.trim(),
      maskAccount,
      bank: selectedBank,
    });
  };

  const handlePrefill = (record: TransferRecord) => {
    setAmountInput(String(record.amount));
    setReceiverName(record.receiverName);
    setAccountNumber(record.accountNumber);
    setSelectedBank(record.bank);
    setMaskAccount(record.maskAccount);
    setMobileTab('send');
  };

  const handleQrScanned = (parsed: ParsedQrPayment) => {
    if (parsed.receiverName) setReceiverName(parsed.receiverName);
    if (parsed.accountNumber) setAccountNumber(parsed.accountNumber);
    if (parsed.amount) setAmountInput(parsed.amount);
    if (parsed.bank) setSelectedBank(parsed.bank);
    setError(null);
    const detectedParts: string[] = [];
    if (parsed.receiverName) detectedParts.push('Name');
    if (parsed.accountNumber) detectedParts.push('Account');
    if (parsed.bank) detectedParts.push(parsed.bank.shortName);
    if (parsed.amount) detectedParts.push(`Rs. ${parsed.amount}`);
    setQrNotice(
      detectedParts.length > 0
        ? `QR scanned: ${detectedParts.join(' · ')}`
        : `QR read: ${parsed.rawText.slice(0, 50)}`
    );
    setTimeout(() => setQrNotice(null), 4000);
  };

  const isOfflineStandalone =
    typeof window !== 'undefined' &&
    (window.location.protocol === 'file:' ||
      Boolean((window as unknown as { __PAKPAY_SINGLEFILE__?: boolean }).__PAKPAY_SINGLEFILE__));

  const handleDownloadOfflineHtml = async () => {
    setIsExporting(true);
    setExportStatus(null);
    try {
      const response = await fetch('/pakpay-app.html', { credentials: 'same-origin' });
      const htmlText = await response.text();
      if (!response.ok || !htmlText.includes('__PAKPAY_SINGLEFILE__')) {
        setExportStatus('Could not fetch bundle. Use AI Studio Export menu at top-right.');
        return;
      }
      const blob = new Blob([htmlText], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'pakpay-app.html';
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setExportStatus('Downloaded pakpay-app.html — open it directly in Chrome.');
    } catch {
      setExportStatus('Download failed. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7F6] flex flex-col">
      {/* Compact Sticky Top Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <EasypaisaSmallLogo className="w-6 h-6 shrink-0" />
            <span className="text-base font-bold tracking-tight text-[#1A1A1A] whitespace-nowrap">
              PakPay Transfer
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500 tabular-nums">
              <Clock className="w-3.5 h-3.5 text-[#00A859]" />
              <span>{dateStr}</span>
              <span aria-hidden="true">&middot;</span>
              <span>{timeStr}</span>
            </div>

            {/* Mobile Tab Switcher */}
            <div className="flex lg:hidden items-center gap-1 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setMobileTab('send')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  mobileTab === 'send'
                    ? 'bg-white text-[#1A1A1A] shadow-xs'
                    : 'text-slate-600'
                }`}
              >
                Send
              </button>
              <button
                type="button"
                onClick={() => setMobileTab('history')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  mobileTab === 'history'
                    ? 'bg-white text-[#1A1A1A] shadow-xs'
                    : 'text-slate-600'
                }`}
              >
                History{history.length > 0 ? ` (${history.length})` : ''}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-5 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left / Primary Column: Transfer Form */}
          <section
            className={`lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden ${
              mobileTab === 'history' ? 'hidden lg:block' : 'block'
            }`}
          >
            <div className="px-5 sm:px-6 pt-5 pb-4 border-b border-slate-100 flex items-center justify-between gap-3">
              <div>
                <h1 className="text-lg font-bold text-[#1A1A1A]">Send Money</h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  Instant transfer to any Pakistani bank or mobile wallet
                </p>
              </div>
              <span className="text-xs text-slate-500 tabular-nums sm:hidden">
                {timeStr}
              </span>
            </div>

            <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5">
              {/* Amount Field */}
              <div className="rounded-2xl bg-[#F8FAF9] border border-slate-200/80 p-4">
                <label
                  htmlFor="transfer-amount"
                  className="block text-xs font-semibold text-slate-600 mb-2"
                >
                  Enter Amount (PKR)
                </label>
                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-bold text-[#1A1A1A]">Rs.</span>
                  <input
                    ref={amountInputRef}
                    id="transfer-amount"
                    type="text"
                    inputMode="decimal"
                    value={amountInput}
                    onFocus={() => {
                      if (amountInput === '0') setAmountInput('');
                    }}
                    onBlur={() => {
                      if (!amountInput.trim()) setAmountInput('0');
                    }}
                    onChange={(e) => handleAmountChange(e.target.value)}
                    placeholder="0"
                    className="w-full bg-transparent text-4xl font-bold text-[#1A1A1A] tabular-nums placeholder:text-slate-300 focus:outline-none"
                  />
                </div>
                <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                  <span className="tabular-nums">
                    Formatted: Rs. {previewInt}
                    {previewDec}
                  </span>
                  <span className="text-[#00A859] font-medium">Fee: Rs. 0.00</span>
                </div>

                {/* Quick Amount Buttons */}
                <div className="mt-3 pt-3 border-t border-slate-200/70 flex items-center gap-2 overflow-x-auto pb-0.5">
                  {QUICK_AMOUNTS.map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => {
                        setAmountInput(String(amt));
                        if (error) setError(null);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                        parsedAmount === amt
                          ? 'bg-[#00A859] text-white'
                          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      Rs. {amt.toLocaleString('en-US')}
                    </button>
                  ))}
                </div>
              </div>

              {/* Bank / Wallet Selector Trigger */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Receiver Bank or Mobile Wallet
                </label>
                <button
                  type="button"
                  onClick={() => setIsBankModalOpen(true)}
                  className="w-full min-h-[58px] px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:border-[#00A859] focus:outline-none focus:ring-2 focus:ring-[#00A859]/15 flex items-center justify-between gap-3 text-left transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 text-white text-xs font-bold"
                      style={{ backgroundColor: selectedBank.brandColor }}
                    >
                      {selectedBank.code}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#1A1A1A] truncate">
                        {selectedBank.name}
                      </div>
                      <div className="text-xs text-slate-500">
                        {CATEGORY_LABELS[selectedBank.category]} &middot; Tap to change
                      </div>
                    </div>
                  </div>
                  <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />
                </button>
              </div>

              {/* Receiver Name */}
              <div>
                <label
                  htmlFor="receiver-name"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Receiver Name <span className="font-normal text-slate-400">(Optional)</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="receiver-name"
                    type="text"
                    value={receiverName}
                    onChange={(e) => {
                      setReceiverName(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="e.g. Farzana or KUMAIL ABASS"
                    className="w-full h-13 pl-10 pr-4 rounded-xl border border-slate-200 bg-white text-[15px] text-[#1A1A1A] placeholder:text-slate-400 focus:outline-none focus:border-[#00A859] focus:ring-2 focus:ring-[#00A859]/15"
                  />
                </div>
              </div>

              {/* Receiver Account / Mobile Number */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="account-number"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    {selectedBank.category === 'wallet'
                      ? 'Mobile / Wallet Number'
                      : 'Account Number / IBAN'}{' '}
                    <span className="font-normal text-slate-400">(Optional)</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setMaskAccount((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-[#00A859]"
                  >
                    {maskAccount ? (
                      <EyeOff className="w-3.5 h-3.5" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" />
                    )}
                    <span>{maskAccount ? 'Masked on receipt' : 'Full number shown'}</span>
                  </button>
                </div>
                <div className="relative">
                  {selectedBank.category === 'wallet' ? (
                    <Wallet className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  ) : (
                    <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  )}
                  <input
                    id="account-number"
                    type="text"
                    value={accountNumber}
                    onChange={(e) => {
                      setAccountNumber(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder={
                      selectedBank.category === 'wallet'
                        ? 'e.g. 03001234567 or 91414140'
                        : 'e.g. 1100123456789001'
                    }
                    className="w-full h-13 pl-10 pr-4 rounded-xl border border-slate-200 bg-white text-[15px] text-[#1A1A1A] tabular-nums placeholder:text-slate-400 focus:outline-none focus:border-[#00A859] focus:ring-2 focus:ring-[#00A859]/15"
                  />
                </div>
                {maskAccount && accountNumber.trim().length > 6 && (
                  <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
                    Preview: {formatAccountDisplay(accountNumber, true)}
                  </p>
                )}
              </div>

              {/* QR Scanned Feedback */}
              {qrNotice && (
                <div className="px-4 py-2.5 rounded-xl bg-[#00A859]/10 border border-[#00A859]/25 text-xs font-medium text-[#066B3B]">
                  {qrNotice}
                </div>
              )}

              {/* Validation Error */}
              {error && (
                <div
                  role="alert"
                  className="px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700"
                >
                  {error}
                </div>
              )}

              {/* Primary Send & QR Scanner Row */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsQrModalOpen(true)}
                  aria-label="Scan payment QR code"
                  className="h-14 px-4 rounded-xl border border-[#00A859] bg-white hover:bg-[#00A859]/5 active:scale-[0.99] text-[#00A859] text-[15px] font-bold flex items-center justify-center gap-2 shrink-0 transition-all"
                >
                  <QrCode className="w-5 h-5" />
                  <span>Scan QR</span>
                </button>
                <button
                  type="submit"
                  className="flex-1 h-14 rounded-xl bg-[#00A859] hover:bg-[#00944E] active:scale-[0.99] text-white text-base font-bold flex items-center justify-center gap-2 shadow-sm transition-all"
                >
                  <span>Send Now</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          </section>

          {/* Right Column: Recent Transfers & Quick Access */}
          <aside
            className={`lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden ${
              mobileTab === 'send' ? 'hidden lg:block' : 'block'
            }`}
          >
            <div className="px-5 pt-5 pb-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-[#00A859]" />
                <h2 className="text-sm font-bold text-[#1A1A1A]">Recent Transfers</h2>
              </div>
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={onClearHistory}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-red-600 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
              )}
            </div>

            {history.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <p className="text-sm font-semibold text-slate-700">No transfers yet</p>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed max-w-xs mx-auto">
                  Fill in the amount, receiver name, number, and select any Pakistani bank or
                  wallet to generate your confirmation screen.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 max-h-[540px] overflow-y-auto">
                {history.map((item) => {
                  const { integer, decimals } = formatAmountParts(item.amount);
                  const dt = formatLiveDateTime(item.timestamp);
                  return (
                    <div key={item.id} className="px-5 py-3.5 hover:bg-slate-50 transition-colors">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 text-white text-[11px] font-bold"
                            style={{ backgroundColor: item.bank.brandColor }}
                          >
                            {item.bank.code}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[#1A1A1A] truncate">
                              {item.receiverName || item.bank.shortName}
                            </p>
                            <p className="text-xs text-slate-500 truncate">
                              {item.bank.shortName}
                              {item.accountNumber ? (
                                <>
                                  {' '}
                                  &middot;{' '}
                                  <span className="tabular-nums">
                                    {formatAccountDisplay(item.accountNumber, item.maskAccount)}
                                  </span>
                                </>
                              ) : null}
                            </p>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-sm font-bold text-[#1A1A1A] tabular-nums">
                            Rs. {integer}
                            {decimals}
                          </p>
                          <p className="text-[11px] text-slate-400 tabular-nums mt-0.5">
                            {dt.dateStr}
                          </p>
                        </div>
                      </div>
                      <div className="mt-2.5 flex items-center gap-2 pl-12">
                        <button
                          type="button"
                          onClick={() => onOpenHistoryTransfer(item)}
                          className="px-2.5 py-1.5 rounded-lg bg-[#00A859]/10 text-[#00A859] text-xs font-semibold hover:bg-[#00A859]/15 transition-colors"
                        >
                          View Confirmation
                        </button>
                        <button
                          type="button"
                          onClick={() => handlePrefill(item)}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-600 text-xs font-medium hover:bg-slate-100 transition-colors"
                        >
                          Send Again
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {!isOfflineStandalone && (
              <div className="px-5 py-4 border-t border-slate-100 bg-[#FAFAFA] space-y-2">
                <button
                  type="button"
                  onClick={handleDownloadOfflineHtml}
                  disabled={isExporting}
                  className="w-full h-11 rounded-xl border border-slate-200 bg-white hover:border-[#00A859] hover:text-[#00A859] text-xs font-semibold text-[#1A1A1A] flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
                >
                  <Download className="w-4 h-4" />
                  <span>{isExporting ? 'Preparing HTML file...' : 'Download Offline Chrome HTML'}</span>
                </button>
                {exportStatus && (
                  <p className="text-[11px] text-slate-600 text-center">{exportStatus}</p>
                )}
              </div>
            )}
          </aside>
        </div>
      </main>

      {/* Bank & Wallet Selector Tray */}
      <BankSelectorModal
        isOpen={isBankModalOpen}
        selectedBankId={selectedBank.id}
        onSelect={handleBankSelect}
        onClose={() => setIsBankModalOpen(false)}
      />

      {/* Payment QR Code Scanner */}
      <QrScannerModal
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
        onScanSuccess={handleQrScanned}
      />
    </div>
  );
};
