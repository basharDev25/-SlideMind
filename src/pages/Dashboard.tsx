import React from 'react';
import { useApp } from '../context/AppContext';
import { 
  UploadCloud, 
  BookOpen, 
  FileText, 
  Sparkles, 
  Clock, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle,
  GraduationCap,
  Layers,
  ChevronRight,
  TrendingUp,
  Brain
} from 'lucide-react';
import { Logo } from '../components/Logo';

export const Dashboard: React.FC = () => {
  const { documents, setActiveTab, openDocument, activeDocument } = useApp();

  const totalDocuments = documents.length;
  const completedDocuments = documents.filter((d) => d.processingStatus === 'completed').length;
  const totalPages = documents.reduce((acc, d) => acc + d.pageCount, 0);

  // Get most recent document
  const recentDocs = [...documents].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 4);
  const continueDoc = activeDocument || (documents.length > 0 ? documents[0] : null);

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('ar-EG', {
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Hero Welcome Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-10 border border-indigo-900/40 shadow-xl">
        {/* Subtle Decorative Elements */}
        <div className="absolute -right-12 -top-12 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-12 -bottom-12 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-medium backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>مساعد الدراسة الذكي للطلاب الجامعيين</span>
            </div>
            
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white font-arabic">
              مرحباً بك في <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 via-blue-200 to-emerald-300">SlideMind</span>
            </h1>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed font-arabic" dir="rtl">
              حّول سلايدات المحاضرات، الكتب الدراسية، والأوراق العلمية المعقدة إلى جلسة شرح مبسطة صفحة بصفحة مع أستاذك الجامعي الذكي.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={() => setActiveTab('upload')}
                id="hero-upload-btn"
                className="flex items-center gap-2.5 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold shadow-lg shadow-indigo-600/30 active:scale-[0.98] transition-all"
              >
                <UploadCloud className="w-4 h-4" />
                <span>رفع محاضرة جديدة</span>
              </button>

              <button
                onClick={() => setActiveTab('documents')}
                id="hero-library-btn"
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-200 border border-slate-700/60 text-sm font-medium transition-colors"
              >
                <FileText className="w-4 h-4" />
                <span>عرض مكتبتي ({totalDocuments})</span>
              </button>
            </div>
          </div>

          {/* Tagline Card */}
          <div className="w-full lg:w-auto flex flex-col items-center lg:items-end justify-center p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
            <Logo size="lg" showTagline={true} />
            <p className="mt-3 text-xs text-slate-400 text-center lg:text-right">
              "From slides to understanding."
            </p>
          </div>
        </div>
      </section>

      {/* Quick Stats Grid */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">المستندات المرفوعة</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{totalDocuments}</p>
          </div>
          <div className="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
            <FileText className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">الصفحات المشروحة</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{totalPages}</p>
          </div>
          <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
            <Layers className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">المعالجة المكتملة</p>
            <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">{completedDocuments}</p>
          </div>
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">نسبة الاستيعاب</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
              {totalDocuments > 0 ? '98%' : '0%'}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400">
            <GraduationCap className="w-5 h-5" />
          </div>
        </div>
      </section>

      {/* Main Content Area: Continue Studying + Recent Uploads */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Continue Studying Hero Card (Left 2 Columns) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <span>متابعة الدراسة (Continue Studying)</span>
            </h2>
            {documents.length > 0 && (
              <button
                onClick={() => setActiveTab('documents')}
                className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
              >
                <span>عرض الكل</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {continueDoc ? (
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-indigo-100 dark:border-indigo-950/80 shadow-sm relative overflow-hidden group hover:border-indigo-300 dark:hover:border-indigo-800 transition-all">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 text-[11px] font-semibold bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 rounded-md">
                      {continueDoc.category || 'General'}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      آخر مراجعة: {formatDate(continueDoc.updatedAt)}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {continueDoc.title}
                  </h3>

                  <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                    <span>{continueDoc.pageCount} صفحة</span>
                    <span>•</span>
                    <span>{formatFileSize(continueDoc.fileSize)}</span>
                    <span>•</span>
                    <span className="text-indigo-600 dark:text-indigo-400 font-medium">
                      الصفحة الحالية: {continueDoc.lastStudiedPage || 1} من {continueDoc.pageCount}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => openDocument(continueDoc.id)}
                  id="continue-study-active-btn"
                  className="w-full sm:w-auto px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 shadow-md shadow-indigo-600/20 transition-all"
                >
                  <span>متابعة الشرح والتسهيل</span>
                  <ArrowRight className="w-4 h-4 rotate-180" />
                </button>
              </div>

              {/* Progress Bar */}
              <div className="mt-5 space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>تقدم المعالجة والشرح</span>
                  <span className="font-mono font-semibold text-indigo-600 dark:text-indigo-400">{continueDoc.progress}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 rounded-full transition-all duration-500"
                    style={{ width: `${continueDoc.progress}%` }}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="p-10 rounded-2xl bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-800 text-center flex flex-col items-center justify-center space-y-4">
              <div className="p-4 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
                <UploadCloud className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">لم تقم برفع أي ملف بعد</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm">
                  قم برفع أول محاضرة PDF لتبدأ تجربة الدراسة والتسهيل الذكية صفحة بصفحة.
                </p>
              </div>
              <button
                onClick={() => setActiveTab('upload')}
                id="dash-upload-empty-btn"
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-500 transition-colors"
              >
                رفع محاضرة الآن
              </button>
            </div>
          )}

          {/* Quick Features Guide */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-right space-y-1.5">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <Brain className="w-4 h-4" />
              </div>
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">ترجمة وشرح جامعي</h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                ترجمة أكاديمية دقيقة وشرح مبسط لكل مفهوم صاغه الأستاذ.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-right space-y-1.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">مصطلحات ونقاط محورية</h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                استخراج أهم المصطلحات العلمية الطبية والهندسية وتلخيصها.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-right space-y-1.5">
              <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <GraduationCap className="w-4 h-4" />
              </div>
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">تركيز امتحاني عالي</h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                توقع أسئلة الامتحانات والفخاخ الشائعة في الاختبارات الفصلية.
              </p>
            </div>
          </div>
        </div>

        {/* Recently Opened Files Sidebar (Right 1 Column) */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-500" />
              <span>المستندات الأخيرة</span>
            </h3>
            <button
              onClick={() => setActiveTab('documents')}
              className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              عرض الكل
            </button>
          </div>

          <div className="space-y-3">
            {recentDocs.length > 0 ? (
              recentDocs.map((doc) => (
                <div
                  key={doc.id}
                  onClick={() => openDocument(doc.id)}
                  id={`recent-doc-card-${doc.id}`}
                  className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 cursor-pointer transition-all flex items-center justify-between group shadow-2xs"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 group-hover:bg-indigo-50 dark:group-hover:bg-indigo-950 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 text-right">
                      <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                        {doc.title}
                      </h4>
                      <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                        {doc.pageCount} صفحة • {formatDate(doc.updatedAt)}
                      </p>
                    </div>
                  </div>

                  <ChevronRight className="w-4 h-4 text-slate-400 rotate-180 group-hover:text-indigo-600 transition-transform group-hover:-translate-x-1" />
                </div>
              ))
            ) : (
              <div className="p-6 text-center text-xs text-slate-400 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
                لا توجد مستندات مؤخراً.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
