import { useEffect, useRef, useState } from 'react';
import { ReceiptModal } from './components/ReceiptModal';
import { SuccessScreen } from './components/SuccessScreen';
import { TransferForm } from './components/TransferForm';
import { generateTransactionId, PakistanBank, TransferRecord } from './data/pakistanBanks';

const STORAGE_KEY = 'Easypaisa_transfer_history_v1';
const SUCCESS_TUNE_SRC = '/assets/aistudio/lv_0_20261128233720_fdedb827.mp3';

export default function App() {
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

  const [activeTransfer, setActiveTransfer] = useState<TransferRecord | null>(null);
  const [receiptTransfer, setReceiptTransfer] = useState<TransferRecord | null>(null);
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
      // Ignore storage quota errors
    }
  }, [history]);

  const playSuccessTune = () => {
    try {
      const audio = audioRef.current ?? new Audio(SUCCESS_TUNE_SRC);
      audioRef.current = audio;
      audio.currentTime = 0;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Ignore browser autoplay restrictions if blocked
        });
      }
    } catch {
      // Ignore audio errors
    }
  };

  const stopSuccessTune = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  };

  const handleSend = (payload: {
    amount: number;
    receiverName: string;
    accountNumber: string;
    maskAccount: boolean;
    bank: PakistanBank;
  }) => {
    const newRecord: TransferRecord = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      transactionId: generateTransactionId(),
      amount: payload.amount,
      receiverName: payload.receiverName,
      accountNumber: payload.accountNumber,
      maskAccount: payload.maskAccount,
      bank: payload.bank,
      senderName: 'Muhammad Javid',
      senderAccount: '03251450800',
      timestamp: new Date().toISOString(),
    };

    setHistory((prev) => [newRecord, ...prev.slice(0, 29)]);
    setActiveTransfer(newRecord);
    playSuccessTune();
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleOpenHistoryTransfer = (record: TransferRecord) => {
    setActiveTransfer(record);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleClearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  if (activeTransfer) {
    return (
      <div className="min-h-screen bg-white md:bg-[#F2F4F3] flex justify-center md:py-6 md:px-4">
        <div className="w-full md:max-w-[440px] bg-white md:rounded-3xl md:shadow-xl md:border md:border-slate-200/70 overflow-hidden">
          <SuccessScreen
            transfer={activeTransfer}
            onClose={() => {
              stopSuccessTune();
              setActiveTransfer(null);
            }}
            onViewReceipt={() => setReceiptTransfer(activeTransfer)}
          />
        </div>
        <ReceiptModal
          transfer={receiptTransfer}
          onClose={() => setReceiptTransfer(null)}
          onBackToHome={() => {
            stopSuccessTune();
            setReceiptTransfer(null);
            setActiveTransfer(null);
          }}
        />
      </div>
    );
  }

  return (
    <>
      <TransferForm
        history={history}
        onSend={handleSend}
        onOpenHistoryTransfer={handleOpenHistoryTransfer}
        onClearHistory={handleClearHistory}
      />
      <ReceiptModal
        transfer={receiptTransfer}
        onClose={() => setReceiptTransfer(null)}
        onBackToHome={() => {
          setReceiptTransfer(null);
          setActiveTransfer(null);
        }}
      />
    </>
  );
}
