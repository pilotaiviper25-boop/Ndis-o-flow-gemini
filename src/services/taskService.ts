import { GoogleGenAI } from "@google/genai";
import { Task } from "../components/tasks/TaskCard";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export async function prioritizeTasks(tasks: Task[]): Promise<Task[]> {
  if (!tasks.length) return [];

  const prompt = `
    Prioritize the following tasks based on URGENCY. 
    Urgency is determined by:
    1. Priority level (High > Medium > Low).
    2. Due Date (Tasks due sooner are more urgent).
    3. Impact on NDIS participant outcomes.
    
    A High Priority task due tomorrow is the highest urgency.
    
    Return ONLY a JSON array of task IDs in the new prioritized order from most urgent to least urgent.
    
    Tasks:
    ${JSON.stringify(tasks)}
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
  });
  const responseText = response.text;
  
  try {
    const prioritizedIds: string[] = JSON.parse(responseText?.replace(/```json\n?|\n?```/g, '') || '[]');
    return prioritizedIds.map(id => tasks.find(t => t.id === id)!).filter(Boolean);
  } catch (e) {
    console.error("Failed to parse AI prioritization:", e);
    return tasks; // Fallback to original order
  }
}
