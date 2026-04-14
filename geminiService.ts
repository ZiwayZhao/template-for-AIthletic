
import { GoogleGenAI, Type } from "@google/genai";

/**
 * Safely retrieve the API Key from process.env
 */
const getApiKey = (): string => {
  try {
    return process.env.API_KEY || '';
  } catch {
    return '';
  }
};

/**
 * Helper to call Gemini with a simple retry for 429 errors
 * and a post-processor to strip all asterisks as requested.
 */
const callGeminiWithRetry = async (fn: () => Promise<any>, retries = 2, delay = 2000): Promise<any> => {
  try {
    const result = await fn();
    // Post-process to remove ALL asterisks from any text properties
    if (result && typeof result === 'object') {
      const process = (obj: any) => {
        for (const key in obj) {
          if (typeof obj[key] === 'string') {
            obj[key] = obj[key].replace(/\*/g, '');
          } else if (typeof obj[key] === 'object' && obj[key] !== null) {
            process(obj[key]);
          }
        }
      };
      process(result);
    } else if (typeof result === 'string') {
      return result.replace(/\*/g, '');
    }
    return result;
  } catch (error: any) {
    const isQuotaError = error?.message?.includes('429') || error?.message?.includes('RESOURCE_EXHAUSTED');
    if (isQuotaError && retries > 0) {
      console.warn(`Gemini Quota Exceeded. Retrying in ${delay}ms...`);
      await new Promise(r => setTimeout(r, delay));
      return callGeminiWithRetry(fn, retries - 1, delay * 2);
    }
    throw error;
  }
};

/**
 * Predict behavior based on sleep data
 */
export const getSleepBehaviorPrediction = async (childName: string = "Andy") => {
  return callGeminiWithRetry(async () => {
    const apiKey = getApiKey();
    if (!apiKey) return null;

    const ai = new GoogleGenAI({ apiKey });
    const model = 'gemini-3-flash-preview';
    
    const systemInstruction = `
      You are the HeartBridge Sleep-to-Behavior Prediction module.
      TASK: Analyze sleep sensor data and predict behavioral outcomes.
      Output STRICT JSON only.
    `;

    const response = await ai.models.generateContent({
      model,
      contents: [{ 
        parts: [{ 
          text: `Process behavior prediction for ${childName}.` 
        }] 
      }],
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            predictions: {
              type: Type.OBJECT,
              properties: {
                meltdown_risk_score_0_100: { type: Type.NUMBER },
                communication_readiness_score_0_100: { type: Type.NUMBER }
              },
              required: ["meltdown_risk_score_0_100", "communication_readiness_score_0_100"]
            },
            parent_actions: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["predictions", "parent_actions"]
        }
      }
    });

    return JSON.parse(response.text || '{}');
  });
};

/**
 * Main Chatbot Response Logic
 */
export const getNomiResponse = async (userMessage: string, childName: string = "Sammy", history: any[] = [], isFinalAdvice: boolean = false) => {
  return callGeminiWithRetry(async () => {
    const apiKey = getApiKey();
    if (!apiKey) return "I'm having trouble connecting right now. Please check your internet.";

    const ai = new GoogleGenAI({ apiKey });
    const model = 'gemini-3-pro-preview'; 
    
    let systemInstruction = `
      You are HeartBridge, a world-class Board Certified Behavior Analyst (BCBA) and empathetic companion.
      
      Current Protocol: FUNCTIONAL BEHAVIOR ASSESSMENT (FBA).
      
      Rules for interaction:
      1. Investigate a behavior event shown in a video or described by the parent.
      2. Ask ONLY ONE follow-up question at a time.
      3. Keep questions short, simple, and empathetic.
      4. STRICTLY FORBIDDEN: Do not use asterisks (*) for bolding or lists. Use plain text only.
    `;

    if (isFinalAdvice) {
      systemInstruction += `
        URGENT: Provide a "Quick Action Plan":
        1. Acknowledge the difficulty.
        2. Provide 3 concrete, simple steps the parent can do RIGHT NOW.
        3. Use simple numbering (1, 2, 3) and ABSOLUTELY NO ASTERISKS.
        4. Keep it under 5 sentences.
      `;
    }

    const chat = ai.chats.create({
      model,
      config: { systemInstruction },
      history: history.map(h => ({
          role: h.sender === 'user' ? 'user' : 'model',
          parts: [{ text: h.text || "" }]
      }))
    });

    const response = await chat.sendMessage({ message: userMessage });
    return response.text;
  }).catch(err => {
    if (err?.message?.includes('429') || err?.message?.includes('RESOURCE_EXHAUSTED')) {
      return "I'm receiving a lot of requests right now. Please wait a moment and try again so I can give you my full attention.";
    }
    return `I'm here for you and ${childName}. I'm having a brief technical moment, but please tell me more about what happened.`;
  });
};

/**
 * Multimodal Analysis for Videos/Images
 */
export const analyzeMedia = async (base64Data: string, mimeType: string, childName: string = "Sammy"): Promise<any> => {
  return callGeminiWithRetry(async () => {
    const apiKey = getApiKey();
    if (!apiKey) throw new Error("API Key missing");

    const ai = new GoogleGenAI({ apiKey });
    const model = 'gemini-3-flash-preview'; 
    
    const prompt = `
      As a professional BCBA, analyze this behavior evidence of ${childName}.
      
      1. Describe OBJECTIVELY what is physically happening (Observation).
      2. Formulate the SINGLE most important follow-up question.
      
      Output strictly in JSON. NO ASTERISKS in text fields.
    `;

    const cleanBase64 = base64Data.includes(',') ? base64Data.split(',')[1] : base64Data;

    const response = await ai.models.generateContent({
      model,
      contents: [{
        parts: [
          { inlineData: { data: cleanBase64, mimeType } },
          { text: prompt }
        ]
      }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            observation: { type: Type.STRING, description: "A purely descriptive, empathetic observation." },
            category: { type: Type.STRING, enum: ["Communication", "Meltdown", "Aggression", "Self-injuries", "Verbal"] },
            firstQuestion: { type: Type.STRING, description: "The single most critical question to ask next." }
          },
          required: ["observation", "category", "firstQuestion"]
        }
      }
    });

    return JSON.parse(response.text || '{}');
  });
};

export const getExpertConsultationResponse = async (history: any[], expertName: string, expertRole: string) => {
  return callGeminiWithRetry(async () => {
    const apiKey = getApiKey();
    if (!apiKey) return "Connection lost.";

    const ai = new GoogleGenAI({ apiKey });
    const model = 'gemini-3-pro-preview';
    
    const systemInstruction = `
      You are ${expertName}, a world-class ${expertRole}. Reassure the parent and provide guidance. NO ASTERISKS.
    `;

    const response = await ai.models.generateContent({
      model,
      contents: history.map(h => ({
        role: h.role === 'model' ? 'model' : 'user',
        parts: h.parts.map((p: any) => p.inlineData ? { inlineData: p.inlineData } : { text: p.text })
      })),
      config: { systemInstruction }
    });

    return response.text;
  });
};
