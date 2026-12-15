import React from 'react';
import { useApp } from '../context/AppContext';
import { Logo } from './Logo';
import { 
  LayoutDashboard, 
  UploadCloud, 
  BookOpen, 
  FileText, 
  Settings, 
  Sun, 
  Moon, 
  Sparkles,
  Plus
} from 'lucide-react';
import { ActiveTab } from '../types';

export const Header: React.FC = () => {
  const { activeTab, setActiveTab, settings, toggleTheme, activeDocument, documents } = useApp();

  const navItems: { id: ActiveTab; label: string; labelAr: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', labelAr: 'الرئيسية', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'upload', label: 'Upload PDF', labelAr: 'رفع المحاضرة', icon: <UploadCloud className="w-4 h-4" /> },
    { id: 'documents', label: 'My Documents', labelAr: 'مكتبتي', icon: <FileText className="w-4 h-4" /> },
    { id: 'settings', label: 'Settings', labelAr: 'الإعدادات', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Brand */}
        <div className="flex items-center gap-6">
          <button 
            onClick={() => setActiveTab('dashboard')} 
            className="text-left focus:outline-none hover:opacity-90 transition-opacity"
            id="header-logo-btn"
          >
            <Logo size="md" showTagline={false} />
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-100/80 dark:bg-slate-800/80 p-1 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  id={`nav-btn-${item.id}`}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs border border-slate-200/80 dark:border-slate-700'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-700/50'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right Action Bar */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Currently Studying Quick Link */}
          {activeDocument && activeTab !== 'study' && (
            <button
              onClick={() => setActiveTab('study')}
              id="active-study-btn"
              className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-800 text-xs font-medium hover:bg-indigo-100 dark:hover:bg-indigo-900/80 transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 animate-pulse" />
              <span className="truncate max-w-[140px]">{activeDocument.title}</span>
              <span className="px-1.5 py-0.2 text-[10px] bg-indigo-200/60 dark:bg-indigo-900 rounded font-mono">
                p.{activeDocument.lastStudiedPage || 1}
              </span>
            </button>
          )}

          {/* Quick Upload Button */}
          <button
            onClick={() => setActiveTab('upload')}
            id="quick-upload-header-btn"
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white text-xs sm:text-sm font-medium shadow-xs shadow-indigo-500/20 active:scale-[0.98] transition-all"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Upload Lecture</span>
            <span className="sm:hidden">Upload</span>
          </button>

          {/* Theme Switcher */}
          <button
            onClick={toggleTheme}
            id="theme-toggle-btn"
            title={settings.theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors border border-slate-200/60 dark:border-slate-800"
          >
            {settings.theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-600" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Subnav Bar */}
      <div className="md:hidden flex items-center justify-around border-t border-slate-200/80 dark:border-slate-800 px-2 py-1.5 bg-slate-50/80 dark:bg-slate-900/80">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              id={`mobile-nav-${item.id}`}
              className={`flex flex-col items-center gap-1 px-3 py-1 rounded-lg text-[11px] font-medium transition-colors ${
                isActive
                  ? 'text-indigo-600 dark:text-indigo-400 font-semibold'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
};
