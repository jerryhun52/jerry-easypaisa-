import { useEffect, useRef, useState } from 'react';
import { AmountScreen } from './components/AmountScreen';
import { ConfirmScreen } from './components/ConfirmScreen';
import { HomeScreen } from './components/HomeScreen';
import { QrScannerModal } from './components/QrScannerModal';
import { ReceiptModal } from './components/ReceiptModal';
import { SuccessScreen } from './components/SuccessScreen';
import { TransferScreen } from './components/TransferScreen';
import {
  generateTransactionId,
  PAKISTAN_BANKS,
  PakistanBank,
  PAKPAY_WALLET,
  TransferChannel,
  TransferRecord,
} from './data/pakistanBanks';
import { ParsedQrPayment } from './utils/qrParser';

const STORAGE_KEY = 'pakpay_transfer_history_v2';
const BALANCE_KEY = 'pakpay_test_balance_v1';
const SENDER_KEY = 'pakpay_sender_info_v1';
const SUCCESS_TUNE_SRC = '/assets/aistudio/lv_0_20261128233720_fdedb827.mp3';

type FlowStep = 'home' | 'transfer' | 'amount' | 'confirm' | 'success';

interface DraftTransfer {
  channel: TransferChannel;
  bank: PakistanBank;
  receiverName: string;
  accountNumber: string;
  maskAccount: boolean;
  amount: number;
  message: string;
}

export default function App() {
  const [step, setStep] = useState<FlowStep>('home');

  const [balance, setBalance] = useState<number>(() => {
    try {
      const raw = localStorage.getItem(BALANCE_KEY);
      if (raw !== null) {
        const parsed = Number(raw);
        if (Number.isFinite(parsed) && parsed >= 0) return parsed;
      }
    } catch {
      // Ignore
    }
    return 50000;
  });

  const [senderInfo, setSenderInfo] = useState<{ name: string; account: string }>(() => {
    try {
      const raw = localStorage.getItem(SENDER_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.name && parsed?.account) return parsed;
      }
    } catch {
      // Ignore
    }
    return { name: 'Muhammad Javid', account: '03251450800' };
  });

  const [history, setHistory] = useState<TransferRecord[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [draft, setDraft] = useState<DraftTransfer>({
    channel: 'pakpay',
    bank: PAKPAY_WALLET,
    receiverName: '',
    accountNumber: '',
    maskAccount: false,
    amount: 0,
    message: '',
  });

  const [activeTransfer, setActiveTransfer] = useState<TransferRecord | null>(null);
  const [receiptTransfer, setReceiptTransfer] = useState<TransferRecord | null>(null);
  const [isHomeQrOpen, setIsHomeQrOpen] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audio = new Audio(SUCCESS_TUNE_SRC);
    audio.preload = 'auto';
    audioRef.current = audio;
    return () => {
      audio.pause();
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history.slice(0, 30)));
    } catch {
      // Ignore
    }
  }, [history]);

  useEffect(() => {
    try {
      localStorage.setItem(BALANCE_KEY, String(balance));
    } catch {
      // Ignore
    }
  }, [balance]);

  useEffect(() => {
    try {
      localStorage.setItem(SENDER_KEY, JSON.stringify(senderInfo));
    } catch {
      // Ignore
    }
  }, [senderInfo]);

  const playSuccessTune = () => {
    try {
      const audio = audioRef.current ?? new Audio(SUCCESS_TUNE_SRC);
      audioRef.current = audio;
      audio.currentTime = 0;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Ignore browser autoplay block
        });
      }
    } catch {
      // Ignore
    }
  };

  const stopSuccessTune = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  };

  const handleSelectChannel = (channel: TransferChannel) => {
    const defaultBank =
      channel === 'pakpay'
        ? PAKPAY_WALLET
        : channel === 'bank'
          ? PAKISTAN_BANKS.find((b) => b.category === 'commercial') || PAKISTAN_BANKS[0]
          : PAKISTAN_BANKS[0];

    setDraft({
      channel,
      bank: defaultBank,
      receiverName: '',
      accountNumber: '',
      maskAccount: false,
      amount: 0,
      message: '',
    });
    setStep('transfer');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleHomeQrScanned = (parsed: ParsedQrPayment) => {
    const detectedBank = parsed.bank || PAKPAY_WALLET;
    setDraft({
      channel: detectedBank.isPakPay ? 'pakpay' : 'bank',
      bank: detectedBank,
      receiverName: parsed.receiverName || '',
      accountNumber: parsed.accountNumber || '',
      maskAccount: false,
      amount: parsed.amount ? Number(parsed.amount) : 0,
      message: '',
    });
    setStep('transfer');
  };

  const handleSendNow = () => {
    const newRecord: TransferRecord = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      transactionId: generateTransactionId(),
      amount: draft.amount,
      receiverName: draft.receiverName,
      accountNumber: draft.accountNumber,
      maskAccount: draft.maskAccount,
      bank: draft.bank,
      senderName: senderInfo.name,
      senderAccount: senderInfo.account,
      message: draft.message || undefined,
      transferChannel: draft.channel,
      timestamp: new Date().toISOString(),
    };

    setBalance((prev) => Math.max(0, Number((prev - draft.amount).toFixed(2))));
    setHistory((prev) => [newRecord, ...prev.slice(0, 29)]);
    setActiveTransfer(newRecord);
    setStep('success');
    playSuccessTune();
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleOpenHistoryTransfer = (record: TransferRecord) => {
    setActiveTransfer(record);
    setStep('success');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleBackToHome = () => {
    stopSuccessTune();
    setReceiptTransfer(null);
    setActiveTransfer(null);
    setStep('home');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  return (
    <div className="min-h-screen bg-white sm:bg-[#EAEFED] flex justify-center sm:py-5 sm:px-4">
      <div className="w-full sm:max-w-[420px] bg-white sm:rounded-[30px] sm:shadow-xl sm:border sm:border-slate-200/80 overflow-hidden relative">
        {step === 'home' && (
          <HomeScreen
            balance={balance}
            senderName={senderInfo.name}
            senderAccount={senderInfo.account}
            history={history}
            onSelectChannel={handleSelectChannel}
            onOpenQrPay={() => setIsHomeQrOpen(true)}
            onOpenHistoryTransfer={handleOpenHistoryTransfer}
            onAddBalance={(amt) => setBalance((prev) => Number((prev + amt).toFixed(2)))}
            onUpdateSender={(name, account) => setSenderInfo({ name, account })}
            onClearHistory={() => {
              setHistory([]);
              try {
                localStorage.removeItem(STORAGE_KEY);
              } catch {
                // Ignore
              }
            }}
          />
        )}

        {step === 'transfer' && (
          <TransferScreen
            channel={draft.channel}
            initialBank={draft.bank}
            initialName={draft.receiverName}
            initialNumber={draft.accountNumber}
            initialMask={draft.maskAccount}
            history={history}
            onBack={() => setStep('home')}
            onContinue={(data) => {
              setDraft((prev) => ({
                ...prev,
                receiverName: data.receiverName,
                accountNumber: data.accountNumber,
                bank: data.bank,
                maskAccount: data.maskAccount,
              }));
              setStep('amount');
              window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
            }}
            onOpenHistoryTransfer={handleOpenHistoryTransfer}
          />
        )}

        {step === 'amount' && (
          <AmountScreen
            receiverName={draft.receiverName}
            accountNumber={draft.accountNumber}
            bank={draft.bank}
            balance={balance}
            initialAmount={draft.amount}
            initialMessage={draft.message}
            onBack={() => setStep('transfer')}
            onNext={(amount, message) => {
              setDraft((prev) => ({ ...prev, amount, message }));
              setStep('confirm');
              window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
            }}
          />
        )}

        {step === 'confirm' && (
          <ConfirmScreen
            receiverName={draft.receiverName}
            accountNumber={draft.accountNumber}
            maskAccount={draft.maskAccount}
            bank={draft.bank}
            amount={draft.amount}
            message={draft.message}
            balance={balance}
            onBack={() => setStep('amount')}
            onSendNow={() => handleSendNow()}
          />
        )}

        {step === 'success' && activeTransfer && (
          <SuccessScreen
            transfer={activeTransfer}
            onClose={handleBackToHome}
            onViewReceipt={() => setReceiptTransfer(activeTransfer)}
          />
        )}
      </div>

      <ReceiptModal
        transfer={receiptTransfer}
        onClose={() => setReceiptTransfer(null)}
        onBackToHome={handleBackToHome}
      />

      <QrScannerModal
        isOpen={isHomeQrOpen}
        onClose={() => setIsHomeQrOpen(false)}
        onScanSuccess={handleHomeQrScanned}
      />
    </div>
  );
}
