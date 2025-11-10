import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

export interface TranslationResult {
    translation: string;
    explanation: string;
}

export const getContextualTranslation = async (text: string, phraseToTranslate: string): Promise<TranslationResult> => {
    const prompt = `
        Dans le texte anglais suivant, traduis l'expression "${phraseToTranslate}" en français et explique sa signification dans ce contexte.
        Texte : "${text}"

        Le format de sortie DOIT être un JSON valide respectant l'interface "TranslationResult".
        - translation: La traduction française de l'expression.
        - explanation: Une explication claire et concise de ce que signifie l'expression dans le contexte donné.

        Ne produis RIEN d'autre que le JSON.
    `;

    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const jsonString = response.text().replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(jsonString) as TranslationResult;
    } catch (error) {
        console.error("Erreur lors de la génération de la traduction:", error);
        throw new Error("Impossible d'obtenir la traduction.");
    }
};
