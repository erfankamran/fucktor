export interface IranianBank {
  id: string;
  name: string;
  shortName: string;
  color: string;
  accentBg: string;
  cardPrefixes: string[];
}

export const IRANIAN_BANKS: IranianBank[] = [
  {
    id: 'melli',
    name: 'بانک ملی ایران',
    shortName: 'ملی',
    color: '#0A74DA',
    accentBg: '#EBF5FF',
    cardPrefixes: ['603799', '170019'],
  },
  {
    id: 'mellat',
    name: 'بانک ملت',
    shortName: 'ملت',
    color: '#D1121F',
    accentBg: '#FDF2F2',
    cardPrefixes: ['610433', '991975'],
  },
  {
    id: 'saderat',
    name: 'بانک صادرات ایران',
    shortName: 'صادرات',
    color: '#153E75',
    accentBg: '#EFF6FF',
    cardPrefixes: ['603769'],
  },
  {
    id: 'tejarat',
    name: 'بانک تجارت',
    shortName: 'تجارت',
    color: '#0D6838',
    accentBg: '#ECFDF5',
    cardPrefixes: ['585983', '627353'],
  },
  {
    id: 'sepah',
    name: 'بانک سپه',
    shortName: 'سپه',
    color: '#D97706',
    accentBg: '#FFFBEB',
    cardPrefixes: ['589210'],
  },
  {
    id: 'keshavarzi',
    name: 'بانک کشاورزی',
    shortName: 'کشاورزی',
    color: '#16A34A',
    accentBg: '#F0FDF4',
    cardPrefixes: ['603770', '639217'],
  },
  {
    id: 'maskan',
    name: 'بانک مسکن',
    shortName: 'مسکن',
    color: '#EA580C',
    accentBg: '#FFF7ED',
    cardPrefixes: ['628023'],
  },
  {
    id: 'refah',
    name: 'بانک رفاه کارگران',
    shortName: 'رفاه',
    color: '#2563EB',
    accentBg: '#EFF6FF',
    cardPrefixes: ['589463'],
  },
  {
    id: 'saman',
    name: 'بانک سامان',
    shortName: 'سامان',
    color: '#0284C7',
    accentBg: '#F0F9FF',
    cardPrefixes: ['621986'],
  },
  {
    id: 'pasargad',
    name: 'بانک پاسارگاد',
    shortName: 'پاسارگاد',
    color: '#EAB308',
    accentBg: '#FEFCE8',
    cardPrefixes: ['502229', '639347'],
  },
  {
    id: 'parsian',
    name: 'بانک پارسیان',
    shortName: 'پارسیان',
    color: '#9333EA',
    accentBg: '#FAF5FF',
    cardPrefixes: ['622106', '639194', '627884'],
  },
  {
    id: 'eghtesad_novin',
    name: 'بانک اقتصاد نوین',
    shortName: 'اقتصاد نوین',
    color: '#4F46E5',
    accentBg: '#EEF2FF',
    cardPrefixes: ['627412'],
  },
  {
    id: 'ayandeh',
    name: 'بانک آینده',
    shortName: 'آینده',
    color: '#B45309',
    accentBg: '#FEF3C7',
    cardPrefixes: ['636214'],
  },
  {
    id: 'shahr',
    name: 'بانک شهر',
    shortName: 'شهر',
    color: '#DC2626',
    accentBg: '#FEF2F2',
    cardPrefixes: ['502806', '504706'],
  },
  {
    id: 'dey',
    name: 'بانک دی',
    shortName: 'دی',
    color: '#0284C7',
    accentBg: '#F0F9FF',
    cardPrefixes: ['502938'],
  },
  {
    id: 'gardeshgari',
    name: 'بانک گردشگری',
    shortName: 'گردشگری',
    color: '#7C3AED',
    accentBg: '#F5F3FF',
    cardPrefixes: ['505416'],
  },
  {
    id: 'iran_zamin',
    name: 'بانک ایران زمین',
    shortName: 'ایران زمین',
    color: '#059669',
    accentBg: '#ECFDF5',
    cardPrefixes: ['505785'],
  },
  {
    id: 'karafarin',
    name: 'بانک کارآفرین',
    shortName: 'کارآفرین',
    color: '#0D9488',
    accentBg: '#F0FDFA',
    cardPrefixes: ['627488', '502910'],
  },
  {
    id: 'sina',
    name: 'بانک سینا',
    shortName: 'سینا',
    color: '#0891B2',
    accentBg: '#ECFEFF',
    cardPrefixes: ['639346'],
  },
  {
    id: 'khavarmiyaneh',
    name: 'بانک خاورمیانه',
    shortName: 'خاورمیانه',
    color: '#475569',
    accentBg: '#F8FAFC',
    cardPrefixes: ['585947'],
  },
  {
    id: 'other',
    name: 'سایر بانک‌ها و موسسات اعتباری',
    shortName: 'سایر',
    color: '#64748B',
    accentBg: '#F1F5F9',
    cardPrefixes: [],
  },
];

/**
 * Converts Persian and Arabic digits to English standard ASCII digits
 */
export function toEnglishDigits(str: string | number | null | undefined): string {
  if (str === null || str === undefined) return '';
  const s = String(str);
  if (!s) return '';
  const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  let result = s;
  for (let i = 0; i < 10; i++) {
    result = result.replace(new RegExp(persianDigits[i], 'g'), i.toString());
    result = result.replace(new RegExp(arabicDigits[i], 'g'), i.toString());
  }
  return result;
}

/**
 * Converts English digits to Persian standard digits
 */
export function toPersianDigits(str: string | number | null | undefined): string {
  if (str === null || str === undefined) return '';
  const s = String(str);
  if (!s) return '';
  const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return s.replace(/\d/g, (d) => persianDigits[parseInt(d, 10)] || d);
}

/**
 * Normalizes a card number string (removes spaces, dashes, non-digits)
 */
export function normalizeCardNumber(card: string | number | null | undefined): string {
  if (card === null || card === undefined) return '';
  const english = toEnglishDigits(card);
  return english.replace(/\D/g, '').slice(0, 16);
}

/**
 * Formats a 16-digit card number for display:
 * 6037991234567890 -> ۶۰۳۷-۹۹۱۲-۳۴۵۶-۷۸۹۰
 * or masked: ۶۰۳۷-****-****-۷۸۹۰
 */
export function formatCardNumber(card: string | number | null | undefined, options?: { masked?: boolean; usePersian?: boolean }): string {
  const clean = normalizeCardNumber(card);
  if (!clean) return '';

  const { masked = false, usePersian = true } = options || {};

  let parts: string[] = [];
  if (clean.length <= 4) {
    parts = [clean];
  } else if (clean.length <= 8) {
    parts = [clean.slice(0, 4), clean.slice(4)];
  } else if (clean.length <= 12) {
    parts = [clean.slice(0, 4), clean.slice(4, 8), clean.slice(8)];
  } else {
    if (masked) {
      parts = [clean.slice(0, 4), '****', '****', clean.slice(12, 16)];
    } else {
      parts = [clean.slice(0, 4), clean.slice(4, 8), clean.slice(8, 12), clean.slice(12, 16)];
    }
  }

  const joined = parts.join('-');
  return usePersian ? toPersianDigits(joined) : joined;
}

/**
 * Normalizes an Iranian IBAN string:
 * Removes spaces, dashes, ensures starts with IR and uppercase
 */
export function normalizeIban(iban: string | number | null | undefined): string {
  if (iban === null || iban === undefined) return '';
  let str = toEnglishDigits(iban).toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!str.startsWith('IR') && /^\d+$/.test(str)) {
    str = 'IR' + str;
  }
  return str.slice(0, 26);
}

/**
 * Formats an Iranian IBAN for display:
 * IR820120000000004521890123 -> IR82-0120-0000-0000-4521-8901-23
 * or masked -> IR82-****-****-****-****-8901-23
 */
export function formatIban(iban: string | number | null | undefined, options?: { masked?: boolean; usePersianDigits?: boolean }): string {
  const clean = normalizeIban(iban);
  if (!clean) return '';

  const { masked = false, usePersianDigits = false } = options || {};

  // Split into chunks of 4 after IRxx
  const prefix = clean.slice(0, 4); // IRxx
  const rest = clean.slice(4); // remaining digits

  const chunks: string[] = [];
  for (let i = 0; i < rest.length; i += 4) {
    chunks.push(rest.slice(i, i + 4));
  }

  if (masked && chunks.length >= 4) {
    const maskedChunks = chunks.map((chunk, idx) => {
      if (idx > 0 && idx < chunks.length - 1) return '****';
      return chunk;
    });
    const result = [prefix, ...maskedChunks].join('-');
    return usePersianDigits ? toPersianDigits(result) : result;
  }

  const result = [prefix, ...chunks].filter(Boolean).join('-');
  return usePersianDigits ? toPersianDigits(result) : result;
}

/**
 * Validates Iranian IBAN structure:
 * Total length 26 chars, starts with IR, followed by 24 digits
 */
export function validateIban(iban: string): { isValid: boolean; error?: string } {
  const clean = normalizeIban(iban);
  if (!clean) {
    return { isValid: false, error: 'شماره شبا الزامی است.' };
  }
  if (!clean.startsWith('IR')) {
    return { isValid: false, error: 'شماره شبا باید با حروف IR آغاز شود.' };
  }
  if (clean.length !== 26) {
    return { isValid: false, error: 'طول شماره شبا باید دقیقاً ۲۶ کاراکتر (IR به همراه ۲۴ رقم) باشد.' };
  }
  const digits = clean.slice(2);
  if (!/^\d{24}$/.test(digits)) {
    return { isValid: false, error: 'شماره شبا پس از IR فقط باید شامل ارقام باشد.' };
  }

  // Mod-97 checksum validation (ISO 7064)
  try {
    // Move first 4 characters to end: IRxx -> digits + 1827xx
    // I = 18, R = 27 -> IR = "1827"
    const rearranged = digits + '1827' + clean.slice(2, 4);
    let remainder = 0;
    for (let i = 0; i < rearranged.length; i++) {
      remainder = (remainder * 10 + parseInt(rearranged[i], 10)) % 97;
    }
    if (remainder !== 1) {
      return { isValid: false, error: 'ارقام شماره شبا طبق الگوریتم استاندارد بانکی نامعتبر است.' };
    }
  } catch (e) {
    // Fallback to structure validation
  }

  return { isValid: true };
}

/**
 * Validates Card Number length (16 digits)
 */
export function validateCardNumber(cardNumber: string): { isValid: boolean; error?: string } {
  const clean = normalizeCardNumber(cardNumber);
  if (!clean) {
    return { isValid: false, error: 'شماره کارت الزامی است.' };
  }
  if (clean.length !== 16) {
    return { isValid: false, error: 'شماره کارت بانکی باید دقیقاً ۱۶ رقم باشد.' };
  }
  return { isValid: true };
}

/**
 * Tries to identify the bank name based on the first 6 digits of the card number
 */
export function detectBankFromCard(cardNumber: string): IranianBank | undefined {
  const clean = normalizeCardNumber(cardNumber);
  if (clean.length < 6) return undefined;
  const prefix = clean.slice(0, 6);
  return IRANIAN_BANKS.find((b) => b.cardPrefixes.includes(prefix));
}
