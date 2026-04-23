import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export interface SupportItem {
  category: string;
  description: string;
  budget: number;
  used: number;
  remaining: number;
}

export interface NDISPlanData {
  participantName: string;
  planStartDate: string;
  planEndDate: string;
  supportItems: SupportItem[];
}

export const interpretPlan = async (planText: string): Promise<NDISPlanData> => {
  const prompt = `Extract NDIS plan details from the following text. Return a JSON object matching the NDISPlanData structure.
  
  Text:
  ${planText}`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          participantName: { type: Type.STRING },
          planStartDate: { type: Type.STRING },
          planEndDate: { type: Type.STRING },
          supportItems: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                category: { type: Type.STRING },
                description: { type: Type.STRING },
                budget: { type: Type.NUMBER },
                used: { type: Type.NUMBER },
                remaining: { type: Type.NUMBER },
              },
              required: ["category", "description", "budget", "used", "remaining"],
            },
          },
        },
        required: ["participantName", "planStartDate", "planEndDate", "supportItems"],
      },
    },
  });

  return JSON.parse(response.text || '{}');
};
