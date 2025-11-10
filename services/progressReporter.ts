import { GoogleGenerativeAI } from '@google/generative-ai';
import { User } from '../types';

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

export interface ProgressReport {
    summary: string;
    strengths: string[];
    areasForImprovement: string[];
    recommendations: string;
}

export const generateProgressReport = async (user: User): Promise<ProgressReport> => {
    const prompt = `
        Analyse les données de progression de cet utilisateur pour un rapport hebdomadaire.
        Utilisateur : ${JSON.stringify(user.progress)}

        Génère un rapport de progression en français qui inclut :
        - summary: Un résumé encourageant de l'activité de la semaine.
        - strengths: Une liste de 2 points forts observés.
        - areasForImprovement: Une liste de 2 domaines à améliorer.
        - recommendations: Une recommandation d'action pour la semaine à venir.

        Le format de sortie DOIT être un JSON valide respectant l'interface "ProgressReport".
        Ne produis RIEN d'autre que le JSON.
    `;

    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const jsonString = response.text().replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(jsonString) as ProgressReport;
    } catch (error) {
        console.error("Erreur lors de la génération du rapport de progression:", error);
        throw new Error("Impossible de générer le rapport de progression.");
    }
};
