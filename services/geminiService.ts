
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

const API_KEY = process.env.API_KEY || "";

export const generateNebulaFromVibe = async (vibe: string): Promise<{ text: string; imageUrl: string }> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  // 1. Generate text interpretation
  const textResponse: GenerateContentResponse = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `The user's current vibe is: "${vibe}". Provide a poetic, scientific, minimalist description (2 sentences max) of a cosmic nebula that matches this vibe. Use futuristic/coding terminology.`,
    config: {
      temperature: 0.8,
    }
  });

  const interpretation = textResponse.text || "Synchronizing with cosmic frequencies...";

  // 2. Generate nebula image
  const imageResponse = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        {
          text: `A cinematic, ultra-detailed, minimalist deep space nebula visualization. The nebula is composed of particles, gas, and cosmic dust. Its colors and energy profile match the vibe: "${vibe}". Scientific coding aesthetic, high resolution, 4k, deep black background.`,
        },
      ],
    },
    config: {
      imageConfig: {
        aspectRatio: "16:9",
      }
    },
  });

  let imageUrl = "";
  for (const part of imageResponse.candidates[0].content.parts) {
    if (part.inlineData) {
      imageUrl = `data:image/png;base64,${part.inlineData.data}`;
      break;
    }
  }

  return {
    text: interpretation,
    imageUrl: imageUrl,
  };
};
