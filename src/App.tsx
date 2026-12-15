import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { Dashboard } from './pages/Dashboard';
import { UploadPage } from './pages/UploadPage';
import { ProcessingPage } from './pages/ProcessingPage';
import { StudyViewerPage } from './pages/StudyViewerPage';
import { MyDocumentsPage } from './pages/MyDocumentsPage';
import { SettingsPage } from './pages/SettingsPage';
import { Logo } from './components/Logo';

const MainContent: React.FC = () => {
  const { activeTab } = useApp();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200 flex flex-col font-sans">
      <Header />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12">
        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'upload' && <UploadPage />}
        {activeTab === 'processing' && <ProcessingPage />}
        {activeTab === 'study' && <StudyViewerPage />}
        {activeTab === 'documents' && <MyDocumentsPage />}
        {activeTab === 'settings' && <SettingsPage />}
      </main>

      {/* Footer (Hidden in Study Viewer for maximum vertical height) */}
      {activeTab !== 'study' && (
        <footer className="border-t border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 py-8 px-4 sm:px-6 lg:px-8 mt-auto">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
            <Logo size="sm" showTagline={true} />
            <div className="text-xs text-slate-500 dark:text-slate-400 font-medium text-center sm:text-right">
              SlideMind © 2026 — AI Study Assistant for University Students — <span className="text-indigo-600 dark:text-indigo-400 font-semibold">By Bashar Sufyan</span>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
