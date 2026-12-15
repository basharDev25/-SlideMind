import React from 'react';
import { useApp } from '../context/AppContext';
import { 
  Sparkles, 
  CheckCircle2, 
  RefreshCw, 
  AlertTriangle, 
  FileText, 
  BookOpen, 
  Layers,
  Clock,
  Play
} from 'lucide-react';

export const ProcessingPage: React.FC = () => {
  const { 
    activeDocument, 
    startProcessing, 
    retryPageProcessing, 
    openDocument, 
    setActiveTab,
    hasApiKey,
    checkApiKeyStatus
  } = useApp();

  if (!activeDocument) {
    return (
      <div className="p-12 text-center space-y-4 max-w-md mx-auto" dir="rtl">
        <FileText className="w-12 h-12 text-slate-400 mx-auto" />
        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200">لا يوجد مستند قيد المعالجة حالياً</h2>
        <p className="text-xs text-slate-500">يرجى رفع ملف PDF جديد أو اختيار مستند من مكتبتك.</p>
        <button
          onClick={() => setActiveTab('upload')}
          className="px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-xl hover:bg-indigo-500 transition-colors"
        >
          الانتقال لصفحة الرفع
        </button>
      </div>
    );
  }

  const completedPages = activeDocument.pages.filter((p) => p.status === 'completed').length;
  const failedPages = activeDocument.pages.filter((p) => p.status === 'failed').length;
  const quotaExceededPages = activeDocument.pages.filter((p) => p.status === 'quota_exceeded').length;
  const pendingPages = activeDocument.pages.filter((p) => p.status === 'pending' || !p.status).length;

  const isQuotaExceeded = activeDocument.processingStatus === 'quota_exceeded' || quotaExceededPages > 0;
  const isProcessing = activeDocument.processingStatus === 'processing' || activeDocument.pages.some((p) => p.status === 'processing');
  const isFinished = activeDocument.processingStatus === 'completed' || (completedPages === activeDocument.pageCount && failedPages === 0 && quotaExceededPages === 0);

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12" dir="rtl">
      {/* Missing API key alert banner */}
      {hasApiKey === false && (
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs sm:text-sm flex items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
            <div>
              <span className="font-bold block">مفتاح Gemini API غير مضاف إلى Secrets.</span>
              <span className="text-[11px] opacity-90">يرجى إضافة GEMINI_API_KEY في قائمة Secrets لتشغيل الذكاء الاصطناعي الحقيقي.</span>
            </div>
          </div>
          <button
            onClick={() => checkApiKeyStatus()}
            className="px-3 py-1.5 rounded-lg bg-amber-200 dark:bg-amber-800 hover:bg-amber-300 font-semibold text-xs shrink-0 transition-colors"
          >
            إعادة الفحص
          </button>
        </div>
      )}

      {/* Quota Exceeded Banner */}
      {isQuotaExceeded && (
        <div className="p-5 rounded-2xl bg-rose-50 dark:bg-rose-950/70 border border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200 text-xs sm:text-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-6 h-6 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="font-bold text-sm block">تم استنفاد الحصة المجانية اليومية لـ Gemini لهذا المشروع</span>
              <p className="text-xs text-rose-700 dark:text-rose-300 leading-relaxed">
                تم حفظ الصفحات التي اكتملت معالجتها بنجاح ({completedPages} صفحة). توقفت المعالجة تلقائياً لتجنب التكرار. يرجى المحاولة لاحقاً بعد تجدد الحصة اليومية.
              </p>
            </div>
          </div>

          <button
            onClick={() => startProcessing(activeDocument.id)}
            disabled={isProcessing}
            id="resume-processing-btn"
            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shrink-0 shadow-sm transition-colors"
          >
            متابعة المعالجة الآن
          </button>
        </div>
      )}

      {/* Document Processing Header */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 border border-indigo-200/60 dark:border-indigo-800 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>حالة المعالجة والتسهيل الذكي</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white font-arabic">
              {activeDocument.title}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              إجمالي الصفحات: {activeDocument.pageCount} صفحة • حجم الملف: {(activeDocument.fileSize / (1024 * 1024)).toFixed(1)} MB
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            {(!isFinished || pendingPages > 0 || failedPages > 0 || isQuotaExceeded) && (
              <button
                onClick={() => startProcessing(activeDocument.id)}
                disabled={isProcessing}
                id="start-ai-processing-btn"
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-emerald-600 hover:from-indigo-500 hover:to-emerald-500 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-md shadow-indigo-600/20 disabled:opacity-50 transition-all"
              >
                {isProcessing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>جاري معالجة Gemini...</span>
                  </>
                ) : isQuotaExceeded ? (
                  <>
                    <Play className="w-4 h-4 fill-white" />
                    <span>متابعة معالجة الصفحات</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-white" />
                    <span>بدء التحليل الذكي بواسطة Gemini</span>
                  </>
                )}
              </button>
            )}

            <button
              onClick={() => openDocument(activeDocument.id)}
              id="enter-study-viewer-btn"
              className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-all"
            >
              <BookOpen className="w-4 h-4" />
              <span>دخول الاستوديو التعليمي</span>
            </button>
          </div>
        </div>

        {/* Status Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-900/40 text-center">
            <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold block">المكتملة (Processed)</span>
            <span className="text-lg font-bold text-emerald-800 dark:text-emerald-200 font-mono">{completedPages}</span>
          </div>

          <div className="p-3 rounded-2xl bg-amber-50/60 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-900/40 text-center">
            <span className="text-[11px] text-amber-700 dark:text-amber-400 font-semibold block">المتبقية (Remaining)</span>
            <span className="text-lg font-bold text-amber-800 dark:text-amber-200 font-mono">{pendingPages}</span>
          </div>

          <div className="p-3 rounded-2xl bg-rose-50/60 dark:bg-rose-950/30 border border-rose-200/60 dark:border-rose-900/40 text-center">
            <span className="text-[11px] text-rose-700 dark:text-rose-400 font-semibold block">الفاشلة (Failed)</span>
            <span className="text-lg font-bold text-rose-800 dark:text-rose-200 font-mono">{failedPages}</span>
          </div>

          <div className={`p-3 rounded-2xl border text-center ${isQuotaExceeded ? 'bg-rose-50/60 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900' : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700'}`}>
            <span className="text-[11px] text-slate-600 dark:text-slate-400 font-semibold block">الحصة (Quota)</span>
            <span className={`text-xs font-bold ${isQuotaExceeded ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
              {isQuotaExceeded ? 'مستنفدة' : 'نشطة'}
            </span>
          </div>
        </div>

        {/* Overall Progress Bar */}
        <div className="space-y-2 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              {isFinished ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span className="text-emerald-600 dark:text-emerald-400">اكتملت معالجة جميع الصفحات بنجاح</span>
                </>
              ) : isQuotaExceeded ? (
                <>
                  <AlertTriangle className="w-4 h-4 text-rose-500" />
                  <span className="text-rose-600 dark:text-rose-400">توقفت المعالجة مؤقتاً بسبب نفاد الحصة المجانية</span>
                </>
              ) : isProcessing ? (
                <>
                  <RefreshCw className="w-4 h-4 text-indigo-600 animate-spin" />
                  <span>جاري معالجة المحتوى بواسطة Gemini...</span>
                </>
              ) : (
                <>
                  <Clock className="w-4 h-4 text-amber-500" />
                  <span>جاهز لبدء المعالجة بضغط الزر أعلاه</span>
                </>
              )}
            </span>

            <span className="font-mono text-indigo-600 dark:text-indigo-400 font-bold">
              {completedPages} / {activeDocument.pageCount} صفحة ({activeDocument.progress}%)
            </span>
          </div>

          <div className="w-full h-3 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${isQuotaExceeded ? 'bg-amber-500' : 'bg-gradient-to-r from-indigo-500 via-blue-500 to-emerald-400'}`}
              style={{ width: `${activeDocument.progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Pages Queue Visualizer */}
      <div className="space-y-4">
        <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Layers className="w-4 h-4 text-indigo-600" />
          <span>حالة صفحات المحاضرة (Page Processing Queue)</span>
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {activeDocument.pages.map((page) => {
            const isCompleted = page.status === 'completed';
            const pageProcessing = page.status === 'processing';
            const isFailed = page.status === 'failed';
            const isPageQuota = page.status === 'quota_exceeded';

            return (
              <div
                key={page.pageNumber}
                onClick={() => openDocument(activeDocument.id, page.pageNumber)}
                className={`p-3 rounded-xl border text-right transition-all cursor-pointer flex items-center justify-between gap-2 ${
                  isCompleted
                    ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200/80 dark:border-emerald-900/60 hover:border-emerald-400'
                    : isPageQuota || isFailed
                    ? 'bg-rose-50/50 dark:bg-rose-950/20 border-rose-200/80 dark:border-rose-900/60'
                    : pageProcessing
                    ? 'bg-indigo-50/50 dark:bg-indigo-950/20 border-indigo-300 dark:border-indigo-800'
                    : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-mono text-xs font-bold text-slate-700 dark:text-slate-300 shrink-0">
                    {page.pageNumber}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                      صفحة {page.pageNumber}
                    </p>
                    <p className="text-[10px] text-slate-400 truncate">
                      {isCompleted
                        ? 'مكتملة المشروحات'
                        : isPageQuota
                        ? 'نفذت الحصة اليومية'
                        : isFailed
                        ? (page.errorMessage || 'فشلت المعالجة')
                        : pageProcessing
                        ? 'جاري التحليل...'
                        : 'بانتظار المعالجة'}
                    </p>
                  </div>
                </div>

                {isCompleted ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                ) : isPageQuota || isFailed ? (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      retryPageProcessing(activeDocument.id, page.pageNumber);
                    }}
                    title="إعادة محاولة معالجة هذه الصفحة"
                    className="p-1 rounded bg-rose-100 dark:bg-rose-900/60 text-rose-600 dark:text-rose-300 hover:bg-rose-200 transition-colors shrink-0"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                ) : pageProcessing ? (
                  <RefreshCw className="w-4 h-4 text-indigo-600 dark:text-indigo-400 animate-spin shrink-0" />
                ) : (
                  <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
