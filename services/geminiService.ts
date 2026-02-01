import { GoogleGenAI, Type } from "@google/genai";
import { GeneratedScenario } from '../types';

// Initialize Gemini Client
// Note: In a real production app, this key should be proxied or carefully managed.
// We assume process.env.API_KEY is available as per guidelines.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateGameScenario = async (): Promise<GeneratedScenario | null> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Generate a funny, cartoonish scenario for a game where a small cat chases a large elephant. 
      Also provide gameplay modifiers based on the story.
      
      Output JSON format.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            story: {
              type: Type.STRING,
              description: "A short, funny, one-sentence backstory about why the cat is chasing the elephant."
            },
            catSpeed: {
              type: Type.NUMBER,
              description: "Speed multiplier for the cat (between 0.8 and 1.5). Higher means angrier cat."
            },
            elephantSize: {
              type: Type.NUMBER,
              description: "Size multiplier for the elephant (between 0.8 and 1.2)."
            },
            themeColor: {
              type: Type.STRING,
              description: "A hex color code representing the mood of the chase (e.g. red for angry, pink for silly)."
            }
          },
          required: ["story", "catSpeed", "elephantSize", "themeColor"]
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as GeneratedScenario;
    }
    return null;

  } catch (error) {
    console.error("Failed to generate scenario:", error);
    return null;
  }
};