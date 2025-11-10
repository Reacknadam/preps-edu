import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

export const getForumAnswer = async (question: string): Promise<string> => {
    const prompt = `
        Agis comme un tuteur d'anglais expert sur un forum d'aide.
        Un élève a posé la question suivante : "${question}"

        Fournis une réponse claire, précise et encourageante en français.
        Si la question est hors sujet, réponds poliment que tu ne peux aider que sur des sujets liés à l'anglais.
    `;

    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        return response.text();
    } catch (error) {
        console.error("Erreur lors de la génération de la réponse du forum:", error);
        throw new Error("Impossible de générer une réponse.");
    }
};
