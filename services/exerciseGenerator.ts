import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

export interface Exercise {
    type: 'multiple-choice' | 'fill-in-the-blank';
    question: string;
    options?: string[];
    correctAnswer: string;
    explanation: string;
}

export const generateExercise = async (topic: string, difficulty: 'facile' | 'moyen' | 'difficile'): Promise<Exercise> => {
    const prompt = `
        Génère un exercice d'anglais sur le thème "${topic}" de difficulté "${difficulty}".
        Le format de sortie DOIT être un JSON valide qui respecte l'interface "Exercise".
        - type: 'multiple-choice' ou 'fill-in-the-blank'.
        - question: La question de l'exercice.
        - options: (Seulement pour multiple-choice) Un tableau de 4 chaînes de caractères.
        - correctAnswer: La réponse correcte.
        - explanation: Une brève explication en français.

        Ne produis RIEN d'autre que le JSON.
    `;

    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const jsonString = response.text().replace(/```json/g, '').replace(/```g, '').trim();
        return JSON.parse(jsonString) as Exercise;
    } catch (error) {
        console.error("Erreur lors de la génération de l'exercice:", error);
        throw new Error("Impossible de générer l'exercice.");
    }
};

export const getExplanation = async (question: string, wrongAnswer: string, correctAnswer: string): Promise<string> => {
    const prompt = `
        Un élève a répondu "${wrongAnswer}" à la question "${question}". La bonne réponse était "${correctAnswer}".
        Explique-lui son erreur en français, de manière simple, pédagogique et encourageante.
        Concentre-toi sur la règle de grammaire ou la nuance de vocabulaire qu'il doit comprendre.
        Sois concis.
    `;
    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        return response.text();
    } catch (error) {
        console.error("Erreur lors de la génération de l'explication:", error);
        return "Une erreur est survenue lors de la génération de l'explication.";
    }
};
