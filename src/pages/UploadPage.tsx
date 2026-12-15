import React, { useState, useRef, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { 
  UploadCloud, 
  FileText, 
  CheckCircle2, 
  AlertCircle, 
  X, 
  Layers, 
  ArrowRight, 
  Sparkles, 
  RefreshCw,
  Eye,
  BookOpen
} from 'lucide-react';
import { pdfService } from '../services/pdfService';
import { PDFCanvas } from '../components/PDFCanvas';

export const UploadPage: React.FC = () => {
  const { 
    createDocumentFromFile, 
    startProcessing, 
    setActiveTab, 
    isPdfLoading, 
    pdfError, 
    setPdfError 
  } = useApp();

  const [dragActive, setDragActive] = useState<boolean>(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [detectedPageCount, setDetectedPageCount] = useState<number | null>(null);
  const [previewPage, setPreviewPage] = useState<number>(1);
  const [isReadingPdf, setIsReadingPdf] = useState<boolean>(false);
  const [createdDocId, setCreatedDocId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const handleFileSelection = useCallback(async (file: File) => {
    setPdfError(null);
    setCreatedDocId(null);
    setDetectedPageCount(null);

    // 1. Validate
    const validation = pdfService.validatePDF(file);
    if (!validation.valid) {
      setPdfError(validation.error || 'الملف غير صالح');
      return;
    }

    // Keep file in local state
    setSelectedFile(file);
    setIsReadingPdf(true);

    try {
      // 2. Read PDF & detect page count
      const pdfDoc = await pdfService.loadPDFDocument(file);
      setDetectedPageCount(pdfDoc.numPages);
      setPreviewPage(1);
      setIsReadingPdf(false);
    } catch (err: any) {
      console.error('Error reading selected PDF:', err);
      setPdfError('تعذر فتح ملف الـ PDF لقراءة الصفحات. يرجى التأكد من سلامة الملف.');
      setIsReadingPdf(false);
    }
  }, [setPdfError]);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelection(e.dataTransfer.files[0]);
    }
  }, [handleFileSelection]);

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFileSelection(e.target.files[0]);
    }
  };

  const handleClearSelection = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setSelectedFile(null);
    setDetectedPageCount(null);
    setCreatedDocId(null);
    setPdfError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleStartProcessing = async (e: React.MouseEvent) => {
    e.preventDefault(); // CRITICAL: prevent accidental form submissions
    if (!selectedFile) return;

    // Create document in IndexedDB and AppContext
    const newDoc = await createDocumentFromFile(selectedFile);
    if (newDoc) {
      setCreatedDocId(newDoc.id);
      // Trigger background page processing
      startProcessing(newDoc.id);
      // Navigate to processing view
      setActiveTab('processing');
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12" dir="rtl">
      {/* Title Header */}
      <div className="text-right space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 border border-indigo-200/60 dark:border-indigo-800 text-xs font-semibold">
          <UploadCloud className="w-3.5 h-3.5" />
          <span>رفع ملف المحاضرة (Upload Lecture PDF)</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-arabic">
          ارفع ملف المحاضرة وابدأ الفهم
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm max-w-2xl font-arabic">
          ادعم محاضرات الـ PDF، الفصول الدراسية، والأوراق العلمية. سيقوم SlideMind بتحليل وتفكيك المحتوى صفحة بصفحة مع ترجمة وشرح أكاديمي دقيق.
        </p>
      </div>

      {/* Error Alert if any */}
      {pdfError && (
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/80 text-amber-800 dark:text-amber-200 text-xs sm:text-sm flex items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>{pdfError}</span>
          </div>
          <button 
            onClick={() => setPdfError(null)} 
            className="p-1 hover:bg-amber-100 dark:hover:bg-amber-900/60 rounded-lg text-amber-700 dark:text-amber-300 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {!selectedFile ? (
        /* Drag & Drop PDF Dropzone */
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          id="pdf-dropzone"
          className={`relative border-2 border-dashed rounded-3xl p-8 sm:p-14 text-center cursor-pointer transition-all ${
            dragActive
              ? 'border-indigo-500 bg-indigo-50/80 dark:bg-indigo-950/40 scale-[1.01]'
              : 'border-slate-300 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-700 bg-white dark:bg-slate-900'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            onChange={handleFileInputChange}
            className="hidden"
            id="pdf-file-input"
          />

          <div className="flex flex-col items-center justify-center space-y-4">
            <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 shadow-md shadow-indigo-500/10">
              <UploadCloud className="w-10 h-10 animate-bounce" />
            </div>

            <div className="space-y-1.5 max-w-md">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                اسحب ملف الـ PDF هنا، أو انقر للاختيار
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                يدعم ملفات المحاضرات حتى 100 ميجابايت (PDF lectures, textbooks, scientific papers)
              </p>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                fileInputRef.current?.click();
              }}
              id="choose-pdf-btn"
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/20 transition-all"
            >
              اختيار ملف PDF من الجهاز
            </button>
          </div>
        </div>
      ) : (
        /* Selected PDF Metadata & Preview Card */
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
            {/* Top File Summary Bar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="p-3 rounded-xl bg-indigo-600 text-white shrink-0">
                  <FileText className="w-6 h-6" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                    {selectedFile.name}
                  </h3>
                  <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mt-1">
                    <span>حجم الملف: {formatFileSize(selectedFile.size)}</span>
                    <span>•</span>
                    {isReadingPdf ? (
                      <span className="text-indigo-600 dark:text-indigo-400 flex items-center gap-1 font-medium">
                        <RefreshCw className="w-3 h-3 animate-spin" />
                        جاري قراءة عدد الصفحات...
                      </span>
                    ) : (
                      <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        تم كشف {detectedPageCount || 0} صفحة
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <button
                  type="button"
                  onClick={handleClearSelection}
                  id="remove-pdf-btn"
                  className="px-3.5 py-2 rounded-xl text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/60 border border-rose-200 dark:border-rose-900/60 transition-colors flex items-center gap-1.5"
                >
                  <X className="w-4 h-4" />
                  <span>إلغاء وتغيير الملف</span>
                </button>
              </div>
            </div>

            {/* Interactive Real PDF Page Preview */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                  <Eye className="w-4 h-4 text-indigo-600" />
                  <span>معاينة حقيقية لصفحات الـ PDF (Live Page Preview)</span>
                </h4>

                {detectedPageCount && detectedPageCount > 1 && (
                  <div className="flex items-center gap-2 text-xs">
                    <button
                      type="button"
                      disabled={previewPage <= 1}
                      onClick={() => setPreviewPage((p) => Math.max(p - 1, 1))}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 disabled:opacity-40 transition-colors"
                    >
                      السابقة
                    </button>
                    <span className="font-mono text-slate-600 dark:text-slate-300 font-semibold">
                      صفحة {previewPage} من {detectedPageCount}
                    </span>
                    <button
                      type="button"
                      disabled={previewPage >= detectedPageCount}
                      onClick={() => setPreviewPage((p) => Math.min(p + 1, detectedPageCount))}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 disabled:opacity-40 transition-colors"
                    >
                      التالية
                    </button>
                  </div>
                )}
              </div>

              <div className="h-[380px] w-full border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden bg-slate-50 dark:bg-slate-950">
                <PDFCanvas
                  blob={selectedFile}
                  pageNumber={previewPage}
                  onPageCountDetected={(count) => setDetectedPageCount(count)}
                />
              </div>
            </div>

            {/* Bottom Processing Trigger Button */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-100 dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                بمجرد النقر، سيتم البدء بفك الشفرة الأكاديمية والترجمة لكل صفحة.
              </p>

              <button
                type="button"
                onClick={handleStartProcessing}
                disabled={isPdfLoading || isReadingPdf}
                id="start-processing-btn"
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 via-blue-600 to-emerald-500 hover:from-indigo-500 hover:to-emerald-400 text-white text-sm font-bold flex items-center justify-center gap-2.5 shadow-lg shadow-indigo-600/25 active:scale-[0.98] transition-all disabled:opacity-50"
              >
                {isPdfLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>جاري إنشاء المستند...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>بدء المعالجة والشرح الذكي ({detectedPageCount || 0} صفحة)</span>
                    <ArrowRight className="w-4 h-4 rotate-180" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
