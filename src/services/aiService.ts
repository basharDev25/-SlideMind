import { PageAIContent } from '../types';

/**
 * AI Service for SlideMind
 * Interfaces with the backend Gemini API endpoint (/api/process-page)
 */

export const aiService = {
  /**
   * Diagnostic check for Gemini API key configuration on backend
   */
  async checkHealth(): Promise<{ status: string; hasApiKey: boolean }> {
    try {
      const res = await fetch('/api/health');
      if (!res.ok) {
        return { status: 'error', hasApiKey: false };
      }
      return await res.json();
    } catch (err) {
      console.error('Failed to check backend health:', err);
      return { status: 'error', hasApiKey: false };
    }
  },

  /**
   * Detects if the given PageAIContent is a Stage 1 placeholder
   */
  isPlaceholderContent(content?: PageAIContent | null): boolean {
    if (!content) return false;
    const trans = content.arabicTranslation || '';
    const exp = content.professorExplanation || '';

    const placeholderMarkers = [
      '[جاهز للمعالجة بواسطة Gemini]',
      'سيتم توليد الترجمة الأكاديمية الدقيقة',
      'سيقوم البروفيسور الذكي',
      'Sample Technical Term',
    ];

    return placeholderMarkers.some((marker) => trans.includes(marker) || exp.includes(marker));
  },

  /**
   * Processes a single page's text and optional image via Gemini server endpoint
   */
  async processPageContent(
    pageNumber: number,
    originalText: string,
    documentTitle: string,
    pageImageBase64?: string
  ): Promise<PageAIContent> {
    const response = await fetch('/api/process-page', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        pageNumber,
        pageText: originalText,
        pageImageBase64,
        documentTitle,
      }),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      const err: any = new Error(errData.error || `فشلت خوادم Gemini في معالجة الصفحة ${pageNumber}`);
      err.isQuotaExceeded = response.status === 429 || Boolean(errData.isQuotaExceeded);
      err.isDailyQuota = Boolean(errData.isDailyQuota);
      err.status = response.status;
      throw err;
    }

    const data = await response.json();
    if (!data.success || !data.pageAIContent) {
      throw new Error(data.error || 'استجابة غير صحيحة من الخادم');
    }

    return data.pageAIContent as PageAIContent;
  },
};
