import { PAKISTAN_BANKS, PakistanBank } from '../data/pakistanBanks';

export interface ParsedQrPayment {
  receiverName?: string;
  accountNumber?: string;
  amount?: string;
  bank?: PakistanBank;
  rawText: string;
}

const IBAN_BANK_CODES: Record<string, string> = {
  MEZN: 'meezan',
  HABB: 'hbl',
  UNIL: 'ubl',
  MUCB: 'mcb',
  ABPA: 'abl',
  ALFH: 'alfalah',
  BAHL: 'al-habib',
  ASCM: 'askari',
  FAYS: 'faysal-bank',
  BKIP: 'bankislami',
  DUIB: 'dubai-islamic',
  AIIN: 'al-baraka',
  MCIB: 'mcb-islamic',
  MPBL: 'habib-metro',
  NBPA: 'nbp',
  BPUN: 'bop',
  KHYB: 'bok',
  JSBL: 'js-bank',
  SONE: 'soneri',
  SCBL: 'scb',
  SAUD: 'silkbank',
  SUMB: 'makramah',
  SIND: 'sindh-bank',
  SAMB: 'samba',
  TMFB: 'easypaisa',
  JCMA: 'jazzcash',
  SADA: 'sadapay',
  NAYA: 'nayapay',
  UMBL: 'upaisa',
  KHBL: 'khushhali',
  FINC: 'finca-mfb',
  NRSP: 'nrsp-mfb',
  FMFB: 'hbl-mfb',
};

function findBankByText(text: string): PakistanBank | undefined {
  const lower = text.toLowerCase();

  // Check Pakistani IBAN bank code (PK + 2 digits + 4 letter bank code)
  const ibanMatch = text.toUpperCase().match(/PK\d{2}([A-Z]{4})[A-Z0-9]{10,20}/);
  if (ibanMatch) {
    const code = ibanMatch[1];
    const mappedId = IBAN_BANK_CODES[code];
    if (mappedId) {
      const found = PAKISTAN_BANKS.find((b) => b.id === mappedId);
      if (found) return found;
    }
  }

  // Match bank name, shortName, or code
  return PAKISTAN_BANKS.find(
    (b) =>
      lower.includes(b.name.toLowerCase()) ||
      lower.includes(b.shortName.toLowerCase()) ||
      (b.code.length >= 3 && new RegExp(`\\b${b.code.toLowerCase()}\\b`).test(lower))
  );
}

function parseEmvTlv(payload: string): Record<string, string> {
  const result: Record<string, string> = {};
  let index = 0;
  while (index + 4 <= payload.length) {
    const tag = payload.slice(index, index + 2);
    const lenStr = payload.slice(index + 2, index + 4);
    const len = Number.parseInt(lenStr, 10);
    if (!Number.isFinite(len) || len <= 0 || index + 4 + len > payload.length) {
      break;
    }
    result[tag] = payload.slice(index + 4, index + 4 + len);
    index += 4 + len;
  }
  return result;
}

export function parsePaymentQr(raw: string): ParsedQrPayment {
  const trimmed = raw.trim();
  const parsed: ParsedQrPayment = { rawText: trimmed };

  // 1. Try JSON payload
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    try {
      const obj = JSON.parse(trimmed) as Record<string, unknown>;
      if (typeof obj.name === 'string') parsed.receiverName = obj.name;
      if (typeof obj.receiverName === 'string') parsed.receiverName = obj.receiverName;
      if (typeof obj.account === 'string') parsed.accountNumber = obj.account;
      if (typeof obj.accountNumber === 'string') parsed.accountNumber = obj.accountNumber;
      if (typeof obj.iban === 'string') parsed.accountNumber = obj.iban;
      if (typeof obj.mobile === 'string') parsed.accountNumber = obj.mobile;
      if (obj.amount !== undefined) parsed.amount = String(obj.amount);
      if (typeof obj.bank === 'string') {
        parsed.bank = findBankByText(obj.bank);
      } else if (parsed.accountNumber) {
        parsed.bank = findBankByText(parsed.accountNumber);
      }
      return parsed;
    } catch {
      // Continue to other parsers
    }
  }

  // 2. Try URL / deep-link query params
  if (trimmed.includes('://') || trimmed.includes('?')) {
    try {
      const queryPart = trimmed.includes('?') ? trimmed.split('?')[1] : '';
      const params = new URLSearchParams(queryPart);
      const name = params.get('name') || params.get('pn') || params.get('receiver');
      const account =
        params.get('account') ||
        params.get('iban') ||
        params.get('pa') ||
        params.get('mobile') ||
        params.get('to');
      const amount = params.get('amount') || params.get('am');
      const bankStr = params.get('bank') || params.get('bankName');

      if (name) parsed.receiverName = name;
      if (account) parsed.accountNumber = account;
      if (amount && /^\d+(\.\d{1,2})?$/.test(amount)) parsed.amount = amount;
      if (bankStr) parsed.bank = findBankByText(bankStr);
      if (!parsed.bank && account) parsed.bank = findBankByText(account);
      if (parsed.receiverName || parsed.accountNumber || parsed.amount) {
        return parsed;
      }
    } catch {
      // Continue
    }
  }

  // 3. Try EMVCo / Raast TLV QR format (starts with 000201)
  if (trimmed.startsWith('0002')) {
    const tlv = parseEmvTlv(trimmed);
    if (tlv['59']) {
      parsed.receiverName = tlv['59'].trim();
    }
    if (tlv['54'] && /^\d+(\.\d{1,2})?$/.test(tlv['54'])) {
      parsed.amount = tlv['54'];
    }
    // Check merchant/Raast account tags 26..51
    for (let t = 26; t <= 51; t++) {
      const tagKey = String(t);
      if (tlv[tagKey]) {
        const subTlv = parseEmvTlv(tlv[tagKey]);
        const subValues = Object.values(subTlv);
        const ibanVal = subValues.find((v) => /PK\d{2}[A-Z]{4}[A-Z0-9]{10,20}/i.test(v));
        const phoneVal = subValues.find((v) => /03\d{9}/.test(v));
        const fallbackVal = subValues.find((v) => v.length >= 8 && /\d{6,}/.test(v));
        if (ibanVal) {
          parsed.accountNumber = ibanVal.toUpperCase();
          parsed.bank = findBankByText(ibanVal);
          break;
        }
        if (phoneVal) {
          parsed.accountNumber = phoneVal;
          break;
        }
        if (fallbackVal && !parsed.accountNumber) {
          parsed.accountNumber = fallbackVal;
        }
      }
    }
    if (!parsed.bank) {
      parsed.bank = findBankByText(trimmed);
    }
    if (parsed.receiverName || parsed.accountNumber || parsed.amount) {
      return parsed;
    }
  }

  // 4. Plain text fallback (extract IBAN, 03XX number, labeled lines, amount)
  const ibanMatch = trimmed.match(/PK\d{2}[A-Z]{4}[A-Z0-9]{10,20}/i);
  const mobileMatch = trimmed.match(/\b(03\d{2}[-\s]?\d{7})\b/);
  const digitsMatch = trimmed.match(/\b\d{10,20}\b/);

  if (ibanMatch) {
    parsed.accountNumber = ibanMatch[0].toUpperCase();
  } else if (mobileMatch) {
    parsed.accountNumber = mobileMatch[1].replace(/[-\s]/g, '');
  } else if (digitsMatch) {
    parsed.accountNumber = digitsMatch[0];
  }

  parsed.bank = findBankByText(trimmed);

  // Look for labeled lines e.g. "Name: Ali", "Amount: 5000"
  const lines = trimmed.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  for (const line of lines) {
    const nameMatch = line.match(/^(?:name|title|receiver|to)\s*[:=-]\s*(.+)$/i);
    if (nameMatch && !parsed.receiverName) {
      parsed.receiverName = nameMatch[1].trim();
    }
    const amtMatch = line.match(/^(?:amount|rs|pkr)\s*[:=-]\s*(?:rs\.?\s*)?(\d+(?:\.\d{1,2})?)$/i);
    if (amtMatch && !parsed.amount) {
      parsed.amount = amtMatch[1];
    }
  }

  // If still no receiverName and there's a short alpha-only line, capture it
  if (!parsed.receiverName) {
    const alphaLine = lines.find(
      (l) => /^[A-Za-z\s.]{3,40}$/.test(l) && !findBankByText(l)
    );
    if (alphaLine) parsed.receiverName = alphaLine;
  }

  return parsed;
}
