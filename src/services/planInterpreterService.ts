import { GoogleGenAI, Type } from "@google/genai";
import { auditLogger } from "./auditLogger";
import { auth } from "../firebase";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export async function interpretNDISPlan(fileData: string, mimeType: string) {
  const prompt = `
    Analyze the provided document.
    Classify the document type (e.g., "NDIS Plan", "Invoice", "Assessment").
    If it is an NDIS plan, extract key details including support items, their budgets, and analyze the plan for any potential budget utilization risks or warnings (e.g. categories with unusually low funding, or notes about expected high usage).
    Return JSON with the following structure:
    {
      "documentType": string,
      "planNumber": string | null,
      "startDate": string | null,
      "endDate": string | null,
      "totalBudget": number | null,
      "supportItems": Array<{
        "name": string,
        "budget": number,
        "category": string
      }> | null,
      "budgetRisks": Array<string> | null
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          inlineData: {
            data: fileData,
            mimeType: mimeType,
          },
        },
        { text: prompt },
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            documentType: { type: Type.STRING },
            planNumber: { type: Type.STRING },
            startDate: { type: Type.STRING },
            endDate: { type: Type.STRING },
            totalBudget: { type: Type.NUMBER },
            supportItems: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  budget: { type: Type.NUMBER },
                  category: { type: Type.STRING },
                },
              },
            },
            budgetRisks: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Potential budget risks or warnings identified from the plan."
            }
          },
        },
      },
    });

    const parsedData = JSON.parse(response.text?.replace(/```json\n?|\n?```/g, '') || '{}');

    auditLogger.log(
      'default-tenant', 
      auth.currentUser?.uid || 'anonymous', 
      'AI_GENERATION', 
      'NDIS_PLAN', 
      {
        action: 'interpretNDISPlan',
        prompt: prompt,
        output: parsedData
      }
    );

    return parsedData;
  } catch (e) {
    console.error("Failed to interpret document:", e);
    
    auditLogger.log(
      'default-tenant', 
      auth.currentUser?.uid || 'anonymous', 
      'AI_GENERATION_ERROR', 
      'NDIS_PLAN', 
      {
        action: 'interpretNDISPlan',
        prompt: prompt,
        error: String(e)
      }
    );

    return { error: "Failed to interpret document. Please try again." };
  }
}
