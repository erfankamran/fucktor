import { InvoiceTemplateType, TemplateOrientation } from '../types';

export interface TemplateDefinition {
  id: InvoiceTemplateType;
  name: string;
  orientation: TemplateOrientation;
  categoryName: string;
  badge: string;
  description: string;
  color: string;
}

export const INVOICE_TEMPLATES: TemplateDefinition[] = [
  {
    id: 'vertical-classic',
    name: 'قالب عمودی (A4 پرتره)',
    orientation: 'vertical',
    categoryName: 'عمودی — رسمی استاندارد',
    badge: 'استاندارد بازار ایران',
    description:
      'چیدمان عمودی رسمی با سربرگ بسمه تعالی، کادر فروشنده و خریدار، جدول کامل اقلام، مبلغ به حروف و محل مهر و امضا.',
    color: '#0f172a',
  },
  {
    id: 'horizontal-classic',
    name: 'قالب افقی (A4 لنداسکیپ)',
    orientation: 'horizontal',
    categoryName: 'افقی — عریض تجاری',
    badge: 'عریض و رسمی',
    description:
      'چیدمان افقی عریض مناسب فاکتورهای با شرح طولانی، نمایش دو ستونه فروشنده و خریدار و جدول پهن اقلام.',
    color: '#1e293b',
  },
];

export function normalizeTemplateId(id?: InvoiceTemplateType | string): InvoiceTemplateType {
  if (!id) return 'vertical-classic';
  if (id.startsWith('horizontal-')) return 'horizontal-classic';
  return 'vertical-classic';
}

export function getTemplateById(id: InvoiceTemplateType): TemplateDefinition {
  const normalizedId = normalizeTemplateId(id);
  return (
    INVOICE_TEMPLATES.find((t) => t.id === normalizedId) ||
    INVOICE_TEMPLATES[0]
  );
}

export function getTemplatesByOrientation(orientation: TemplateOrientation): TemplateDefinition[] {
  return INVOICE_TEMPLATES.filter((t) => t.orientation === orientation);
}
