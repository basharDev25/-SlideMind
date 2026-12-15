import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Allow large payloads for base64 image data from PDF pages
app.use(express.json({ limit: "50mb" }));

// GET /api/health - Diagnostic check for server and Gemini API key configuration
app.get("/api/health", (req, res) => {
  const apiKey = process.env.GEMINI_API_KEY;
  const hasApiKey = Boolean(apiKey && apiKey.trim().length > 0);
  res.json({
    status: "ok",
    hasApiKey,
  });
});

// POST /api/process-page - Real Gemini page analysis endpoint
app.post("/api/process-page", async (req, res) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey.trim().length === 0) {
      return res.status(500).json({
        error: "مفتاح Gemini API غير مضاف إلى Secrets.",
      });
    }

    const { pageNumber, pageText, pageImageBase64, documentTitle } = req.body;

    if (!pageNumber) {
      return res.status(400).json({ error: "رقم الصفحة مطلوب" });
    }

    const ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });

    const systemInstruction = `You are a distinguished university professor of Medical Microbiology, Virology, and Academic Sciences (Medicine, Science, Engineering, Computer Science).
Analyze the provided lecture slide/page with strict academic rigour and medical accuracy.

CRITICAL INSTRUCTIONS FOR ACADEMIC EXCELLENCE & MEDICAL ACCURACY:

1. PERSONA & ACCURACY:
- Act as an expert university professor and academic tutor.
- All information must be medically accurate, academically precise, faithful to the slide, and free from exaggerated, dramatic, or inaccurate language.
- Do NOT invent information or facts not supported by the slide.

2. TEXT EXTRACTION CLEANUP:
- PDF text extraction often produces broken English words with spurious spaces or broken hyphenation (e.g., "l ife" -> "life", "se veral" -> "several", "COVID - 19" -> "COVID-19", "v irion" -> "virion", "in tracellular" -> "intracellular").
- Reconstruct these extraction artifacts into proper, clean English terminology before analysis. Do NOT reproduce broken extraction errors.

3. ARABIC TRANSLATION:
- Provide an academically formal, medically correct, and natural Arabic translation of ALL text on the slide.
- Preserve important medical/scientific terminology in English in parentheses on first occurrence.
  Example: "طفيليات إجبارية داخل الخلايا (Obligate intracellular parasites)"
  Example: "الدُّقَيقة الفيروسية (Virion)"
- Do not overuse English unnecessarily, but maintain essential scientific precision.

4. SCIENTIFIC & MEDICAL PRECISION:
- Avoid scientifically inaccurate generalizations. For instance, do NOT state that "viruses completely lack membranes", because enveloped viruses possess a lipid envelope derived from host-cell membranes. State accurately that viruses lack cellular structure and independent metabolic machinery, while enveloped viruses possess a host-derived lipid envelope.
- Avoid dramatic phrasing like "forcing the cell to violate its normal functions". Use scientifically rigorous Arabic phrasing like "تسخير الآليات الخلوية للعائل لإنتاج المكونات الفيروسية وتكوين جسيمات فيروسية جديدة."

5. PROFESSOR EXPLANATION:
- Do NOT simply repeat or rephrase the translation.
- Explain the slide conceptually: What is the core idea? Why is it clinically/academically important? What are the key mechanisms? What should a university student remember? What distinctions are critical for exams?

6. SIMPLIFIED CONCEPTS:
- Provide 3 to 6 concise, high-yield concepts formatted strictly as: "Term → simple academic explanation in Arabic".
  Example: "Virus → عامل معدٍ غير خلوي يعتمد كلياً على خلية العائل المضيفة للتكاثر."
  Example: "Obligate intracellular parasite → عامل لا يستطيع التكاثر وإنجاز دورة حياته إلا داخل خلية حية."

7. EXAM FOCUS & HIGH YIELD:
- Provide concise, high-yield exam questions, model answers, and practical exam tips ("نقاط مهمة للامتحان") directly supported by the slide content.

8. INTERNAL OUTPUT QUALITY CONTROL CHECKLIST:
Before finalizing your JSON output, internally verify:
- [ ] Is the Arabic translation faithful, formal, and accurate?
- [ ] Are medical and scientific terms correct with English in parentheses?
- [ ] Were broken PDF text artifacts corrected?
- [ ] Are scientific statements accurate (e.g. envelopes vs metabolic machinery)?
- [ ] Is the explanation genuinely explanatory rather than a translation repeat?
- [ ] Are simplified concepts formatted as "Term → Explanation"?
- [ ] Are exam points high-yield and concise?`;

    const parts: any[] = [];

    // Add page image if available
    if (pageImageBase64 && typeof pageImageBase64 === "string") {
      const base64Data = pageImageBase64.replace(/^data:image\/\w+;base64,/, "");
      parts.push({
        inlineData: {
          mimeType: "image/png",
          data: base64Data,
        },
      });
    }

    const promptText = `Analyze Page ${pageNumber} of the document "${documentTitle || "Lecture"}".

Extracted text from PDF page:
"""
${pageText || "No extracted text available. Please rely on the visible page image if provided."}
"""

Please provide a complete structured educational analysis of this page in JSON format.`;

    parts.push({ text: promptText });

    // Configurable model (defaults to gemini-3.6-flash)
    const targetModel = process.env.GEMINI_MODEL || "gemini-3.6-flash";

    const response = await ai.models.generateContent({
      model: targetModel,
      contents: { parts },
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            arabicTranslation: {
              type: Type.STRING,
              description: "Accurate Arabic translation of all meaningful text on the page",
            },
            professorExplanation: {
              type: Type.STRING,
              description: "Detailed academic explanation of the slide content in clear Arabic",
            },
            simplifiedConcepts: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of simplified core concepts from the page",
            },
            importantTerms: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  term: { type: Type.STRING, description: "Original English medical or scientific term" },
                  arabicTerm: { type: Type.STRING, description: "Arabic translation/meaning of the term" },
                  definition: { type: Type.STRING, description: "Clear definition or meaning in Arabic" },
                },
                required: ["term", "definition"],
              },
              description: "Key technical terms with English term and Arabic meaning",
            },
            keyPoints: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "High-yield key takeaways from the page",
            },
            examFocus: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING, description: "Potential university exam question" },
                  answer: { type: Type.STRING, description: "Model answer for the exam question" },
                  tip: { type: Type.STRING, description: "High-yield exam tip or advice" },
                  highYield: { type: Type.BOOLEAN, description: "Whether this is high yield" },
                },
                required: ["question", "answer"],
              },
              description: "Exam-focused high-yield Q&A and tips",
            },
            pageSummary: {
              type: Type.STRING,
              description: "Concise Arabic summary of the page",
            },
          },
          required: [
            "arabicTranslation",
            "professorExplanation",
            "keyPoints",
            "importantTerms",
            "examFocus",
            "pageSummary",
          ],
        },
      },
    });

    const responseText = response.text.trim();
    let parsedData: any;
    try {
      parsedData = JSON.parse(responseText);
    } catch (parseErr) {
      console.error("Failed to parse JSON response from Gemini:", responseText);
      return res.status(500).json({ error: "فشل فك شفرة استجابة Gemini JSON" });
    }

    // Ensure fallback arrays exist if missing
    const pageAIContent = {
      arabicTranslation: parsedData.arabicTranslation || "لا تتوفر ترجمة لهذه الصفحة.",
      professorExplanation: parsedData.professorExplanation || "لا يتوفر شرح تفصيلي لهذه الصفحة.",
      simplifiedConcepts: Array.isArray(parsedData.simplifiedConcepts) ? parsedData.simplifiedConcepts : [],
      importantTerms: Array.isArray(parsedData.importantTerms) ? parsedData.importantTerms : [],
      keyPoints: Array.isArray(parsedData.keyPoints) ? parsedData.keyPoints : [],
      examFocus: Array.isArray(parsedData.examFocus) ? parsedData.examFocus : [],
      pageSummary: parsedData.pageSummary || "",
    };

    return res.json({ success: true, pageAIContent });
  } catch (err: any) {
    console.error("Error in /api/process-page:", err);

    const errStr = String(err?.message || err || "");
    const is404 = errStr.includes("404") || err?.status === 404 || errStr.includes("NOT_FOUND");
    if (is404) {
      return res.status(404).json({
        error: "نموذج Gemini المحدد غير متاح حاليًا. يرجى التحقق من إعداد GEMINI_MODEL.",
        errorType: "model_not_found",
      });
    }

    const is429 = errStr.includes("429") || err?.status === 429 || errStr.includes("RESOURCE_EXHAUSTED");
    const isDailyQuota = is429 && (
      errStr.includes("GenerateRequestsPerDayPerProject") ||
      errStr.includes("FreeTier") ||
      errStr.includes("PerDay") ||
      errStr.includes("Quota") ||
      errStr.includes("quota")
    );

    if (is429) {
      const quotaMsg = isDailyQuota
        ? "تم استنفاد الحصة المجانية اليومية لـ Gemini لهذا المشروع. يرجى المحاولة بعد تجدد الحصة."
        : "تم تجاوز معدل الطلبات لـ Gemini. يرجى الانتظار قليلاً قبل المتابعة.";

      return res.status(429).json({
        error: quotaMsg,
        isQuotaExceeded: true,
        isDailyQuota,
        errorType: "quota_exceeded",
      });
    }

    return res.status(500).json({
      error: err.message || "حدث خطأ غير متوقع أثناء معالجة الصفحة عبر Gemini",
    });
  }
});

// Serve Vite dev server or static files in production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`SlideMind server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
