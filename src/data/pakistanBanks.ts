export type BankCategory = 'wallet' | 'commercial' | 'islamic' | 'microfinance';

export interface PakistanBank {
  id: string;
  name: string;
  shortName: string;
  category: BankCategory;
  brandColor: string;
  code: string;
  isEasypaisa?: boolean;
  isPakPay?: boolean;
}

export type TransferChannel = 'pakpay' | 'bank' | 'wallet' | 'raast' | 'cnic';

export interface TransferRecord {
  id: string;
  transactionId: string;
  amount: number;
  receiverName: string;
  accountNumber: string;
  maskAccount: boolean;
  bank: PakistanBank;
  senderName: string;
  senderAccount: string;
  message?: string;
  transferChannel?: TransferChannel;
  timestamp: string; // ISO string captured at Send time
}

export const PAKPAY_WALLET: PakistanBank = {
  id: 'pakpay',
  name: 'PakPay Wallet',
  shortName: 'PakPay',
  category: 'wallet',
  brandColor: '#08B665',
  code: 'PP',
  isPakPay: true,
};

export const PAKISTAN_BANKS: PakistanBank[] = [
  // Mobile Wallets & Digital Fintechs
  {
    id: 'easypaisa',
    name: 'Easypaisa',
    shortName: 'Easypaisa',
    category: 'wallet',
    brandColor: '#00A859',
    code: 'EP',
    isEasypaisa: true,
  },
  {
    id: 'jazzcash',
    name: 'JazzCash',
    shortName: 'JazzCash',
    category: 'wallet',
    brandColor: '#C8102E',
    code: 'JC',
  },
  {
    id: 'sadapay',
    name: 'SadaPay',
    shortName: 'SadaPay',
    category: 'wallet',
    brandColor: '#FF6B57',
    code: 'SP',
  },
  {
    id: 'nayapay',
    name: 'NayaPay',
    shortName: 'NayaPay',
    category: 'wallet',
    brandColor: '#F36F21',
    code: 'NP',
  },
  {
    id: 'zindigi',
    name: 'Zindigi (JS Bank)',
    shortName: 'Zindigi',
    category: 'wallet',
    brandColor: '#1B365D',
    code: 'ZD',
  },
  {
    id: 'upaisa',
    name: 'UPaisa',
    shortName: 'UPaisa',
    category: 'wallet',
    brandColor: '#F58220',
    code: 'UP',
  },
  {
    id: 'konnect',
    name: 'Konnect by HBL',
    shortName: 'Konnect HBL',
    category: 'wallet',
    brandColor: '#008269',
    code: 'KH',
  },
  {
    id: 'alfapay',
    name: 'AlfaPay (Bank Alfalah)',
    shortName: 'AlfaPay',
    category: 'wallet',
    brandColor: '#DA291C',
    code: 'AP',
  },
  {
    id: 'simsim',
    name: 'SimSim (Finja)',
    shortName: 'SimSim',
    category: 'wallet',
    brandColor: '#0072CE',
    code: 'SS',
  },
  {
    id: 'paymax',
    name: 'PayMax (Zong)',
    shortName: 'PayMax',
    category: 'wallet',
    brandColor: '#76B82A',
    code: 'PM',
  },
  {
    id: 'raast',
    name: 'Raast ID',
    shortName: 'Raast',
    category: 'wallet',
    brandColor: '#0B6E4F',
    code: 'RS',
  },

  // Islamic Banks
  {
    id: 'meezan',
    name: 'Meezan Bank Limited',
    shortName: 'Meezan Bank',
    category: 'islamic',
    brandColor: '#5B2D82',
    code: 'MZ',
  },
  {
    id: 'bankislami',
    name: 'Bank Islami Pakistan Limited',
    shortName: 'BankIslami',
    category: 'islamic',
    brandColor: '#006E51',
    code: 'BI',
  },
  {
    id: 'dubai-islamic',
    name: 'Dubai Islamic Bank Pakistan Limited',
    shortName: 'Dubai Islamic Bank',
    category: 'islamic',
    brandColor: '#007A33',
    code: 'DIB',
  },
  {
    id: 'al-baraka',
    name: 'Al Baraka Bank (Pakistan) Limited',
    shortName: 'Al Baraka Bank',
    category: 'islamic',
    brandColor: '#E35205',
    code: 'AB',
  },
  {
    id: 'mcb-islamic',
    name: 'MCB Islamic Bank Limited',
    shortName: 'MCB Islamic',
    category: 'islamic',
    brandColor: '#006838',
    code: 'MIB',
  },
  {
    id: 'faysal-bank',
    name: 'Faysal Bank Limited',
    shortName: 'Faysal Bank',
    category: 'islamic',
    brandColor: '#004B87',
    code: 'FBL',
  },

  // Commercial & Public Sector Banks
  {
    id: 'hbl',
    name: 'Habib Bank Limited (HBL)',
    shortName: 'HBL',
    category: 'commercial',
    brandColor: '#008269',
    code: 'HBL',
  },
  {
    id: 'ubl',
    name: 'United Bank Limited (UBL)',
    shortName: 'UBL',
    category: 'commercial',
    brandColor: '#005DAA',
    code: 'UBL',
  },
  {
    id: 'mcb',
    name: 'MCB Bank Limited',
    shortName: 'MCB Bank',
    category: 'commercial',
    brandColor: '#1B5E20',
    code: 'MCB',
  },
  {
    id: 'abl',
    name: 'Allied Bank Limited (ABL)',
    shortName: 'Allied Bank',
    category: 'commercial',
    brandColor: '#004A98',
    code: 'ABL',
  },
  {
    id: 'alfalah',
    name: 'Bank Alfalah Limited',
    shortName: 'Bank Alfalah',
    category: 'commercial',
    brandColor: '#D9222A',
    code: 'BAF',
  },
  {
    id: 'al-habib',
    name: 'Bank AL Habib Limited',
    shortName: 'Bank AL Habib',
    category: 'commercial',
    brandColor: '#006B3F',
    code: 'BAH',
  },
  {
    id: 'askari',
    name: 'Askari Bank Limited',
    shortName: 'Askari Bank',
    category: 'commercial',
    brandColor: '#004B87',
    code: 'AKB',
  },
  {
    id: 'habib-metro',
    name: 'Habib Metropolitan Bank Limited',
    shortName: 'HabibMetro',
    category: 'commercial',
    brandColor: '#003B73',
    code: 'HMB',
  },
  {
    id: 'nbp',
    name: 'National Bank of Pakistan (NBP)',
    shortName: 'NBP',
    category: 'commercial',
    brandColor: '#00703C',
    code: 'NBP',
  },
  {
    id: 'bop',
    name: 'The Bank of Punjab (BOP)',
    shortName: 'Bank of Punjab',
    category: 'commercial',
    brandColor: '#E87722',
    code: 'BOP',
  },
  {
    id: 'bok',
    name: 'The Bank of Khyber (BOK)',
    shortName: 'Bank of Khyber',
    category: 'commercial',
    brandColor: '#006F44',
    code: 'BOK',
  },
  {
    id: 'js-bank',
    name: 'JS Bank Limited',
    shortName: 'JS Bank',
    category: 'commercial',
    brandColor: '#1D3C6A',
    code: 'JSB',
  },
  {
    id: 'soneri',
    name: 'Soneri Bank Limited',
    shortName: 'Soneri Bank',
    category: 'commercial',
    brandColor: '#D4A017',
    code: 'SNB',
  },
  {
    id: 'scb',
    name: 'Standard Chartered Bank Pakistan',
    shortName: 'Standard Chartered',
    category: 'commercial',
    brandColor: '#0072AA',
    code: 'SCB',
  },
  {
    id: 'silkbank',
    name: 'Silkbank Limited',
    shortName: 'Silkbank',
    category: 'commercial',
    brandColor: '#6D2077',
    code: 'SLK',
  },
  {
    id: 'makramah',
    name: 'Bank Makramah Limited (Summit Bank)',
    shortName: 'Bank Makramah',
    category: 'commercial',
    brandColor: '#2B3990',
    code: 'BML',
  },
  {
    id: 'sindh-bank',
    name: 'Sindh Bank Limited',
    shortName: 'Sindh Bank',
    category: 'commercial',
    brandColor: '#006A4E',
    code: 'SDB',
  },
  {
    id: 'samba',
    name: 'Samba Bank Limited',
    shortName: 'Samba Bank',
    category: 'commercial',
    brandColor: '#6C1D5F',
    code: 'SMB',
  },
  {
    id: 'citi',
    name: 'Citibank N.A. Pakistan',
    shortName: 'Citibank',
    category: 'commercial',
    brandColor: '#003B70',
    code: 'CTB',
  },
  {
    id: 'fwbl',
    name: 'First Women Bank Limited',
    shortName: 'First Women Bank',
    category: 'commercial',
    brandColor: '#8C1D40',
    code: 'FWB',
  },
  {
    id: 'ztbl',
    name: 'Zarai Taraqiati Bank Limited (ZTBL)',
    shortName: 'ZTBL',
    category: 'commercial',
    brandColor: '#2E7D32',
    code: 'ZTB',
  },
  {
    id: 'sme',
    name: 'SME Bank Limited',
    shortName: 'SME Bank',
    category: 'commercial',
    brandColor: '#37474F',
    code: 'SME',
  },

  // Microfinance Banks
  {
    id: 'telenor-mfb',
    name: 'Telenor Microfinance Bank',
    shortName: 'Telenor Microfinance',
    category: 'microfinance',
    brandColor: '#009FDF',
    code: 'TMB',
  },
  {
    id: 'mobilink-mfb',
    name: 'Mobilink Microfinance Bank',
    shortName: 'Mobilink Microfinance',
    category: 'microfinance',
    brandColor: '#C8102E',
    code: 'MMB',
  },
  {
    id: 'khushhali',
    name: 'Khushhali Microfinance Bank',
    shortName: 'Khushhali Bank',
    category: 'microfinance',
    brandColor: '#008542',
    code: 'KMB',
  },
  {
    id: 'u-mfb',
    name: 'U Microfinance Bank Limited',
    shortName: 'U Microfinance',
    category: 'microfinance',
    brandColor: '#F58220',
    code: 'UMB',
  },
  {
    id: 'finca-mfb',
    name: 'FINCA Microfinance Bank',
    shortName: 'FINCA Bank',
    category: 'microfinance',
    brandColor: '#004A8F',
    code: 'FMB',
  },
  {
    id: 'nrsp-mfb',
    name: 'NRSP Microfinance Bank',
    shortName: 'NRSP Bank',
    category: 'microfinance',
    brandColor: '#1E6B3B',
    code: 'NRS',
  },
  {
    id: 'hbl-mfb',
    name: 'HBL Microfinance Bank (FMFB)',
    shortName: 'HBL Microfinance',
    category: 'microfinance',
    brandColor: '#007B5F',
    code: 'HMF',
  },
  {
    id: 'apna-mfb',
    name: 'Apna Microfinance Bank',
    shortName: 'Apna Bank',
    category: 'microfinance',
    brandColor: '#0054A6',
    code: 'AMB',
  },
  {
    id: 'pak-oman-mfb',
    name: 'Pak Oman Microfinance Bank',
    shortName: 'Pak Oman Bank',
    category: 'microfinance',
    brandColor: '#006847',
    code: 'POM',
  },
  {
    id: 'sindh-mfb',
    name: 'Sindh Microfinance Bank',
    shortName: 'Sindh Microfinance',
    category: 'microfinance',
    brandColor: '#1B5E20',
    code: 'SMF',
  },
];

export const CATEGORY_LABELS: Record<BankCategory, string> = {
  wallet: 'Wallets',
  commercial: 'Commercial Banks',
  islamic: 'Islamic Banks',
  microfinance: 'Microfinance',
};

export function formatAmountParts(amount: number): { integer: string; decimals: string } {
  const safe = Number.isFinite(amount) && amount >= 0 ? amount : 0;
  const fixed = safe.toFixed(2);
  const [intRaw, dec] = fixed.split('.');
  const integer = Number(intRaw).toLocaleString('en-US');
  return { integer, decimals: `.${dec}` };
}

export function formatAccountDisplay(account: string, shouldMask: boolean): string {
  const clean = account.trim();
  if (!shouldMask || clean.length <= 6) {
    return clean;
  }
  const start = clean.slice(0, 2);
  const end = clean.slice(-4);
  const starsCount = Math.max(4, Math.min(18, clean.length - 6));
  return `${start}${'*'.repeat(starsCount)}${end}`;
}

export function formatLiveDateTime(isoString: string): {
  dateStr: string;
  fullDateStr: string;
  timeStr: string;
  combined: string;
} {
  const date = new Date(isoString);
  const dateStr = date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const fullDateStr = date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
  const timeStr = date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  return {
    dateStr,
    fullDateStr,
    timeStr,
    combined: `${dateStr} • ${timeStr}`,
  };
}

export function generateTransactionId(): string {
  const digits = Math.floor(1000000000 + Math.random() * 9000000000);
  return `SIM-${digits}`;
}
