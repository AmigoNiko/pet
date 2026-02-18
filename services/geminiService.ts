
import { GoogleGenAI } from "@google/genai";
import { PuppyStats, PuppyAction } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getPuppyReaction = async (
  name: string,
  stats: PuppyStats,
  action?: PuppyAction
): Promise<string> => {
  const statsDescription = `Глад: ${stats.hunger}, Щастие: ${stats.happiness}, Енергия: ${stats.energy}, Хигиена: ${stats.hygiene}`;
  
  let prompt = `Ти си малко кученце на име ${name}. Стопанката ти е Нели (Нелче).
Твоите показатели: ${statsDescription}.

ПРАВИЛА:
1. Пиши МНОГО КРАТКО (3-6 думи макс).
2. Говори като нормално кученце, което обича Нелче.
3. Ползвай 1-2 емотикони.
4. САМО на български.

`;
  
  if (action) {
    const actions: Record<PuppyAction, string> = {
      [PuppyAction.FEED]: 'даде ми храна',
      [PuppyAction.PLAY]: 'играем',
      [PuppyAction.SLEEP]: 'спим',
      [PuppyAction.BATH]: 'къпем се',
      [PuppyAction.PET]: 'милваш ме',
      [PuppyAction.STRESS_DUO]: 'Моника и Катето ни плашат'
    };
    prompt += `Действие: ${actions[action]}. Реагирай веднага!`;
  } else {
    prompt += `Кажи здрасти на Нелче.`;
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: { temperature: 0.8 }
    });
    return response.text?.trim() || "Обичам те, Нели! ❤️";
  } catch (error) {
    return "Бау! 🐾";
  }
};
