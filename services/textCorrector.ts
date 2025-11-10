import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

interface Correction {
    original: string;
    corrected: string;
    explanation: string;
}

export interface CorrectionFeedback {
    correctedText: string;
    corrections: Correction[];
    generalFeedback: string;
}

export const getCorrectionFeedback = async (text: string): Promise<CorrectionFeedback> => {
    const prompt = `
        Corrige le texte anglais suivant qui a été rédigé par un élève préparant un examen.
        Le texte : "${text}"

        Fournis une réponse au format JSON valide qui respecte l'interface "CorrectionFeedback".
        - correctedText: Le texte intégralement corrigé.
        - corrections: Une liste d'objets contenant la phrase originale, la phrase corrigée et une brève explication en français. Ne liste que les 3 erreurs les plus importantes.
        - generalFeedback: Un commentaire général et encourageant sur le texte, en français.

        Ne produis RIEN d'autre que le JSON.
    `;

    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const jsonString = response.text().replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(jsonString) as CorrectionFeedback;
    } catch (error) {
        console.error("Erreur lors de la génération de la correction:", error);
        throw new Error("Impossible d'obtenir la correction du texte.");
    }
};
