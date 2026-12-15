import * as pdfjsLib from 'pdfjs-dist';

// Set worker source for PDF.js using unpkg CDN with fallback
if (typeof window !== 'undefined' && pdfjsLib.GlobalWorkerOptions) {
  const version = pdfjsLib.version || '4.10.38';
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${version}/build/pdf.worker.min.mjs`;
}

export interface PDFMetadata {
  pageCount: number;
  title?: string;
  author?: string;
  pdfDoc: pdfjsLib.PDFDocumentProxy;
}

export const pdfService = {
  validatePDF(file: File): { valid: boolean; error?: string } {
    if (!file) {
      return { valid: false, error: 'لم يتم اختيار أي ملف (No file selected)' };
    }
    const isPDFType = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPDFType) {
      return { valid: false, error: 'الملف المختار ليس ملف PDF (Selected file is not a valid PDF)' };
    }
    const MAX_SIZE_MB = 100;
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      return { valid: false, error: `حجم الملف يتجاوز ${MAX_SIZE_MB} ميجابايت (File size exceeds ${MAX_SIZE_MB}MB limit)` };
    }
    return { valid: true };
  },

  async loadPDFDocument(fileOrBlob: File | Blob | ArrayBuffer): Promise<pdfjsLib.PDFDocumentProxy> {
    let arrayBuffer: ArrayBuffer;
    if (fileOrBlob instanceof ArrayBuffer) {
      arrayBuffer = fileOrBlob;
    } else {
      arrayBuffer = await fileOrBlob.arrayBuffer();
    }

    const loadingTask = pdfjsLib.getDocument({
      data: new Uint8Array(arrayBuffer),
      cMapUrl: 'https://unpkg.com/pdfjs-dist@4.10.38/cmaps/',
      cMapPacked: true,
    });

    return await loadingTask.promise;
  },

  async extractPageText(pdfDoc: pdfjsLib.PDFDocumentProxy, pageNumber: number): Promise<string> {
    try {
      const page = await pdfDoc.getPage(pageNumber);
      const textContent = await page.getTextContent();
      return textContent.items
        .map((item: any) => ('str' in item ? item.str : ''))
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();
    } catch (err) {
      console.error(`Error extracting text for page ${pageNumber}:`, err);
      return '';
    }
  },

  async renderPageToCanvas(
    pdfDoc: pdfjsLib.PDFDocumentProxy,
    pageNumber: number,
    canvas: HTMLCanvasElement,
    scale: number = 1.0
  ): Promise<void> {
    const page = await pdfDoc.getPage(pageNumber);
    const viewport = page.getViewport({ scale });
    
    const context = canvas.getContext('2d');
    if (!context) return;

    // Use device pixel ratio for sharp rendering on high DPI displays
    const outputScale = window.devicePixelRatio || 1;
    canvas.width = Math.floor(viewport.width * outputScale);
    canvas.height = Math.floor(viewport.height * outputScale);
    canvas.style.width = `${Math.floor(viewport.width)}px`;
    canvas.style.height = `${Math.floor(viewport.height)}px`;

    const transform = outputScale !== 1 ? [outputScale, 0, 0, outputScale, 0, 0] : undefined;

    const renderContext = {
      canvasContext: context,
      canvas: canvas,
      transform: transform,
      viewport: viewport,
    };

    await page.render(renderContext as any).promise;
  },

  async generateThumbnail(
    pdfDoc: pdfjsLib.PDFDocumentProxy,
    pageNumber: number,
    maxWidth: number = 200
  ): Promise<string> {
    try {
      const page = await pdfDoc.getPage(pageNumber);
      const unscaledViewport = page.getViewport({ scale: 1.0 });
      const scale = maxWidth / unscaledViewport.width;
      const viewport = page.getViewport({ scale });

      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      if (!context) return '';

      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);

      await page.render({
        canvasContext: context,
        canvas: canvas,
        viewport: viewport,
      } as any).promise;

      return canvas.toDataURL('image/jpeg', 0.8);
    } catch (err) {
      console.error(`Failed to generate thumbnail for page ${pageNumber}:`, err);
      return '';
    }
  },
};
