import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export async function performAISearch(query: string, tenantId: string) {
  // In production, this would query a vector database (e.g., pgvector in Cloud SQL)
  // For now, we use Gemini to perform semantic search on provided context.
  
  const prompt = `
    Perform a semantic search for "${query}" within the tenant "${tenantId}".
    Return a list of results as JSON:
    [
      { "type": "participant" | "task" | "compliance", "id": string, "title": string, "snippet": string }
    ]
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [{ text: prompt }],
    config: { responseMimeType: "application/json" },
  });

  return JSON.parse(response.text?.replace(/```json\n?|\n?```/g, '') || '[]');
}
