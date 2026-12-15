import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { SlideMindDocument, ActiveTab, UserSettings, ProcessingStatus, PageAIContent } from '../types';
import { storageService } from '../services/storage';
import { pdfService } from '../services/pdfService';
import { aiService } from '../services/aiService';

interface AppContextType {
  documents: SlideMindDocument[];
  activeDocument: SlideMindDocument | null;
  activeDocBlob: Blob | null;
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  selectedFile: File | null;
  setSelectedFile: (file: File | null) => void;
  isPdfLoading: boolean;
  pdfError: string | null;
  setPdfError: (err: string | null) => void;
  hasApiKey: boolean | null;
  checkApiKeyStatus: () => Promise<boolean>;
  
  // Settings
  settings: UserSettings;
  updateSettings: (newSettings: Partial<UserSettings>) => void;
  toggleTheme: () => void;

  // Document Operations
  createDocumentFromFile: (file: File) => Promise<SlideMindDocument | null>;
  openDocument: (id: string, targetPage?: number) => Promise<boolean>;
  deleteDocument: (id: string) => Promise<void>;
  startProcessing: (docId: string) => Promise<void>;
  retryPageProcessing: (docId: string, pageNumber: number) => Promise<void>;
  
  // Helper
  refreshDocuments: () => Promise<void>;
}

const DEFAULT_SETTINGS: UserSettings = {
  theme: 'light',
  targetLanguage: 'ar',
  explanationDetailLevel: 'balanced',
  autoProcessOnUpload: false,
  highYieldOnly: false,
};

const AppContext = createContext<AppContextType | undefined>(undefined);

// Helper to check and strip Stage 1 placeholder content from a document
function sanitizeDocument(doc: SlideMindDocument): { doc: SlideMindDocument; modified: boolean } {
  let modified = false;
  const updatedPages = doc.pages.map((p) => {
    if (p.aiContent && aiService.isPlaceholderContent(p.aiContent)) {
      modified = true;
      return {
        ...p,
        status: 'pending' as ProcessingStatus,
        aiContent: undefined,
        errorMessage: undefined,
      };
    }
    return p;
  });

  if (modified) {
    const completedCount = updatedPages.filter((p) => p.status === 'completed').length;
    const progress = doc.pageCount > 0 ? Math.round((completedCount / doc.pageCount) * 100) : 0;
    const processingStatus: ProcessingStatus =
      completedCount === doc.pageCount ? 'completed' : doc.processingStatus === 'processing' ? 'processing' : 'pending';

    return {
      doc: {
        ...doc,
        pages: updatedPages,
        progress,
        processingStatus,
      },
      modified: true,
    };
  }

  return { doc, modified: false };
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [documents, setDocuments] = useState<SlideMindDocument[]>([]);
  const [activeDocument, setActiveDocument] = useState<SlideMindDocument | null>(null);
  const [activeDocBlob, setActiveDocBlob] = useState<Blob | null>(null);
  const [activeTab, setActiveTabState] = useState<ActiveTab>('dashboard');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isPdfLoading, setIsPdfLoading] = useState<boolean>(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [hasApiKey, setHasApiKey] = useState<boolean | null>(null);
  
  // Track active processing jobs to prevent duplicate parallel processing
  const processingJobsRef = useRef<Set<string>>(new Set());

  const [settings, setSettings] = useState<UserSettings>(() => {
    const saved = localStorage.getItem('slidemind_settings');
    return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
  });

  // Check API Key Status
  const checkApiKeyStatus = useCallback(async (): Promise<boolean> => {
    const health = await aiService.checkHealth();
    setHasApiKey(health.hasApiKey);
    return health.hasApiKey;
  }, []);

  useEffect(() => {
    checkApiKeyStatus();
  }, [checkApiKeyStatus]);

  // Apply theme to document element
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('slidemind_settings', JSON.stringify(settings));
  }, [settings]);

  const toggleTheme = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const updateSettings = useCallback((newSettings: Partial<UserSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  }, []);

  // Fetch saved documents from IndexedDB and clean placeholders
  const refreshDocuments = useCallback(async () => {
    const docs = await storageService.getAllDocuments();
    const cleanedDocs: SlideMindDocument[] = [];

    for (let doc of docs) {
      const { doc: cleanedDoc, modified } = sanitizeDocument(doc);
      if (modified) {
        await storageService.saveDocument(cleanedDoc);
      }
      cleanedDocs.push(cleanedDoc);
    }

    setDocuments(cleanedDocs);
  }, []);

  useEffect(() => {
    refreshDocuments();
  }, [refreshDocuments]);

  // Tab switcher
  const setActiveTab = useCallback((tab: ActiveTab) => {
    setActiveTabState(tab);
  }, []);

  // Create a document record from a real uploaded PDF file
  const createDocumentFromFile = useCallback(async (file: File): Promise<SlideMindDocument | null> => {
    setIsPdfLoading(true);
    setPdfError(null);

    try {
      const validation = pdfService.validatePDF(file);
      if (!validation.valid) {
        setPdfError(validation.error || 'ملف غير صالح');
        setIsPdfLoading(false);
        return null;
      }

      // Load real PDF doc using pdfjs
      const pdfDoc = await pdfService.loadPDFDocument(file);
      const pageCount = pdfDoc.numPages;

      const docId = `doc_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      const pagesArray = [];

      // Extract thumbnails and prepare page structure
      for (let i = 1; i <= Math.min(pageCount, 50); i++) {
        let thumbnail = '';
        try {
          thumbnail = await pdfService.generateThumbnail(pdfDoc, i, 160);
        } catch (e) {
          console.warn(`Could not generate thumbnail for page ${i}`, e);
        }

        pagesArray.push({
          pageNumber: i,
          thumbnailUrl: thumbnail,
          status: 'pending' as ProcessingStatus,
        });
      }

      // If pageCount > 50, add remaining pages without thumbnail for speed
      for (let i = 51; i <= pageCount; i++) {
        pagesArray.push({
          pageNumber: i,
          status: 'pending' as ProcessingStatus,
        });
      }

      // Auto assign category based on file name or default General
      const lowerName = file.name.toLowerCase();
      let category: SlideMindDocument['category'] = 'General';
      if (lowerName.includes('med') || lowerName.includes('anat') || lowerName.includes('path') || lowerName.includes('pharma')) {
        category = 'Medicine';
      } else if (lowerName.includes('eng') || lowerName.includes('circ') || lowerName.includes('math') || lowerName.includes('phys')) {
        category = 'Engineering';
      } else if (lowerName.includes('chem') || lowerName.includes('bio') || lowerName.includes('lab')) {
        category = 'Science';
      } else if (lowerName.includes('code') || lowerName.includes('data') || lowerName.includes('cs') || lowerName.includes('algo')) {
        category = 'Computer Science';
      }

      const newDoc: SlideMindDocument = {
        id: docId,
        title: file.name.replace(/\.[^/.]+$/, ''),
        fileName: file.name,
        fileSize: file.size,
        pageCount: pageCount,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        processingStatus: 'pending',
        progress: 0,
        pages: pagesArray,
        category: category,
        lastStudiedPage: 1,
      };

      // Save document meta and PDF blob to IndexedDB
      await storageService.saveDocument(newDoc);
      await storageService.savePDFBlob(docId, file, file.name);

      await refreshDocuments();
      setActiveDocument(newDoc);
      setActiveDocBlob(file);
      setIsPdfLoading(false);
      return newDoc;
    } catch (err: any) {
      console.error('Error creating document:', err);
      setPdfError(err.message || 'حدث خطأ أثناء قراءة ملف الـ PDF. يرجى التأكد من سلامة الملف.');
      setIsPdfLoading(false);
      return null;
    }
  }, [refreshDocuments]);

  // Open an existing document
  const openDocument = useCallback(async (id: string, targetPage?: number): Promise<boolean> => {
    setIsPdfLoading(true);
    try {
      let doc = await storageService.getDocument(id);
      if (!doc) {
        setPdfError('المستند غير موجود');
        setIsPdfLoading(false);
        return false;
      }

      // Clean placeholders if any exist
      const { doc: cleanedDoc, modified } = sanitizeDocument(doc);
      if (modified) {
        doc = cleanedDoc;
        await storageService.saveDocument(doc);
      }

      const blob = await storageService.getPDFBlob(id);
      if (!blob) {
        setPdfError('تعذر تحميل ملف الـ PDF المخزن');
        setIsPdfLoading(false);
        return false;
      }

      if (targetPage && targetPage > 0 && targetPage <= doc.pageCount) {
        doc.lastStudiedPage = targetPage;
      }

      doc.updatedAt = Date.now();
      await storageService.saveDocument(doc);

      setActiveDocument(doc);
      setActiveDocBlob(blob);
      setActiveTabState('study');
      setIsPdfLoading(false);
      return true;
    } catch (err) {
      console.error('Error opening document:', err);
      setIsPdfLoading(false);
      return false;
    }
  }, []);

  // Delete document
  const deleteDocument = useCallback(async (id: string) => {
    await storageService.deleteDocument(id);
    if (activeDocument?.id === id) {
      setActiveDocument(null);
      setActiveDocBlob(null);
      setActiveTabState('dashboard');
    }
    await refreshDocuments();
  }, [activeDocument, refreshDocuments]);

  // Sequential Page Processing with Real Gemini API
  const startProcessing = useCallback(async (docId: string) => {
    // Prevent starting two processing jobs for the same document
    if (processingJobsRef.current.has(docId)) {
      console.warn(`Processing job for document ${docId} is already running.`);
      return;
    }

    // Verify API Key availability
    const apiKeyOk = await checkApiKeyStatus();
    if (!apiKeyOk) {
      setPdfError('مفتاح Gemini API غير مضاف إلى Secrets.');
      return;
    }

    processingJobsRef.current.add(docId);

    try {
      let doc = await storageService.getDocument(docId);
      if (!doc) return;

      // Sanitize old Stage 1 placeholders
      const { doc: cleanedDoc, modified } = sanitizeDocument(doc);
      if (modified) {
        doc = cleanedDoc;
      }

      doc.processingStatus = 'processing';
      doc.updatedAt = Date.now();
      await storageService.saveDocument(doc);
      setActiveDocument({ ...doc });

      // Fetch PDF Blob
      let blob = activeDocBlob;
      if (!blob || activeDocument?.id !== docId) {
        blob = (await storageService.getPDFBlob(docId)) || null;
      }

      if (!blob) {
        setPdfError('تعذر تحميل ملف الـ PDF لمعالجته.');
        processingJobsRef.current.delete(docId);
        return;
      }

      const pdfDoc = await pdfService.loadPDFDocument(blob);

      for (let pageNum = 1; pageNum <= doc.pageCount; pageNum++) {
        const pageIndex = doc.pages.findIndex((p) => p.pageNumber === pageNum);
        if (pageIndex === -1) continue;

        const currentPage = doc.pages[pageIndex];

        // 1. DUPLICATE CHECK: Skip pages that already have valid Gemini AI content
        const hasValidAiContent = Boolean(
          currentPage.aiContent && !aiService.isPlaceholderContent(currentPage.aiContent)
        );

        if (hasValidAiContent) {
          if (doc.pages[pageIndex].status !== 'completed') {
            doc.pages[pageIndex].status = 'completed';
          }
          continue;
        }

        // Update page status to processing
        doc.pages[pageIndex].status = 'processing';
        doc.pages[pageIndex].errorMessage = undefined;
        await storageService.saveDocument(doc);
        setDocuments((prev) => prev.map((d) => (d.id === doc.id ? { ...doc } : d)));
        if (activeDocument?.id === doc.id) {
          setActiveDocument({ ...doc });
        }

        let isQuotaExceeded = false;

        try {
          // Extract text and render high-resolution page image
          const pageText = await pdfService.extractPageText(pdfDoc, pageNum);
          let pageImageBase64 = '';
          try {
            pageImageBase64 = await pdfService.generateThumbnail(pdfDoc, pageNum, 1000);
          } catch (imgErr) {
            console.warn(`Could not render image for page ${pageNum}:`, imgErr);
          }

          // Call server-side Gemini API
          const aiResult = await aiService.processPageContent(
            pageNum,
            pageText,
            doc.title,
            pageImageBase64
          );

          doc.pages[pageIndex].status = 'completed';
          doc.pages[pageIndex].originalText = pageText;
          doc.pages[pageIndex].aiContent = aiResult;
          doc.pages[pageIndex].errorMessage = undefined;
        } catch (err: any) {
          console.error(`Error processing page ${pageNum}:`, err);

          if (err.isQuotaExceeded || err.status === 429 || String(err.message).includes('الحصة')) {
            isQuotaExceeded = true;
            doc.pages[pageIndex].status = 'quota_exceeded';
            doc.pages[pageIndex].errorMessage = err.message || 'تم استنفاد الحصة المجانية اليومية لـ Gemini لهذا المشروع. يرجى المحاولة بعد تجدد الحصة.';
            doc.processingStatus = 'quota_exceeded';
          } else {
            doc.pages[pageIndex].status = 'failed';
            doc.pages[pageIndex].errorMessage = err.message || 'فشلت معالجة الصفحة بواسطة Gemini';
          }
        }

        // Recalculate progress
        const completedCount = doc.pages.filter((p) => p.status === 'completed').length;
        doc.progress = Math.round((completedCount / doc.pageCount) * 100);
        doc.updatedAt = Date.now();

        await storageService.saveDocument(doc);
        setDocuments((prev) => prev.map((d) => (d.id === doc.id ? { ...doc } : d)));
        if (activeDocument?.id === doc.id) {
          setActiveDocument({ ...doc });
        }

        // STOP QUEUE IMMEDIATELY IF QUOTA IS EXHAUSTED (NO AUTOMATIC RETRIES)
        if (isQuotaExceeded) {
          console.warn(`Queue processing stopped at page ${pageNum} due to Gemini daily quota limit.`);
          break;
        }
      }

      // Final status check
      const failedCount = doc.pages.filter((p) => p.status === 'failed').length;
      const completedCount = doc.pages.filter((p) => p.status === 'completed').length;
      const quotaCount = doc.pages.filter((p) => p.status === 'quota_exceeded').length;

      if (quotaCount > 0 || doc.processingStatus === 'quota_exceeded') {
        doc.processingStatus = 'quota_exceeded';
      } else if (completedCount === doc.pageCount) {
        doc.processingStatus = 'completed';
        doc.progress = 100;
      } else if (failedCount > 0) {
        doc.processingStatus = 'failed';
      } else {
        doc.processingStatus = 'pending';
      }

      doc.updatedAt = Date.now();
      await storageService.saveDocument(doc);
      await refreshDocuments();
      if (activeDocument?.id === doc.id) {
        setActiveDocument({ ...doc });
      }
    } catch (err: any) {
      console.error('Fatal document processing error:', err);
    } finally {
      processingJobsRef.current.delete(docId);
    }
  }, [activeDocBlob, activeDocument, checkApiKeyStatus, refreshDocuments]);

  // Retry processing for a single failed page
  const retryPageProcessing = useCallback(async (docId: string, pageNumber: number) => {
    const apiKeyOk = await checkApiKeyStatus();
    if (!apiKeyOk) {
      setPdfError('مفتاح Gemini API غير مضاف إلى Secrets.');
      return;
    }

    const doc = await storageService.getDocument(docId);
    if (!doc) return;

    const pageIndex = doc.pages.findIndex((p) => p.pageNumber === pageNumber);
    if (pageIndex === -1) return;

    doc.pages[pageIndex].status = 'processing';
    doc.pages[pageIndex].errorMessage = undefined;
    doc.processingStatus = 'processing';
    await storageService.saveDocument(doc);
    setActiveDocument({ ...doc });

    try {
      const blob = await storageService.getPDFBlob(docId);
      if (blob) {
        const pdfDoc = await pdfService.loadPDFDocument(blob);
        const pageText = await pdfService.extractPageText(pdfDoc, pageNumber);
        let pageImageBase64 = '';
        try {
          pageImageBase64 = await pdfService.generateThumbnail(pdfDoc, pageNumber, 1000);
        } catch (imgErr) {
          console.warn(`Could not render image for page ${pageNumber}:`, imgErr);
        }

        const aiResult = await aiService.processPageContent(
          pageNumber,
          pageText,
          doc.title,
          pageImageBase64
        );

        doc.pages[pageIndex].status = 'completed';
        doc.pages[pageIndex].originalText = pageText;
        doc.pages[pageIndex].aiContent = aiResult;
        doc.pages[pageIndex].errorMessage = undefined;
      }
    } catch (err: any) {
      console.error(`Retry failed for page ${pageNumber}:`, err);
      if (err.isQuotaExceeded || err.status === 429 || String(err.message).includes('الحصة')) {
        doc.pages[pageIndex].status = 'quota_exceeded';
        doc.pages[pageIndex].errorMessage = err.message || 'تم استنفاد الحصة المجانية اليومية لـ Gemini لهذا المشروع. يرجى المحاولة بعد تجدد الحصة.';
        doc.processingStatus = 'quota_exceeded';
      } else {
        doc.pages[pageIndex].status = 'failed';
        doc.pages[pageIndex].errorMessage = err.message || 'فشلت إعادة معالجة الصفحة بواسطة Gemini';
      }
    }

    // Recalculate document progress & overall status
    const completedCount = doc.pages.filter((p) => p.status === 'completed').length;
    doc.progress = Math.round((completedCount / doc.pageCount) * 100);
    doc.processingStatus = completedCount === doc.pageCount ? 'completed' : 'pending';
    doc.updatedAt = Date.now();

    await storageService.saveDocument(doc);
    await refreshDocuments();
    if (activeDocument?.id === docId) {
      setActiveDocument({ ...doc });
    }
  }, [activeDocument, checkApiKeyStatus, refreshDocuments]);

  return (
    <AppContext.Provider
      value={{
        documents,
        activeDocument,
        activeDocBlob,
        activeTab,
        setActiveTab,
        selectedFile,
        setSelectedFile,
        isPdfLoading,
        pdfError,
        setPdfError,
        hasApiKey,
        checkApiKeyStatus,
        settings,
        updateSettings,
        toggleTheme,
        createDocumentFromFile,
        openDocument,
        deleteDocument,
        startProcessing,
        retryPageProcessing,
        refreshDocuments,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
