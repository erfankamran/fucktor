import jsPDF from 'jspdf';
import html2canvas from 'html2canvas-pro';
import { Invoice, Quotation, BusinessProfile, InvoiceTemplateType, TemplateOrientation } from '../types';

export interface PDFGenerationOptions {
  elementId?: string;
  documentNumber: string;
  documentType?: 'invoice' | 'quotation';
  orientation?: TemplateOrientation;
  showStamp?: boolean;
  showSignature?: boolean;
}

export interface PDFGenerationResult {
  success: boolean;
  fileName: string;
  blob?: Blob;
  dataUrl?: string;
  error?: string;
}

/**
 * Generates an actual A4 PDF from the rendered invoice DOM node
 * Preserves full Persian text, RTL styling, table formats, stamps and signatures.
 */
export async function generateInvoicePDF(
  options: PDFGenerationOptions
): Promise<PDFGenerationResult> {
  const {
    elementId = 'printable-invoice',
    documentNumber,
    documentType = 'invoice',
    orientation = 'vertical',
  } = options;

  const isQuotation = documentType === 'quotation';
  const prefix = isQuotation ? 'Quotation' : 'Invoice';
  const cleanDocNumber = String(documentNumber || '').replace(/[^a-zA-Z0-9_-]/g, '');
  const fileName = `${prefix}-${cleanDocNumber || 'Doc'}.pdf`;

  try {
    const targetElement = document.getElementById(elementId);
    if (!targetElement) {
      throw new Error(`عنصر فاکتور با شناسه ${elementId} در صفحه یافت نشد.`);
    }

    const isLandscape = orientation === 'horizontal';
    const targetWidthPx = isLandscape ? 1123 : 794; // Standard A4 pixel width at 96dpi

    // Capture using html2canvas with ultra crisp scale
    const canvas = await html2canvas(targetElement, {
      scale: 2.5, // 2.5x scale for high-DPI crisp print resolution
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      logging: false,
      windowWidth: targetWidthPx + 100,
      onclone: (clonedDoc) => {
        const el = clonedDoc.getElementById(elementId);
        if (el) {
          // Reset any responsive preview scale wrapper so html2canvas captures 1:1 native A4 dimensions
          const scaleWrapper = el.closest('[data-scale-wrapper="true"]') as HTMLElement | null;
          if (scaleWrapper) {
            scaleWrapper.style.transform = 'none';
            scaleWrapper.style.position = 'static';
            scaleWrapper.style.width = `${targetWidthPx}px`;
            scaleWrapper.style.height = 'auto';
          }
          const outerPreview = scaleWrapper?.parentElement as HTMLElement | null;
          if (outerPreview) {
            outerPreview.style.height = 'auto';
            outerPreview.style.overflow = 'visible';
            outerPreview.style.width = `${targetWidthPx}px`;
          }

          // Normalize to authentic physical A4 sheet: remove web artifacts
          el.style.width = `${targetWidthPx}px`;
          el.style.maxWidth = `${targetWidthPx}px`;
          el.style.borderRadius = '0px';
          el.style.boxShadow = 'none';
          el.style.margin = '0 auto';
          el.style.backgroundColor = '#ffffff';
          el.style.letterSpacing = '0';
          el.style.fontFamily = "'Morabba', 'Rubik', 'Vazirmatn', 'Tahoma', sans-serif";

          // Strip any residual box-shadows from child cards inside the cloned document
          const shadowedElements = el.querySelectorAll('*');
          shadowedElements.forEach((node: any) => {
            if (node.style) {
              node.style.boxShadow = 'none';
            }
          });
        }
      },
    });

    const pdf = new jsPDF({
      orientation: isLandscape ? 'landscape' : 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    const pageWidth = isLandscape ? 297 : 210;
    const pageHeight = isLandscape ? 210 : 297;

    // 8mm balanced margins for official paper look
    const margin = 8;
    const printableWidth = pageWidth - margin * 2;
    const printableHeight = pageHeight - margin * 2;

    // Calculate scaled image height preserving exact aspect ratio
    const imgHeight = (canvas.height * printableWidth) / canvas.width;

    const imgData = canvas.toDataURL('image/jpeg', 0.98);

    // If single page fits cleanly
    if (imgHeight <= printableHeight) {
      pdf.addImage(imgData, 'JPEG', margin, margin, printableWidth, imgHeight);
    } else if (imgHeight <= printableHeight * 1.12) {
      // If content is just slightly taller than 1 page, fit to page without cutting
      const fittedWidth = (printableHeight * canvas.width) / canvas.height;
      const xOffset = margin + (printableWidth - fittedWidth) / 2;
      pdf.addImage(imgData, 'JPEG', xOffset, margin, fittedWidth, printableHeight);
    } else {
      // Multi-page document handling
      let remainingHeight = imgHeight;
      let currentPosition = 0;

      while (remainingHeight > 0) {
        if (currentPosition > 0) {
          pdf.addPage();
        }

        // Add page slice
        pdf.addImage(
          imgData,
          'JPEG',
          margin,
          margin - currentPosition,
          printableWidth,
          imgHeight
        );

        remainingHeight -= printableHeight;
        currentPosition += printableHeight;
      }
    }

    // Save and download automatically
    pdf.save(fileName);

    const pdfBlob = pdf.output('blob');
    const dataUrl = pdf.output('datauristring');

    return {
      success: true,
      fileName,
      blob: pdfBlob,
      dataUrl,
    };
  } catch (error: any) {
    console.error('PDF Generation Error:', error);
    return {
      success: false,
      fileName,
      error: error?.message || 'خطا در ساخت فایل PDF فاکتور',
    };
  }
}

/**
 * Helper to check if native mobile sharing of a generated PDF file is supported
 */
export async function sharePdfFile(blob: Blob, fileName: string, title: string, text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.share && navigator.canShare) {
    try {
      const file = new File([blob], fileName, { type: 'application/pdf' });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({
          title,
          text,
          files: [file],
        });
        return true;
      }
    } catch (e) {
      console.warn('Native file share cancelled or unsupported, fallback to regular share:', e);
    }
  }
  return false;
}
