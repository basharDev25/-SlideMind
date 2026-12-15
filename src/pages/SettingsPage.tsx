import React from 'react';
import { useApp } from '../context/AppContext';
import { 
  Settings, 
  Sun, 
  Moon, 
  Globe, 
  BookOpen, 
  Sliders, 
  Database, 
  Sparkles,
  CheckCircle2,
  Trash2
} from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { settings, updateSettings, toggleTheme, documents } = useApp();

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-12" dir="rtl">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white font-arabic">
          الإعدادات والتفضيلات (Settings)
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          خصّص تجربة الشرح والتسهيل الأكاديمي بما يناسب أسلوبك في المذاكرة.
        </p>
      </div>

      <div className="space-y-6">
        {/* Appearance Settings */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Sun className="w-4 h-4 text-indigo-600" />
            <span>المظهر والثيم (Appearance & Theme)</span>
          </h2>

          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => updateSettings({ theme: 'light' })}
              id="settings-theme-light-btn"
              className={`p-4 rounded-xl border flex items-center justify-between transition-all ${
                settings.theme === 'light'
                  ? 'border-indigo-600 bg-indigo-50/50 text-indigo-900 font-bold'
                  : 'border-slate-200 dark:border-slate-800 text-slate-600'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Sun className="w-5 h-5 text-amber-500" />
                <span className="text-xs">الوضع الفاتح (Light Mode)</span>
              </div>
              {settings.theme === 'light' && <CheckCircle2 className="w-4 h-4 text-indigo-600" />}
            </button>

            <button
              onClick={() => updateSettings({ theme: 'dark' })}
              id="settings-theme-dark-btn"
              className={`p-4 rounded-xl border flex items-center justify-between transition-all ${
                settings.theme === 'dark'
                  ? 'border-indigo-500 bg-indigo-950/50 text-indigo-300 font-bold'
                  : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Moon className="w-5 h-5 text-indigo-400" />
                <span className="text-xs">الوضع الداكن (Dark Mode)</span>
              </div>
              {settings.theme === 'dark' && <CheckCircle2 className="w-4 h-4 text-indigo-400" />}
            </button>
          </div>
        </div>

        {/* Academic Explanation Settings */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Sliders className="w-4 h-4 text-indigo-600" />
            <span>عمق الشرح الأكاديمي (Explanation Depth)</span>
          </h2>

          <div className="space-y-3">
            {[
              { id: 'concise', title: 'موجز ومباشر (Concise)', desc: 'تركيز شديد على النقاط الرئيسية فقط للمراجعة السريعة قبل الاختبار.' },
              { id: 'balanced', title: 'متوازن وشامل (Balanced)', desc: 'شرح متوازن يجمع بين التبسيط وأهم الأمثلة التطبيقية (المستحسن).' },
              { id: 'comprehensive', title: 'تفصيلي عميق (Comprehensive)', desc: 'شرح أكاديمي دقيق لكل خطوة ومعادلة ومفهوم في السلايد.' },
            ].map((item) => (
              <div
                key={item.id}
                onClick={() => updateSettings({ explanationDetailLevel: item.id as any })}
                className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-start justify-between ${
                  settings.explanationDetailLevel === item.id
                    ? 'border-indigo-600 bg-indigo-50/40 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-200'
                    : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                }`}
              >
                <div className="space-y-0.5">
                  <h3 className="text-xs font-bold">{item.title}</h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{item.desc}</p>
                </div>
                {settings.explanationDetailLevel === item.id && (
                  <CheckCircle2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* AI & Storage System Info */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            <span>حالة النظام والذكاء الاصطناعي</span>
          </h2>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-600 dark:text-slate-400">محرك الـ AI الرئيسي:</span>
              <span className="font-semibold text-indigo-600 dark:text-indigo-400">Google Gemini 2.5 Flash / Pro API</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-600 dark:text-slate-400">التخزين المحلي المستغل (IndexedDB):</span>
              <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                {documents.length} ملفات محفوظة
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-600 dark:text-slate-400">واجهة الـ PDF:</span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">PDF.js Engine Ready</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
