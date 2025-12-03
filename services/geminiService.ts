import { GoogleGenAI, Type } from "@google/genai";
import { ReceiptData } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const TAX_ASSISTANT_MODEL = 'gemini-2.5-flash';
const VISION_MODEL = 'gemini-2.5-flash';

export const streamTaxAdvice = async (
  history: { role: 'user' | 'model'; text: string }[],
  newMessage: string
) => {
  const chat = ai.chats.create({
    model: TAX_ASSISTANT_MODEL,
    config: {
      systemInstruction: `You are an expert tax consultant named "SmartTax Agent". 
      You help users understand tax forms, deductions, and credits. 
      Keep answers concise, friendly, and formatted with clear paragraphs or bullet points. 
      Do not give binding legal advice; always suggest consulting a professional for complex cases.`,
    },
    history: history.map(h => ({
      role: h.role,
      parts: [{ text: h.text }]
    }))
  });

  return await chat.sendMessageStream({ message: newMessage });
};

export const analyzeReceiptImage = async (base64Image: string, mimeType: string): Promise<ReceiptData> => {
  const response = await ai.models.generateContent({
    model: VISION_MODEL,
    contents: {
      parts: [
        {
          inlineData: {
            data: base64Image,
            mimeType: mimeType,
          },
        },
        {
          text: "Analyze this receipt. Extract merchant name, date, total amount, and categorize it for tax purposes (e.g., Office Supplies, Meals, Travel). Provide a short summary.",
        },
      ],
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          merchant: { type: Type.STRING },
          date: { type: Type.STRING },
          amount: { type: Type.NUMBER },
          category: { type: Type.STRING },
          summary: { type: Type.STRING },
        },
        required: ["merchant", "amount", "category"],
      },
    },
  });

  if (!response.text) {
    throw new Error("Failed to analyze receipt");
  }

  return JSON.parse(response.text) as ReceiptData;
};

export const getTaxSuggestions = async (context: string): Promise<string> => {
    const response = await ai.models.generateContent({
        model: TAX_ASSISTANT_MODEL,
        contents: `Based on the following financial summary, suggest 3 potential tax deductions or credits the user might have missed. Keep it brief. Summary: ${context}`,
    });
    return response.text || "No suggestions available.";
};
