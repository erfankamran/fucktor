// Predefined professional Persian stamps & signatures as SVG data URIs
// Ensures crystal clear rendering in HTML and PDF export

export const defaultStampPresets = [
  {
    id: 'stamp-blue',
    name: 'مهر رسمی شرکتی (آبی)',
    url: `data:image/svg+xml;utf8,${encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="160" height="160">
        <circle cx="80" cy="80" r="74" fill="none" stroke="#1d4ed8" stroke-width="3.5" stroke-dasharray="8 4" opacity="0.88" />
        <circle cx="80" cy="80" r="67" fill="none" stroke="#1d4ed8" stroke-width="2" opacity="0.88" />
        <circle cx="80" cy="80" r="48" fill="none" stroke="#1d4ed8" stroke-width="1.5" opacity="0.88" />
        <path id="curve-top" d="M 28 80 A 52 52 0 0 1 132 80" fill="none" />
        <path id="curve-bot" d="M 132 80 A 52 52 0 0 1 28 80" fill="none" />
        <text font-family="Morabba, Rubik, Vazirmatn, Tahoma, sans-serif" font-size="11" font-weight="bold" fill="#1d4ed8" text-anchor="middle">
          <textPath href="#curve-top" startOffset="50%">شرکت پارس نوین سهامی خاص</textPath>
        </text>
        <text font-family="Morabba, Rubik, Vazirmatn, Tahoma, sans-serif" font-size="10" fill="#1d4ed8" text-anchor="middle">
          <textPath href="#curve-bot" startOffset="50%">شماره ثبت ۴۸۹۳۲۰ • تایید شد</textPath>
        </text>
        <text x="80" y="74" font-family="Morabba, Rubik, Vazirmatn, Tahoma, sans-serif" font-size="12" font-weight="900" fill="#1d4ed8" text-anchor="middle">
          امور مالی
        </text>
        <text x="80" y="92" font-family="Morabba, Rubik, Vazirmatn, Tahoma, sans-serif" font-size="11" font-weight="bold" fill="#1d4ed8" text-anchor="middle">
          و حسابداری
        </text>
        <circle cx="28" cy="80" r="2.5" fill="#1d4ed8" />
        <circle cx="132" cy="80" r="2.5" fill="#1d4ed8" />
      </svg>
    `)}`,
  },
  {
    id: 'stamp-red',
    name: 'مهر بازرگانی مهر و موم (قرمز)',
    url: `data:image/svg+xml;utf8,${encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="160" height="160">
        <circle cx="80" cy="80" r="74" fill="none" stroke="#dc2626" stroke-width="3" opacity="0.88" />
        <circle cx="80" cy="80" r="68" fill="none" stroke="#dc2626" stroke-width="1.5" stroke-dasharray="3 3" opacity="0.88" />
        <circle cx="80" cy="80" r="46" fill="none" stroke="#dc2626" stroke-width="2" opacity="0.88" />
        <text x="80" y="58" font-family="Morabba, Rubik, Vazirmatn, Tahoma, sans-serif" font-size="10" font-weight="bold" fill="#dc2626" text-anchor="middle">
          ★ فروشگاه معتبر ★
        </text>
        <text x="80" y="78" font-family="Morabba, Rubik, Vazirmatn, Tahoma, sans-serif" font-size="13" font-weight="900" fill="#dc2626" text-anchor="middle">
          صادر گردید
        </text>
        <text x="80" y="96" font-family="Morabba, Rubik, Vazirmatn, Tahoma, sans-serif" font-size="10" font-weight="bold" fill="#dc2626" text-anchor="middle">
          تایید و تسویه نهایی
        </text>
        <text x="80" y="112" font-family="Morabba, Rubik, Vazirmatn, Tahoma, sans-serif" font-size="9" fill="#dc2626" text-anchor="middle">
          شناسه ملی ۱۰۱۰۲۳۴۵۶۷۸
        </text>
      </svg>
    `)}`,
  },
  {
    id: 'stamp-teal',
    name: 'مهر سبز اداری و تاییدیه',
    url: `data:image/svg+xml;utf8,${encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="160" height="160">
        <rect x="10" y="10" width="140" height="140" rx="20" fill="none" stroke="#059669" stroke-width="3" stroke-dasharray="6 3" opacity="0.9" />
        <rect x="18" y="18" width="124" height="124" rx="14" fill="none" stroke="#059669" stroke-width="1.5" opacity="0.9" />
        <text x="80" y="56" font-family="Morabba, Rubik, Vazirmatn, Tahoma, sans-serif" font-size="11" font-weight="bold" fill="#059669" text-anchor="middle">
          واحد صدور فاکتور
        </text>
        <text x="80" y="80" font-family="Morabba, Rubik, Vazirmatn, Tahoma, sans-serif" font-size="15" font-weight="900" fill="#059669" text-anchor="middle">
          تایید رسمی
        </text>
        <text x="80" y="102" font-family="Morabba, Rubik, Vazirmatn, Tahoma, sans-serif" font-size="10" fill="#059669" text-anchor="middle">
          تاریخ صدور و انطباق کالا
        </text>
        <line x1="32" y1="112" x2="128" y2="112" stroke="#059669" stroke-width="1.5" />
        <text x="80" y="126" font-family="Morabba, Rubik, Vazirmatn, Tahoma, sans-serif" font-size="9" font-weight="bold" fill="#059669" text-anchor="middle">
          پارس تکنولوژی
        </text>
      </svg>
    `)}`,
  },
];

export const defaultSignaturePresets = [
  {
    id: 'sig-classic',
    name: 'امضای خطی سنتی و کشیده',
    url: `data:image/svg+xml;utf8,${encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 90" width="200" height="90">
        <path d="M 25 65 Q 45 15 75 35 T 120 40 Q 155 10 175 60 Q 140 75 110 55 T 60 70 Q 85 85 140 75" 
              fill="none" stroke="#1e3a8a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" opacity="0.9" />
        <path d="M 40 45 Q 90 20 160 30" fill="none" stroke="#1e3a8a" stroke-width="1.8" stroke-linecap="round" opacity="0.75" />
        <circle cx="165" cy="50" r="2" fill="#1e3a8a" />
      </svg>
    `)}`,
  },
  {
    id: 'sig-formal',
    name: 'امضای رسمی مدیر عامل',
    url: `data:image/svg+xml;utf8,${encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 90" width="200" height="90">
        <path d="M 30 50 C 45 15, 75 25, 80 55 C 85 75, 110 30, 130 45 C 150 60, 160 25, 175 40" 
              fill="none" stroke="#0f172a" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" opacity="0.92" />
        <path d="M 50 65 L 155 65" fill="none" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round" opacity="0.85" />
        <path d="M 125 55 Q 165 78 180 62" fill="none" stroke="#0f172a" stroke-width="2" stroke-linecap="round" opacity="0.85" />
      </svg>
    `)}`,
  },
  {
    id: 'sig-minimal',
    name: 'امضای مدرن و چابک',
    url: `data:image/svg+xml;utf8,${encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 90" width="200" height="90">
        <path d="M 35 45 Q 65 15 95 40 T 155 35 Q 170 50 145 70 T 70 60 Q 110 80 165 65" 
              fill="none" stroke="#2563eb" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.9" />
        <circle cx="168" cy="48" r="2.5" fill="#2563eb" />
      </svg>
    `)}`,
  },
];
