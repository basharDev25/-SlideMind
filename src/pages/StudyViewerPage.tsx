import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { PDFCanvas } from '../components/PDFCanvas';
import { StudyPanelTab } from '../types';
import { 
  ChevronRight, 
  ChevronLeft, 
  Languages, 
  GraduationCap, 
  CheckCircle2, 
  BookMarked, 
  HelpCircle, 
  Sparkles,
  Layers,
  Copy,
  Check,
  RotateCcw,
  BookOpen,
  ArrowRight
} from 'lucide-react';

export const StudyViewerPage: React.FC = () => {
  const { activeDocument, activeDocBlob, openDocument, startProcessing, retryPageProcessing, setActiveTab, hasApiKey } = useApp();

  const [currentPageNum, setCurrentPageNum] = useState<number>(() => {
    return activeDocument?.lastStudiedPage || 1;
  });

  const [activePanelTab, setActivePanelTab] = useState<StudyPanelTab>('translation');
  const [mobileTab, setMobileTab] = useState<'original' | 'ai'>('original');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Sync page if active document updates
  useEffect(() => {
    if (activeDocument?.lastStudiedPage) {
      setCurrentPageNum(activeDocument.lastStudiedPage);
    }
  }, [activeDocument?.id]);

  if (!activeDocument) {
    return (
      <div className="p-12 text-center space-y-4 max-w-md mx-auto" dir="rtl">
        <BookOpen className="w-12 h-12 text-slate-400 mx-auto" />
        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200">لم يتم فتح أي مستند للدراسة</h2>
        <p className="text-xs text-slate-500">اختر محاظر من مكتبتك أو ارفع ملفاً جديداً لتبدأ الشرح.</p>
        <button
          onClick={() => setActiveTab('documents')}
          className="px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-xl hover:bg-indigo-500 transition-colors"
        >
          الانتقال للمكتبة
        </button>
      </div>
    );
  }

  const currentPage = activeDocument.pages.find((p) => p.pageNumber === currentPageNum) || activeDocument.pages[0];
  const aiContent = currentPage?.aiContent;

  const handleNextPage = () => {
    if (currentPageNum < activeDocument.pageCount) {
      const nextP = currentPageNum + 1;
      setCurrentPageNum(nextP);
      openDocument(activeDocument.id, nextP);
    }
  };

  const handlePrevPage = () => {
    if (currentPageNum > 1) {
      const prevP = currentPageNum - 1;
      setCurrentPageNum(prevP);
      openDocument(activeDocument.id, prevP);
    }
  };

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-5rem)] -mx-4 sm:-mx-6 lg:-mx-8 -mt-6 -mb-8 bg-slate-100/50 dark:bg-slate-950 overflow-hidden">
      {/* Top Header Bar for Document Info */}
      <div className="flex items-center justify-between px-4 sm:px-6 py-2.5 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shrink-0 text-xs">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => setActiveTab('documents')}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="العودة لمكتبة المستندات"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
          
          <div className="min-w-0 text-right">
            <h2 className="font-bold text-slate-900 dark:text-white truncate max-w-xs sm:max-w-md font-arabic">
              {activeDocument.title}
            </h2>
            <p className="text-[11px] text-slate-400">
              الصفحة الحالية {currentPageNum} من إجمالي {activeDocument.pageCount} صفحة
            </p>
          </div>
        </div>

        {/* Mobile View Toggle Buttons */}
        <div className="flex lg:hidden items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
          <button
            onClick={() => setMobileTab('original')}
            className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
              mobileTab === 'original'
                ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                : 'text-slate-500'
            }`}
          >
            السلايد الأصلي
          </button>
          <button
            onClick={() => setMobileTab('ai')}
            className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
              mobileTab === 'ai'
                ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                : 'text-slate-500'
            }`}
          >
            الشرح والترجمة
          </button>
        </div>
      </div>

      {/* Main 3-Column Desktop / Responsive Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* LEFT PANEL: Thumbnails & Page Outline List (Desktop only) */}
        <div className="hidden xl:flex flex-col w-56 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 shrink-0">
          <div className="p-3 border-b border-slate-100 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-indigo-600" />
              <span>فهرس الصفحات</span>
            </span>
            <span className="text-[11px] font-mono text-slate-400">{activeDocument.pageCount}</span>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-2">
            {activeDocument.pages.map((p) => {
              const isSelected = p.pageNumber === currentPageNum;
              return (
                <button
                  key={p.pageNumber}
                  onClick={() => {
                    setCurrentPageNum(p.pageNumber);
                    openDocument(activeDocument.id, p.pageNumber);
                  }}
                  className={`w-full p-2 rounded-xl text-right transition-all flex items-center gap-2.5 ${
                    isSelected
                      ? 'bg-indigo-50 dark:bg-indigo-950/80 border border-indigo-300 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 shadow-2xs'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-600 dark:text-slate-400 border border-transparent'
                  }`}
                >
                  <div className={`w-6 h-6 rounded-md font-mono text-xs font-bold flex items-center justify-center shrink-0 ${
                    isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}>
                    {p.pageNumber}
                  </div>

                  <div className="min-w-0 text-right">
                    <p className="text-xs font-medium truncate">صفحة {p.pageNumber}</p>
                    <p className="text-[10px] text-slate-400">
                      {p.status === 'completed' ? 'مشروحة' : 'قيد المعالجة'}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* CENTER PANEL: Original PDF Canvas Viewer */}
        <div className={`flex-1 p-3 sm:p-4 overflow-hidden flex flex-col ${
          mobileTab === 'original' ? 'flex' : 'hidden lg:flex'
        }`}>
          <PDFCanvas
            blob={activeDocBlob}
            pageNumber={currentPageNum}
            className="flex-1 shadow-xs"
          />
        </div>

        {/* RIGHT PANEL: AI Learning Panel */}
        <div className={`w-full lg:w-[480px] xl:w-[520px] bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 flex flex-col shrink-0 overflow-hidden ${
          mobileTab === 'ai' ? 'flex' : 'hidden lg:flex'
        }`} dir="rtl">
          
          {/* Tabs Navigation Header */}
          <div className="flex items-center gap-1 p-2 bg-slate-50 dark:bg-slate-950/80 border-b border-slate-200 dark:border-slate-800 overflow-x-auto text-xs">
            <button
              onClick={() => setActivePanelTab('translation')}
              id="tab-btn-translation"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold shrink-0 transition-all ${
                activePanelTab === 'translation'
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-2xs border border-slate-200 dark:border-slate-700'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <Languages className="w-3.5 h-3.5" />
              <span>الترجمة</span>
            </button>

            <button
              onClick={() => setActivePanelTab('explanation')}
              id="tab-btn-explanation"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold shrink-0 transition-all ${
                activePanelTab === 'explanation'
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-2xs border border-slate-200 dark:border-slate-700'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>شرح البروفيسور</span>
            </button>

            <button
              onClick={() => setActivePanelTab('keyPoints')}
              id="tab-btn-keypoints"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold shrink-0 transition-all ${
                activePanelTab === 'keyPoints'
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-2xs border border-slate-200 dark:border-slate-700'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>النقاط الرئيسية</span>
            </button>

            <button
              onClick={() => setActivePanelTab('terms')}
              id="tab-btn-terms"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold shrink-0 transition-all ${
                activePanelTab === 'terms'
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-2xs border border-slate-200 dark:border-slate-700'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <BookMarked className="w-3.5 h-3.5" />
              <span>المصطلحات</span>
            </button>

            <button
              onClick={() => setActivePanelTab('examFocus')}
              id="tab-btn-exam"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold shrink-0 transition-all ${
                activePanelTab === 'examFocus'
                  ? 'bg-amber-500 text-white shadow-2xs'
                  : 'text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>تركيز الامتحان</span>
            </button>
          </div>

          {/* Tab Content Body */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
            {aiContent ? (
              <>
                {/* 1. TRANSLATION TAB */}
                {activePanelTab === 'translation' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Languages className="w-4 h-4 text-indigo-600" />
                        <span>الترجمة الأكاديمية الدقيقة (Arabic Translation)</span>
                      </h3>
                      <button
                        onClick={() => copyToClipboard(aiContent.arabicTranslation, 'trans')}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        title="نسخ النص"
                      >
                        {copiedKey === 'trans' ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>

                    <div className="p-4 rounded-2xl bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50 leading-relaxed text-sm text-slate-800 dark:text-slate-200 font-arabic">
                      {aiContent.arabicTranslation}
                    </div>

                    {currentPage.originalText && (
                      <div className="space-y-2 pt-2">
                        <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400">النص الأصلي المستخرج من السلايد:</h4>
                        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800 font-mono text-xs text-slate-600 dark:text-slate-300 leading-normal" dir="ltr">
                          {currentPage.originalText}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* 2. EXPLANATION TAB */}
                {activePanelTab === 'explanation' && (
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <GraduationCap className="w-4 h-4 text-indigo-600" />
                        <span>شرح البروفيسور الجامعي (Professor Explanation)</span>
                      </h3>
                      <div className="p-4 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200/80 dark:border-slate-800 shadow-2xs leading-relaxed text-sm text-slate-800 dark:text-slate-200 font-arabic">
                        {aiContent.professorExplanation}
                      </div>
                    </div>

                    {/* Simplified Concepts */}
                    <div className="space-y-3 pt-2">
                      <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                        <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
                        <span>المفاهيم المبسطة (Simplified Concepts)</span>
                      </h4>
                      <div className="space-y-2">
                        {aiContent.simplifiedConcepts.map((concept, idx) => (
                          <div key={idx} className="p-3 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-900/50 text-xs text-emerald-900 dark:text-emerald-200 flex items-start gap-2.5">
                            <div className="w-5 h-5 rounded-full bg-emerald-200/60 dark:bg-emerald-900 text-emerald-700 dark:text-emerald-300 font-bold font-mono text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                              {idx + 1}
                            </div>
                            <span className="leading-relaxed">{concept}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* 3. KEY POINTS TAB */}
                {activePanelTab === 'keyPoints' && (
                  <div className="space-y-4">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>أهم النقاط المحورية (Key Takeaways)</span>
                    </h3>

                    <div className="space-y-2.5">
                      {aiContent.keyPoints.map((point, idx) => (
                        <div key={idx} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 flex items-start gap-3 text-xs sm:text-sm text-slate-800 dark:text-slate-200">
                          <CheckCircle2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                          <span className="leading-relaxed">{point}</span>
                        </div>
                      ))}
                    </div>

                    {/* Page Summary */}
                    {aiContent.pageSummary && (
                      <div className="mt-6 p-4 rounded-2xl bg-gradient-to-br from-indigo-500/10 via-purple-500/10 to-blue-500/10 border border-indigo-200/80 dark:border-indigo-800/60 space-y-2">
                        <h4 className="text-xs font-bold text-indigo-700 dark:text-indigo-300">ملخص الصفحة السريع:</h4>
                        <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                          {aiContent.pageSummary}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* 4. IMPORTANT TERMS TAB */}
                {activePanelTab === 'terms' && (
                  <div className="space-y-4">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <BookMarked className="w-4 h-4 text-indigo-600" />
                      <span>قاموس المصطلحات العلمية (Technical Terms & Glossary)</span>
                    </h3>

                    <div className="space-y-3">
                      {aiContent.importantTerms.map((t, idx) => (
                        <div key={idx} className="p-4 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200/80 dark:border-slate-800 shadow-2xs space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-xs sm:text-sm text-indigo-600 dark:text-indigo-400 font-mono" dir="ltr">
                              {t.term}
                            </span>
                            {t.arabicTerm && (
                              <span className="px-2 py-0.5 text-[11px] font-semibold bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 rounded-md">
                                {t.arabicTerm}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                            {t.definition}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 5. EXAM FOCUS TAB */}
                {activePanelTab === 'examFocus' && (
                  <div className="space-y-4">
                    <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-amber-900 dark:text-amber-200 text-xs flex items-center gap-2">
                      <HelpCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                      <span>تركيز امتحاني عالي: الأسئلة المتوقعة والنقاط الحساسة في الاختبارات</span>
                    </div>

                    <div className="space-y-4">
                      {aiContent.examFocus.map((ef, idx) => (
                        <div key={idx} className="p-4 rounded-2xl bg-white dark:bg-slate-850 border border-amber-200/80 dark:border-amber-900/60 shadow-2xs space-y-3">
                          <div className="flex items-start gap-2">
                            <span className="px-2 py-0.5 text-[10px] font-bold bg-amber-500 text-white rounded font-mono shrink-0 mt-0.5">
                              سؤال {idx + 1}
                            </span>
                            <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-relaxed">
                              {ef.question}
                            </h4>
                          </div>

                          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-700 dark:text-slate-300 leading-relaxed border border-slate-200/60 dark:border-slate-800">
                            <span className="font-bold text-indigo-600 dark:text-indigo-400 block mb-1">الإجابة النموذجية:</span>
                            {ef.answer}
                          </div>

                          {ef.tip && (
                            <p className="text-[11px] text-amber-700 dark:text-amber-300 italic font-medium bg-amber-50/80 dark:bg-amber-950/50 p-2.5 rounded-lg border border-amber-100 dark:border-amber-900/40">
                              💡 {ef.tip}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="p-8 text-center space-y-4 my-auto">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mx-auto ${
                  currentPage.status === 'quota_exceeded'
                    ? 'bg-rose-50 dark:bg-rose-950 text-rose-600 dark:text-rose-400'
                    : 'bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400'
                }`}>
                  <Sparkles className={`w-6 h-6 ${currentPage.status === 'processing' ? 'animate-spin' : ''}`} />
                </div>

                <div className="space-y-1.5 max-w-xs mx-auto">
                  <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                    {currentPage.status === 'processing'
                      ? 'جاري تحليل الصفحة بواسطة Gemini...'
                      : currentPage.status === 'quota_exceeded'
                      ? 'تم استنفاد الحصة المجانية اليومية'
                      : currentPage.status === 'failed'
                      ? 'فشلت معالجة هذه الصفحة'
                      : 'الصفحة بانتظار التحليل الذكي'}
                  </h4>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {currentPage.errorMessage
                      ? currentPage.errorMessage
                      : currentPage.status === 'processing'
                      ? 'يتم استخراج النص والصور وتحليلها عبر خوادم Gemini الذكية...'
                      : 'اضغط على زر المعالجة أدناه للبدء بتوليد الترجمة الأكاديمية والشرح التفصيلي.'}
                  </p>
                </div>

                <div className="flex flex-col items-center gap-2 pt-2">
                  <button
                    onClick={() => retryPageProcessing(activeDocument.id, currentPageNum)}
                    id="retry-page-ai-btn"
                    className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500 shadow-md shadow-indigo-600/20 transition-all"
                  >
                    {currentPage.status === 'quota_exceeded'
                      ? 'متابعة المعالجة'
                      : currentPage.status === 'failed'
                      ? 'إعادة المحاولة الآن'
                      : 'تشغيل تحليل Gemini لهذه الصفحة'}
                  </button>

                  <button
                    onClick={() => startProcessing(activeDocument.id)}
                    id="process-all-doc-btn"
                    className="text-[11px] text-slate-500 hover:text-indigo-600 underline font-medium transition-colors"
                  >
                    معالجة جميع صفحات المحاضرة متسلسلة
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Sticky Page Navigation Bar */}
      <div className="px-4 py-2.5 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0 text-xs">
        <button
          onClick={handlePrevPage}
          disabled={currentPageNum <= 1}
          id="prev-page-btn"
          className="flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 disabled:opacity-40 transition-colors font-medium"
        >
          <ChevronRight className="w-4 h-4" />
          <span>الصفحة السابقة</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="font-mono text-sm font-bold text-slate-900 dark:text-white">
            Page {currentPageNum} / {activeDocument.pageCount}
          </span>
        </div>

        <button
          onClick={handleNextPage}
          disabled={currentPageNum >= activeDocument.pageCount}
          id="next-page-btn"
          className="flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-40 transition-colors font-medium shadow-xs"
        >
          <span>الصفحة التالية</span>
          <ChevronLeft className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
