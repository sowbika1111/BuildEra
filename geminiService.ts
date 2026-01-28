
import { GoogleGenAI, Type } from "@google/genai";
import { EstimationResult } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getCostEstimation = async (
  projectData: {
    elements: any[];
    location: string;
    finishLevel: string;
    includeVastu: boolean;
  }
): Promise<EstimationResult> => {
  const prompt = `
    Act as a professional Quantity Surveyor. Analyze this floor plan:
    Location: ${projectData.location}
    Finish Level: ${projectData.finishLevel}
    Elements (JSON): ${JSON.stringify(projectData.elements)}
    
    Calculate a realistic construction budget including:
    1. Civil & Structure (based on floor area from room elements)
    2. Openings (Doors and Windows count)
    3. Finishing & Flooring (Luxury/Std/Econ levels)
    4. Interior Fixtures (Sofa, Bed, etc. based on placed elements)
    5. Vastu corrections cost (if requested)

    Return the data as a detailed JSON estimation.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          totalCost: { type: Type.NUMBER },
          currency: { type: Type.STRING },
          breakdown: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                category: { type: Type.STRING },
                estimatedCost: { type: Type.NUMBER },
                description: { type: Type.STRING }
              },
              required: ["category", "estimatedCost", "description"]
            }
          },
          aiInsights: { type: Type.STRING },
          vastuCompliance: { type: Type.STRING }
        },
        required: ["totalCost", "currency", "breakdown", "aiInsights"]
      }
    }
  });

  try {
    return JSON.parse(response.text);
  } catch (e) {
    throw new Error("Invalid response from AI estimation service.");
  }
};

export const getDesignSuggestions = async (promptText: string): Promise<string> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: promptText,
    config: {
      systemInstruction: "You are Buildera AI, a professional architect assistant with deep expertise in Vastu Shastra, modern spatial planning, and interior design. Provide technical, actionable advice."
    }
  });
  return response.text;
};
