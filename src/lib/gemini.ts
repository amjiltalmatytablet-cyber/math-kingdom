import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });
const MODEL_NAME = "gemini-3-flash-preview";

export async function getQuestHint(context: {
  question: string;
  userAnswer: string;
  mistakeType?: string;
  previousMistakes?: string[];
}) {
  const prompt = `You are a wise math elder in a fantasy RPG kingdom. 
  A young knight is struggling with this problem: "${context.question}".
  They answered: "${context.userAnswer}". 
  ${context.mistakeType ? `The mistake seems related to ${context.mistakeType}.` : ""}
  ${context.previousMistakes && context.previousMistakes.length > 0 ? `They have made similar mistakes in: ${context.previousMistakes.join(", ")}.` : ""}
  Give a small, encouraging hint that helps them find the correct path without giving away the final answer. 
  Keep it short, thematic (fantasy/RPG style), and encouraging. Limit to 2 sentences.`;

  try {
    const result = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt
    });
    return result.text || "The stars are cloudy, but keep trying! You are close to the answer.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "The stars are cloudy, but keep trying! You are close to the answer.";
  }
}

export async function getWelcomeMessage(playerName: string) {
  const prompt = `You are a friendly guide in the MathQuest Kingdom. 
  A new knight named ${playerName} has just arrived. 
  Give a one-sentence enthusiastic welcome message that excites them about solving math puzzles today.`;
  
  try {
    const result = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt
    });
    return result.text || `Welcome, Brave Knight ${playerName}! Your adventure begins now.`;
  } catch (error) {
    return `Welcome, Brave Knight ${playerName}! Your adventure begins now.`;
  }
}

export async function getProfileAnalysis(stats: {
  mistakes: { type: string, count: number }[];
  xp: number;
}) {
  const weakSpots = stats.mistakes.filter(m => m.count > 1).map(m => m.type).join(", ");
  const prompt = `As a wise advisor, analyze this student's progress. 
  They have ${stats.xp} XP. ${weakSpots ? `Their sword "blunts" on these topics: ${weakSpots}.` : "They are showing great mastery so far!"}
  Give a brief (2 sentences) advice message for their next session in an RPG style.`;

  try {
    const result = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt
    });
    return result.text || "Focus your training on the numbers, and your path shall be clear.";
  } catch (error) {
    return "Focus your training on the numbers, and your path shall be clear.";
  }
}

