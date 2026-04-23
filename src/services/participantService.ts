import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export async function parseParticipantData(text: string) {
  const prompt = `
    Extract participant details from the following text and return as JSON.
    Fields: fullName, email, phone, planNumber, planStartDate, planEndDate, fundingType.
    FundingType must be one of: "NDIA Managed", "Plan Managed", "Self Managed".
    
    Text:
    ${text}
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
  });
  const responseText = response.text;
  
  try {
    // Clean up markdown code blocks if present
    const jsonString = responseText?.replace(/```json\n?|\n?```/g, '') || '';
    return JSON.parse(jsonString);
  } catch (e) {
    console.error("Failed to parse AI participant data:", e);
    return null;
  }
}
