import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import { pdfService } from '../services/pdfService';
import { ZoomIn, ZoomOut, RotateCw, Maximize2, RefreshCw, AlertTriangle } from 'lucide-react';

interface PDFCanvasProps {
  blob: Blob | null;
  pageNumber: number;
  onPageCountDetected?: (count: number) => void;
  className?: string;
}

export const PDFCanvas: React.FC<PDFCanvasProps> = ({
  blob,
  pageNumber,
  onPageCountDetected,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  
  const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [scale, setScale] = useState<number>(1.2);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [rotation, setRotation] = useState<number>(0);

  // Load PDF Document when Blob changes
  useEffect(() => {
    let isMounted = true;
    if (!blob) {
      setPdfDoc(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    pdfService
      .loadPDFDocument(blob)
      .then((doc) => {
        if (!isMounted) return;
        setPdfDoc(doc);
        setIsLoading(false);
        if (onPageCountDetected) {
          onPageCountDetected(doc.numPages);
        }
      })
      .catch((err) => {
        if (!isMounted) return;
        console.error('Error loading PDF document in canvas:', err);
        setError('تعذر عرض ملف الـ PDF. يرجى إعادة محاولة تحميل الملف.');
        setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [blob, onPageCountDetected]);

  // Render Page when pageNumber, pdfDoc, scale, or rotation changes
  const renderCurrentPage = useCallback(async () => {
    if (!pdfDoc || !canvasRef.current || pageNumber < 1 || pageNumber > pdfDoc.numPages) {
      return;
    }

    try {
      setIsLoading(true);
      await pdfService.renderPageToCanvas(pdfDoc, pageNumber, canvasRef.current, scale);
      setIsLoading(false);
    } catch (err) {
      console.error(`Error rendering PDF page ${pageNumber}:`, err);
      setError(`خطأ أثناء رسم الصفحة ${pageNumber}`);
      setIsLoading(false);
    }
  }, [pdfDoc, pageNumber, scale, rotation]);

  useEffect(() => {
    renderCurrentPage();
  }, [renderCurrentPage]);

  const handleZoomIn = () => setScale((prev) => Math.min(prev + 0.25, 3.0));
  const handleZoomOut = () => setScale((prev) => Math.max(prev - 0.25, 0.5));
  const handleFitWidth = () => {
    if (!containerRef.current || !pdfDoc) return;
    pdfDoc.getPage(pageNumber).then((page) => {
      const viewport = page.getViewport({ scale: 1.0 });
      const containerWidth = containerRef.current?.clientWidth || 600;
      const newScale = (containerWidth - 32) / viewport.width;
      setScale(Math.max(0.6, Math.min(newScale, 2.5)));
    });
  };

  return (
    <div className={`flex flex-col h-full bg-slate-100/70 dark:bg-slate-950/80 rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden ${className}`}>
      {/* Canvas Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 bg-white/80 dark:bg-slate-900/80 border-b border-slate-200/80 dark:border-slate-800 backdrop-blur-sm z-10 text-xs">
        <div className="flex items-center gap-1">
          <span className="font-semibold text-slate-700 dark:text-slate-300">
            Page {pageNumber} {pdfDoc ? `/ ${pdfDoc.numPages}` : ''}
          </span>
        </div>

        {/* Zoom Controls */}
        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
          <button
            onClick={handleZoomOut}
            disabled={scale <= 0.5}
            title="Zoom Out"
            id="pdf-zoom-out-btn"
            className="p-1 rounded hover:bg-white dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-40 transition-colors"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          
          <span className="px-1.5 font-mono text-[11px] font-medium text-slate-600 dark:text-slate-300 min-w-[42px] text-center">
            {Math.round(scale * 100)}%
          </span>

          <button
            onClick={handleZoomIn}
            disabled={scale >= 3.0}
            title="Zoom In"
            id="pdf-zoom-in-btn"
            className="p-1 rounded hover:bg-white dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-40 transition-colors"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>

          <div className="w-[1px] h-3.5 bg-slate-300 dark:bg-slate-700 mx-0.5" />

          <button
            onClick={handleFitWidth}
            title="Fit to Width"
            id="pdf-fit-width-btn"
            className="p-1 rounded hover:bg-white dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Page Display Area */}
      <div
        ref={containerRef}
        className="flex-1 overflow-auto p-4 flex items-start justify-center relative min-h-[400px]"
      >
        {isLoading && (
          <div className="absolute inset-0 bg-slate-900/10 dark:bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center z-20">
            <div className="flex items-center gap-2.5 px-4 py-2.5 bg-white dark:bg-slate-900 rounded-xl shadow-lg border border-slate-200 dark:border-slate-800 text-xs font-medium text-indigo-600 dark:text-indigo-400">
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>جاري تحميل وإعداد رندر الصفحة...</span>
            </div>
          </div>
        )}

        {error ? (
          <div className="flex flex-col items-center justify-center p-8 text-center my-auto">
            <AlertTriangle className="w-10 h-10 text-amber-500 mb-3" />
            <p className="text-sm font-medium text-slate-800 dark:text-slate-200 mb-2">{error}</p>
            <button
              onClick={() => renderCurrentPage()}
              className="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-medium hover:bg-indigo-500 transition-colors"
            >
              إعادة المحاولة
            </button>
          </div>
        ) : (
          <div className="shadow-lg rounded-lg overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 my-auto">
            <canvas ref={canvasRef} className="block max-w-full" />
          </div>
        )}
      </div>
    </div>
  );
};
