import { toJpeg } from 'html-to-image';
import jsPDF from 'jspdf';

export type PaperFormat = 'letter' | 'a4';

export function getPdfStageDimensions(paperFormat: PaperFormat): {
  widthPx: number;
  heightPx: number;
} {
  // Exact 920px width matched to printable area aspect ratio (with 5mm margin on each side):
  // Letter: 205.9mm x 269.4mm -> 920 * (269.4 / 205.9) ≈ 1204px
  // A4:     200.0mm x 287.0mm -> 920 * (287.0 / 200.0) = 1320px
  return {
    widthPx: 920,
    heightPx: paperFormat === 'a4' ? 1320 : 1204,
  };
}

interface GenerateMenuPdfOptions {
  sheetElements: HTMLElement[];
  paperFormat: PaperFormat;
  inkSaver: boolean;
  onProgress?: (current: number, total: number) => void;
}

async function waitForImages(elements: HTMLElement[]): Promise<void> {
  const images = elements.flatMap((el) => Array.from(el.querySelectorAll('img')));
  await Promise.all(
    images.map((img) => {
      if (img.complete && img.naturalWidth > 0) return Promise.resolve();
      return new Promise<void>((resolve) => {
        const timer = window.setTimeout(resolve, 6000);
        const done = () => {
          window.clearTimeout(timer);
          resolve();
        };
        img.addEventListener('load', done, { once: true });
        img.addEventListener('error', done, { once: true });
      });
    })
  );
}

export async function generateMenuPdf({
  sheetElements,
  paperFormat,
  inkSaver,
  onProgress,
}: GenerateMenuPdfOptions): Promise<Blob> {
  if (sheetElements.length === 0) {
    throw new Error('No hay hojas para exportar al PDF.');
  }

  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }

  await waitForImages(sheetElements);

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: paperFormat,
    compress: true,
  });

  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const bgHex = inkSaver ? '#FFFFFF' : '#F3E8D0';
  const bgRgb: [number, number, number] = inkSaver ? [255, 255, 255] : [243, 232, 208];
  const marginMm = 5;
  const availW = pageW - marginMm * 2;
  const availH = pageH - marginMm * 2;
  const { widthPx, heightPx } = getPdfStageDimensions(paperFormat);

  for (let i = 0; i < sheetElements.length; i++) {
    const el = sheetElements[i];
    onProgress?.(i + 1, sheetElements.length);

    if (i > 0) {
      doc.addPage(paperFormat, 'portrait');
    }

    doc.setFillColor(bgRgb[0], bgRgb[1], bgRgb[2]);
    doc.rect(0, 0, pageW, pageH, 'F');

    const bodyEl = el.querySelector<HTMLElement>('[data-pdf-body="true"]');
    const bodyStyle = bodyEl?.style as (CSSStyleDeclaration & { zoom?: string }) | undefined;
    const prevZoom = bodyStyle?.zoom ?? '';

    try {
      if (bodyEl && bodyEl.clientHeight > 0 && bodyEl.scrollHeight > bodyEl.clientHeight) {
        const fitRatio = Math.max(0.75, (bodyEl.clientHeight - 2) / bodyEl.scrollHeight);
        if (bodyStyle) {
          bodyStyle.zoom = String(fitRatio);
        }
      }

      const dataUrl = await toJpeg(el, {
        pixelRatio: 2.3,
        quality: 0.94,
        backgroundColor: bgHex,
        width: widthPx,
        height: heightPx,
        includeQueryParams: true,
        fetchRequestInit: {
          credentials: 'same-origin',
        },
      });

      doc.addImage(dataUrl, 'JPEG', marginMm, marginMm, availW, availH, undefined, 'FAST');
    } finally {
      if (bodyStyle) {
        bodyStyle.zoom = prevZoom;
      }
    }
  }

  return doc.output('blob');
}
