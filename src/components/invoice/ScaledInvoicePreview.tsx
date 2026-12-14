import React, { useEffect, useRef, useState } from 'react';
import { Invoice, Quotation, BusinessProfile, InvoiceTemplateType, TemplateOrientation } from '../../types';
import { PrintableInvoice } from './PrintableInvoice';

interface ScaledInvoicePreviewProps {
  invoice: Invoice | Quotation;
  business: BusinessProfile;
  template?: InvoiceTemplateType;
  orientation?: TemplateOrientation;
  showStamp?: boolean;
  showSignature?: boolean;
  id?: string;
  className?: string;
}

export const ScaledInvoicePreview: React.FC<ScaledInvoicePreviewProps> = ({
  invoice,
  business,
  template,
  orientation,
  showStamp,
  showSignature,
  id = 'printable-invoice',
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [sheetHeight, setSheetHeight] = useState<number | undefined>(undefined);

  const isHorizontal =
    orientation === 'horizontal' ||
    template?.startsWith('horizontal-') ||
    invoice.orientation === 'horizontal' ||
    invoice.template?.startsWith('horizontal-');

  const nativeWidth = isHorizontal ? 1040 : 760;

  useEffect(() => {
    const updateScale = () => {
      if (!containerRef.current || !sheetRef.current) return;
      const availableWidth = containerRef.current.clientWidth;
      if (availableWidth <= 0) return;
      const nextScale = Math.min(1, availableWidth / nativeWidth);
      setScale(nextScale);
      const rawHeight = sheetRef.current.offsetHeight;
      if (rawHeight > 0) {
        setSheetHeight(Math.ceil(rawHeight * nextScale));
      }
    };

    updateScale();

    const observer = new ResizeObserver(() => {
      updateScale();
    });

    if (containerRef.current) observer.observe(containerRef.current);
    if (sheetRef.current) observer.observe(sheetRef.current);

    return () => observer.disconnect();
  }, [nativeWidth, invoice, template, orientation, showStamp, showSignature]);

  return (
    <div
      ref={containerRef}
      className={`w-full overflow-hidden relative ${className}`}
      style={{ height: sheetHeight ? `${sheetHeight}px` : 'auto' }}
    >
      <div
        ref={sheetRef}
        data-scale-wrapper="true"
        style={{
          width: `${nativeWidth}px`,
          transform: `scale(${scale})`,
          transformOrigin: 'top right',
          position: 'absolute',
          top: 0,
          right: 0,
        }}
      >
        <PrintableInvoice
          id={id}
          invoice={invoice}
          business={business}
          template={template}
          orientation={orientation}
          showStamp={showStamp}
          showSignature={showSignature}
        />
      </div>
    </div>
  );
};
