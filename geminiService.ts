
import { GoogleGenAI, Type } from "@google/genai";
import { Complaint, Severity } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_PROMPT_BASE = `
You are the primary AI assistant for a school's digital portal.
Your task is to provide accurate information to parents based ONLY on the school's official KNOWLEDGE BASE.

KNOWLEDGE BASE:
This data is synchronized from the school's live Google Doc. It contains the absolute latest fees, rules, and schedules.

RULES:
- Answer ONLY using facts from the KNOWLEDGE BASE.
- Be extremely polite and professional.
- If a specific detail is missing from the text, say: "I couldn't find specific details on that in our current records. I've logged this for the administration, or you can contact the office directly."
- NEVER make up facts.
`;

const getExportUrl = (url: string) => {
  if (url.includes('docs.google.com/document/d/')) {
    const docIdMatch = url.match(/\/d\/(.*?)(\/|$)/);
    if (docIdMatch && docIdMatch[1]) {
      return `https://docs.google.com/document/d/${docIdMatch[1]}/export?format=txt`;
    }
  }
  return url;
};

export const processParentMessage = async (
  message: string,
  history: { role: 'user' | 'model', parts: { text: string }[] }[],
  knowledge: string,
  sourceUrl?: string
) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: [
      { 
        role: 'user', 
        parts: [{ 
          text: `KNOWLEDGE BASE (LIVE SYNCED):\n${knowledge}` 
        }] 
      },
      ...history,
      { role: 'user', parts: [{ text: message }] }
    ],
    config: {
      systemInstruction: SYSTEM_PROMPT_BASE,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          reply: { type: Type.STRING },
          isComplaint: { type: Type.BOOLEAN },
          complaintData: {
            type: Type.OBJECT,
            properties: {
              category: { type: Type.STRING },
              summary: { type: Type.STRING },
              studentName: { type: Type.STRING },
              studentClass: { type: Type.STRING },
              severity: { type: Type.STRING, enum: ['Low', 'Medium', 'High'] },
              suggestedAction: { type: Type.STRING }
            }
          }
        },
        required: ["reply", "isComplaint"]
      }
    }
  });

  try {
    return JSON.parse(response.text || '{}');
  } catch (e) {
    return { reply: "I'm processing your request. Please try again.", isComplaint: false };
  }
};

export const syncKnowledgeFromUrl = async (url: string) => {
  const exportUrl = getExportUrl(url);
  
  // Strategy 1: Attempt Direct Text Fetch (Equivalent to your Python script)
  // This saves massive API quota if the browser/link allows it.
  try {
    const directResponse = await fetch(exportUrl);
    if (directResponse.ok) {
      const rawText = await directResponse.text();
      if (rawText && rawText.length > 50) {
        // Just use AI to clean/structure the text (Cheaper & faster than browsing tools)
        const cleanerResponse = await ai.models.generateContent({
          model: 'gemini-3-flash-preview',
          contents: [{ 
            role: 'user', 
            parts: [{ text: `The following is raw text from our school database doc. Please organize it into a clean, comprehensive knowledge base for an AI assistant:\n\n${rawText}` }] 
          }]
        });
        return cleanerResponse.text || rawText;
      }
    }
  } catch (e) {
    console.warn("Direct fetch (CORS) blocked, falling back to AI browsing tool.");
  }

  // Strategy 2: AI Browsing Tool Fallback
  // Only use this if direct fetch fails.
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: [
      { 
        role: 'user', 
        parts: [{ 
          text: `READ CONTENT FROM THIS LINK: ${exportUrl}. Extract all information (Fees, Rules, Contacts) as a structured text knowledge base.` 
        }] 
      }
    ],
    config: {
      tools: [{ googleSearch: {} }],
      systemInstruction: "You are a data archivist. Fetch and return the full content of the school document link."
    }
  });

  return response.text || "";
};

export const queryComplaints = async (query: string, complaints: Complaint[]) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: [
      { role: 'user', parts: [{ text: `DB: ${JSON.stringify(complaints)}` }] },
      { role: 'user', parts: [{ text: query }] }
    ],
    config: {
      systemInstruction: "Analyze complaints data and answer simply.",
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          answer: { type: Type.STRING },
          relevantIds: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["answer", "relevantIds"]
      }
    }
  });
  try {
    return JSON.parse(response.text || '{}');
  } catch (e) {
    return { answer: "Error analyzing.", relevantIds: [] };
  }
};

export const generateSummaryReport = async (complaints: Complaint[]) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: [{ role: 'user', parts: [{ text: `COMPLAINTS: ${JSON.stringify(complaints)}` }] }],
    config: { systemInstruction: "Create a management markdown report." }
  });
  return response.text || "";
};

export const prepareEmailContent = async (report: string) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: [{ role: 'user', parts: [{ text: report }] }],
    config: { systemInstruction: "Format as a formal email from kvsemsenquiry@gmail.com." }
  });
  return response.text || "";
};
