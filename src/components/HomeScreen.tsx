import React, { useState } from 'react';
import {
  Bell,
  Check,
  ChevronDown,
  Crown,
  Download,
  Eye,
  EyeOff,
  History,
  Home,
  Layers,
  LogOut,
  PlusCircle,
  QrCode,
  Search,
  ShoppingBag,
  X,
} from 'lucide-react';
import {
  formatAmountParts,
  formatLiveDateTime,
  TransferChannel,
  TransferRecord,
} from '../data/pakistanBanks';
import { PakPayLogo, WalletGraphicBadge } from './EasypaisaIcons';
import {
  BillPaymentBoltIcon,
  CashNotesBadge,
  ElloMascotIcon,
  LoadsCubeIcon,
  QuickCashHandIcon,
  RsOneGameIcon,
  SeeAllDotsIcon,
  SendBankIcon,
  SendCnicIcon,
  SendMoneyPlaneIcon,
  SendRaastIcon,
  SendWalletIcon,
  TermDepositSackIcon,
  UmbrellaInsuranceIcon,
  VouchersTicketIcon,
} from './HomeServiceIcons';

interface HomeScreenProps {
  balance: number;
  senderName: string;
  senderAccount: string;
  history: TransferRecord[];
  onSelectChannel: (channel: TransferChannel) => void;
  onOpenQrPay: () => void;
  onOpenHistoryTransfer: (record: TransferRecord) => void;
  onAddBalance: (amount: number) => void;
  onUpdateSender: (name: string, account: string) => void;
  onClearHistory: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  balance,
  senderName,
  senderAccount,
  history,
  onSelectChannel,
  onOpenQrPay,
  onOpenHistoryTransfer,
  onAddBalance,
  onUpdateSender,
  onClearHistory,
}) => {
  const [hideBalance, setHideBalance] = useState(false);
  const [showSendSheet, setShowSendSheet] = useState(false);
  const [activeBottomTab, setActiveBottomTab] = useState<'home' | 'cards' | 'zen'>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [infoToast, setInfoToast] = useState<string | null>(null);
  const [showTopUpModal, setShowTopUpModal] = useState(false);
  const [customTopUp, setCustomTopUp] = useState('10000');

  const [editSenderName, setEditSenderName] = useState(senderName);
  const [editSenderAccount, setEditSenderAccount] = useState(senderAccount);
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const { integer: balInt, decimals: balDec } = formatAmountParts(balance);

  const showNotice = (msg: string) => {
    setInfoToast(msg);
    setTimeout(() => setInfoToast(null), 2600);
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
        setExportStatus('Use AI Studio Export menu if offline bundle is unavailable.');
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
      setExportStatus('Downloaded pakpay-app.html for Chrome.');
    } catch {
      setExportStatus('Download failed. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const serviceTiles = [
    {
      id: 'send',
      label: 'Send Money',
      icon: SendMoneyPlaneIcon,
      action: () => setShowSendSheet(true),
    },
    {
      id: 'bills',
      label: 'Bill Payment',
      icon: BillPaymentBoltIcon,
      action: () => showNotice('Bill Payment — use Send Money for wallet transfers'),
    },
    {
      id: 'loads',
      label: 'Loads & Packages',
      icon: LoadsCubeIcon,
      action: () => showNotice('Mobile Loads & Packages — coming soon'),
    },
    {
      id: 'deposit',
      label: 'Term Deposit',
      icon: TermDepositSackIcon,
      action: () => setShowTopUpModal(true),
    },
    {
      id: 'quickcash',
      label: 'Quick Cash',
      icon: QuickCashHandIcon,
      action: () => setShowTopUpModal(true),
    },
    {
      id: 'insurance',
      label: 'Insurance',
      icon: UmbrellaInsuranceIcon,
      action: () => showNotice('Wallet Protection active in Test Mode'),
    },
    {
      id: 'game',
      label: 'Rs. 1 Game',
      icon: RsOneGameIcon,
      action: () => showNotice('Rs. 1 Game — tap Send Money to test transfers'),
    },
    {
      id: 'vouchers',
      label: 'Vouchers',
      icon: VouchersTicketIcon,
      action: () => showNotice('No active vouchers available'),
    },
    {
      id: 'all',
      label: 'See All',
      icon: SeeAllDotsIcon,
      action: () => setShowSendSheet(true),
    },
  ];

  const filteredTiles = searchQuery.trim()
    ? serviceTiles.filter((t) =>
        t.label.toLowerCase().includes(searchQuery.trim().toLowerCase())
      )
    : serviceTiles;

  return (
    <div className="min-h-screen sm:min-h-[780px] bg-[#F6F7F9] flex flex-col justify-between relative">
      <div className="flex-1 pb-20 overflow-y-auto">
        {activeBottomTab === 'home' && (
          <>
            {/* Top White Header & Search Section */}
            <div className="bg-white pb-3.5">
              <header className="px-4 pt-3.5 pb-3 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-full border-[2.5px] border-[#1A1A1A] bg-[#08B665]/10 flex items-center justify-center">
                    <div className="w-6.5 h-6.5 rounded-full border-2 border-[#4ADE80] flex items-center justify-center">
                      <Check className="w-4 h-4 text-[#22C55E] stroke-[3]" />
                    </div>
                  </div>
                  <span className="text-[15.5px] font-medium text-[#1F2937]">
                    Hey There 👋
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setActiveBottomTab('cards')}
                    aria-label="Notifications and transfer history"
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-[#1F2937] hover:bg-slate-100 transition-colors"
                  >
                    <Bell className="w-5 h-5 stroke-[1.7]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveBottomTab('zen')}
                    aria-label="Account settings"
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-[#DC2626] hover:bg-red-50 transition-colors"
                  >
                    <LogOut className="w-5 h-5 stroke-[1.7]" />
                  </button>
                </div>
              </header>

              {/* Search Pill */}
              <div className="px-4">
                <div className="h-11 rounded-full border border-[#E5E7EB] bg-white px-2.5 flex items-center gap-2.5">
                  <ElloMascotIcon className="w-7 h-7 shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search or Ask Ello"
                    className="w-full bg-transparent text-[13.5px] text-[#1A1A1A] placeholder:text-[#4B5563] focus:outline-none"
                  />
                  {searchQuery ? (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="p-1 text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  ) : (
                    <Search className="w-4 h-4 text-slate-400 shrink-0 mr-1.5" />
                  )}
                </div>
              </div>
            </div>

            {/* Horizontal Wallet Cards Row */}
            <div className="px-4 pt-3 pb-4 flex gap-3 overflow-x-auto no-scrollbar bg-white">
              {/* Primary Mint Green Card */}
              <div className="min-w-[275px] flex-1 rounded-[18px] bg-gradient-to-br from-[#A6F0BE] via-[#92E7AF] to-[#83E2A3] p-4 shadow-2xs">
                <div className="flex items-start justify-between">
                  <WalletGraphicBadge className="w-16 h-13" />
                  <button
                    type="button"
                    onClick={() => setShowTopUpModal(true)}
                    className="px-4 py-1.5 rounded-full bg-[#5F9572]/70 hover:bg-[#528564] text-white text-[12px] font-medium transition-colors"
                  >
                    Upgrade
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveBottomTab('zen')}
                  className="mt-1.5 inline-flex items-center gap-1 text-[15px] font-medium text-[#1A1A1A]"
                >
                  <span>PakPay Account</span>
                  <ChevronDown className="w-4 h-4 stroke-[2]" />
                </button>

                <div className="mt-1.5">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#59615C] text-white text-[11px] font-semibold">
                    <Crown className="w-3 h-3 text-[#FACC15] fill-[#FACC15]" />
                    <span>Zen</span>
                  </span>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <span className="text-[23px] font-bold text-[#1A1A1A] tabular-nums tracking-tight leading-none">
                    {hideBalance ? 'Rs. ••••••' : `Rs. ${balInt}${balDec}`}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowTopUpModal(true)}
                    aria-label="Add cash to balance"
                    className="text-[#1A1A1A] hover:scale-105 transition-transform"
                  >
                    <PlusCircle className="w-5 h-5 stroke-[1.6]" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setHideBalance((prev) => !prev)}
                  className="mt-2 inline-flex items-center gap-1.5 text-[12.5px] font-normal text-[#374151] hover:text-black"
                >
                  <span>{hideBalance ? 'Show Balance' : 'Hide Balance'}</span>
                  {hideBalance ? (
                    <Eye className="w-4 h-4 stroke-[1.6]" />
                  ) : (
                    <EyeOff className="w-4 h-4 stroke-[1.6]" />
                  )}
                </button>
              </div>

              {/* Secondary Yellow Borrow Money Peek Card */}
              <button
                type="button"
                onClick={() => setShowTopUpModal(true)}
                className="min-w-[185px] rounded-[18px] bg-gradient-to-br from-[#FBE99F] to-[#F3DC82] p-4 shadow-2xs text-left flex flex-col justify-between hover:brightness-[0.98] transition-all"
              >
                <CashNotesBadge className="w-15 h-12" />
                <div className="mt-2">
                  <p className="text-[15px] font-medium text-[#1A1A1A]">Borrow Money</p>
                  <p className="text-[20px] font-bold text-[#1A1A1A] mt-3 leading-tight">
                    Get up to ...
                  </p>
                  <p className="text-[12px] text-[#374151] mt-1">
                    Instant loan with...
                  </p>
                </div>
              </button>
            </div>

            {/* More with PakPay Grid */}
            <div className="px-4 pt-4 pb-2">
              <h2 className="text-[16.5px] font-bold text-[#1F2937] mb-3">
                More with PakPay
              </h2>

              <div className="grid grid-cols-3 gap-2.5">
                {filteredTiles.map((tile) => {
                  const Icon = tile.icon;
                  return (
                    <button
                      key={tile.id}
                      type="button"
                      onClick={tile.action}
                      className="bg-white rounded-2xl py-3.5 px-2 flex flex-col items-center justify-center gap-2 shadow-[0_1px_4px_rgba(0,0,0,0.04)] border border-slate-100/80 hover:border-[#08B665]/40 active:scale-[0.97] transition-all min-h-[100px]"
                    >
                      <Icon className="w-8 h-8" />
                      <span className="text-[11.5px] font-medium text-[#1F2937] text-center leading-tight">
                        {tile.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Pagination Dots */}
              <div className="flex items-center justify-center gap-1.5 mt-4 mb-1">
                <span className="w-2 h-2 rounded-full bg-[#08B665]" />
                <span className="w-2 h-2 rounded-full bg-[#D1D5DB]" />
              </div>
            </div>
          </>
        )}

        {activeBottomTab === 'cards' && (
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between pt-2">
              <div>
                <h2 className="text-lg font-bold text-[#1A1A1A]">Cards &amp; History</h2>
                <p className="text-xs text-slate-500">
                  Tap any past transfer to open its confirmation or receipt
                </p>
              </div>
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={onClearHistory}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50"
                >
                  Clear All
                </button>
              )}
            </div>

            {history.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-100 p-8 text-center">
                <History className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="text-sm font-semibold text-slate-700">No transfers yet</p>
                <p className="text-xs text-slate-500 mt-1">
                  Tap Send Money on Home to make your first transfer.
                </p>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-100 divide-y divide-slate-100 overflow-hidden">
                {history.map((item) => {
                  const { integer, decimals } = formatAmountParts(item.amount);
                  const dt = formatLiveDateTime(item.timestamp);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onOpenHistoryTransfer(item)}
                      className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50 text-left transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 text-white text-xs font-bold"
                          style={{ backgroundColor: item.bank.brandColor }}
                        >
                          {item.bank.code}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#1A1A1A] truncate">
                            {item.receiverName}
                          </p>
                          <p className="text-xs text-slate-500 truncate">
                            {item.bank.shortName} &middot; {dt.dateStr}
                          </p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-sm font-bold text-[#1A1A1A] tabular-nums">
                          Rs. {integer}
                          {decimals}
                        </p>
                        <p className="text-[11px] text-[#08B665] font-medium">View Receipt</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeBottomTab === 'zen' && (
          <div className="p-4 space-y-4">
            <div className="pt-2">
              <h2 className="text-lg font-bold text-[#1A1A1A]">PakPay Account &amp; Zen</h2>
              <p className="text-xs text-slate-500">Sender details shown on transaction receipts</p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-100 p-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Sender Name
                </label>
                <input
                  type="text"
                  value={editSenderName}
                  onChange={(e) => setEditSenderName(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-[#1A1A1A] focus:outline-none focus:border-[#08B665]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Sender Account Number
                </label>
                <input
                  type="text"
                  value={editSenderAccount}
                  onChange={(e) => setEditSenderAccount(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-[#1A1A1A] tabular-nums focus:outline-none focus:border-[#08B665]"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  onUpdateSender(
                    editSenderName.trim() || 'Muhammad Javid',
                    editSenderAccount.trim() || '03251450800'
                  );
                  showNotice('Sender details saved');
                }}
                className="w-full h-11 rounded-xl bg-[#08B665] text-white text-sm font-semibold hover:bg-[#079E57] transition-colors"
              >
                Save Sender Info
              </button>
            </div>

            {!isOfflineStandalone && (
              <div className="bg-white rounded-2xl border border-slate-100 p-4 space-y-2">
                <p className="text-xs font-semibold text-[#1A1A1A]">Offline Chrome Export</p>
                <button
                  type="button"
                  onClick={handleDownloadOfflineHtml}
                  disabled={isExporting}
                  className="w-full h-11 rounded-xl border border-slate-200 bg-[#FAFAFA] hover:border-[#08B665] hover:text-[#08B665] text-xs font-semibold text-[#1A1A1A] flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
                >
                  <Download className="w-4 h-4" />
                  <span>{isExporting ? 'Preparing HTML file...' : 'Download Offline Chrome HTML'}</span>
                </button>
                {exportStatus && (
                  <p className="text-[11px] text-slate-600 text-center">{exportStatus}</p>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Info Toast */}
      {infoToast && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-40 px-4 py-2 rounded-xl bg-[#1E1E1E] text-white text-xs font-medium shadow-lg whitespace-nowrap">
          {infoToast}
        </div>
      )}

      {/* Bottom 5-Tab Bar matching Screenshot 1 (Home, Cards, Pay, Promotions, Zen) */}
      <nav className="sticky bottom-0 z-30 bg-white border-t border-slate-200/80 grid grid-cols-5 h-16 px-1">
        <button
          type="button"
          onClick={() => setActiveBottomTab('home')}
          className={`flex flex-col items-center justify-center gap-1 relative ${
            activeBottomTab === 'home' ? 'text-[#08B665]' : 'text-[#222222]'
          }`}
        >
          {activeBottomTab === 'home' && (
            <span className="w-1.5 h-1 rounded-full bg-[#08B665] absolute top-1" />
          )}
          <Home
            className={`w-5 h-5 ${activeBottomTab === 'home' ? 'fill-[#08B665] text-[#08B665]' : 'stroke-[1.7]'}`}
          />
          <span className="text-[11px] font-medium">Home</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveBottomTab('cards')}
          className={`flex flex-col items-center justify-center gap-1 relative ${
            activeBottomTab === 'cards' ? 'text-[#08B665]' : 'text-[#222222]'
          }`}
        >
          {activeBottomTab === 'cards' && (
            <span className="w-1.5 h-1 rounded-full bg-[#08B665] absolute top-1" />
          )}
          <Layers className="w-5 h-5 stroke-[1.7]" />
          <span className="text-[11px] font-medium">Cards</span>
        </button>

        <button
          type="button"
          onClick={onOpenQrPay}
          className="flex flex-col items-center justify-center gap-1 text-[#222222] hover:text-[#08B665]"
        >
          <QrCode className="w-5 h-5 stroke-[1.7]" />
          <span className="text-[11px] font-medium">Pay</span>
        </button>

        <button
          type="button"
          onClick={() => setShowSendSheet(true)}
          className="flex flex-col items-center justify-center gap-1 text-[#222222] hover:text-[#08B665]"
        >
          <ShoppingBag className="w-5 h-5 stroke-[1.7]" />
          <span className="text-[11px] font-medium">Promotions</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveBottomTab('zen')}
          className={`flex flex-col items-center justify-center gap-1 relative ${
            activeBottomTab === 'zen' ? 'text-[#08B665]' : 'text-[#222222]'
          }`}
        >
          {activeBottomTab === 'zen' && (
            <span className="w-1.5 h-1 rounded-full bg-[#08B665] absolute top-1" />
          )}
          <div className="relative">
            <Crown className="w-5 h-5 stroke-[1.7]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626] absolute -top-0.5 -right-0.5" />
          </div>
          <span className="text-[11px] font-medium">Zen</span>
        </button>
      </nav>

      {/* Screen 2: Send Money Modal Sheet */}
      {showSendSheet && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] flex items-end sm:items-center justify-center p-3 sm:p-4"
          onClick={() => setShowSendSheet(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="send-money-sheet-title"
        >
          <div
            className="w-full max-w-[380px] bg-[#F7F8FA] rounded-3xl p-5 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="w-8" />
              <h2
                id="send-money-sheet-title"
                className="text-[17px] font-bold text-[#1A1A1A] text-center"
              >
                Send Money
              </h2>
              <button
                type="button"
                onClick={() => setShowSendSheet(false)}
                aria-label="Close Send Money options"
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-200/70"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <button
                type="button"
                onClick={() => {
                  setShowSendSheet(false);
                  onSelectChannel('pakpay');
                }}
                className="bg-white rounded-2xl p-4 h-28 flex flex-col items-center justify-center gap-2.5 shadow-[0_1px_4px_rgba(0,0,0,0.04)] border border-slate-100 hover:border-[#08B665] active:scale-[0.98] transition-all"
              >
                <PakPayLogo className="w-9 h-9" />
                <span className="text-[13.5px] font-medium text-[#1A1A1A]">PakPay</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowSendSheet(false);
                  onSelectChannel('bank');
                }}
                className="bg-white rounded-2xl p-4 h-28 flex flex-col items-center justify-center gap-2.5 shadow-[0_1px_4px_rgba(0,0,0,0.04)] border border-slate-100 hover:border-[#08B665] active:scale-[0.98] transition-all"
              >
                <SendBankIcon className="w-9 h-9" />
                <span className="text-[13.5px] font-medium text-[#1A1A1A]">Bank</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowSendSheet(false);
                  onSelectChannel('wallet');
                }}
                className="bg-white rounded-2xl p-4 h-28 flex flex-col items-center justify-center gap-2.5 shadow-[0_1px_4px_rgba(0,0,0,0.04)] border border-slate-100 hover:border-[#08B665] active:scale-[0.98] transition-all"
              >
                <SendWalletIcon className="w-9 h-9" />
                <span className="text-[13.5px] font-medium text-[#1A1A1A]">Wallet</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowSendSheet(false);
                  onSelectChannel('raast');
                }}
                className="bg-white rounded-2xl p-4 h-28 flex flex-col items-center justify-center gap-2.5 shadow-[0_1px_4px_rgba(0,0,0,0.04)] border border-slate-100 hover:border-[#08B665] active:scale-[0.98] transition-all"
              >
                <SendRaastIcon className="w-9 h-9" />
                <span className="text-[13.5px] font-medium text-[#1A1A1A]">Raast</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowSendSheet(false);
                  onSelectChannel('cnic');
                }}
                className="bg-white rounded-2xl p-4 h-28 flex flex-col items-center justify-center gap-2.5 shadow-[0_1px_4px_rgba(0,0,0,0.04)] border border-slate-100 hover:border-[#08B665] active:scale-[0.98] transition-all"
              >
                <SendCnicIcon className="w-9 h-9" />
                <span className="text-[13.5px] font-medium text-[#1A1A1A]">CNIC</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top-Up Test Balance Modal */}
      {showTopUpModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-4"
          onClick={() => setShowTopUpModal(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-xs bg-white rounded-2xl p-5 shadow-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#1A1A1A]">Add Test Balance</h3>
              <button
                type="button"
                onClick={() => setShowTopUpModal(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Amount (PKR)
              </label>
              <input
                type="number"
                value={customTopUp}
                onChange={(e) => setCustomTopUp(e.target.value)}
                className="w-full h-11 px-3 rounded-xl border border-slate-200 text-base font-bold text-[#1A1A1A] tabular-nums focus:outline-none focus:border-[#08B665]"
              />
            </div>
            <div className="flex gap-2">
              {[5000, 10000, 50000].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setCustomTopUp(String(amt))}
                  className="flex-1 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-[#1A1A1A]"
                >
                  +{amt.toLocaleString()}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                const val = Number(customTopUp);
                if (Number.isFinite(val) && val > 0) {
                  onAddBalance(val);
                  setShowTopUpModal(false);
                  showNotice(`Added Rs. ${val.toLocaleString()} test funds`);
                }
              }}
              className="w-full h-11 rounded-xl bg-[#08B665] text-white text-sm font-semibold hover:bg-[#079E57]"
            >
              Add to Wallet
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
