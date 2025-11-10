import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

export interface Flashcard {
    word: string;
    translation: string;
    example: string;
}

export const getVocabularySet = async (topic: string): Promise<Flashcard[]> => {
    const prompt = `
        Génère une liste de 10 mots de vocabulaire en anglais sur le thème "${topic}".
        Pour chaque mot, fournis le mot en anglais, sa traduction en français, et une phrase d'exemple simple en anglais.
        Le format de sortie DOIT être un JSON valide, un tableau d'objets respectant l'interface "Flashcard".

        Exemple de sortie :
        [
            {"word": "Apple", "translation": "Pomme", "example": "I eat an apple every day."},
            {"word": "Book", "translation": "Livre", "example": "She is reading a book."}
        ]

        Ne produis RIEN d'autre que le JSON.
    `;

    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const jsonString = response.text().replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(jsonString) as Flashcard[];
    } catch (error) {
        console.error("Erreur lors de la génération du set de vocabulaire:", error);
        throw new Error("Impossible de générer le set de vocabulaire.");
    }
};
