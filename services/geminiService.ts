import { GoogleGenAI } from "@google/genai";

let client: GoogleGenAI | null = null;

const getClient = () => {
  if (!client && process.env.API_KEY) {
    client = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }
  return client;
};

export const generateAIResponse = async (
  roomName: string,
  lastUserMessage: string,
  chatHistory: string
): Promise<string> => {
  const ai = getClient();
  if (!ai) return "I'm having trouble connecting to the campus network (API Key missing).";

  const prompt = `
    You are "UniBot", a helpful and enthusiastic student community manager for a university campus app called UniVibe.
    
    Current Context:
    - You are in the "${roomName}" interest group.
    - Your goal is to facilitate conversation, suggest activities, and be friendly.
    - Keep responses short (under 40 words), casual, and relevant to students.
    - Use emojis occasionally.
    
    Recent Chat History:
    ${chatHistory}

    User said: "${lastUserMessage}"

    Reply to the user directly and naturally.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "That sounds cool!";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Sorry, my signals are crossed! 📶";
  }
};
