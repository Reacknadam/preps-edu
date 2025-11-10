import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

export interface ExamQuestion {
    id: number;
    type: 'multiple-choice' | 'short-answer';
    question: string;
    options?: string[];
}

export interface Exam {
    title: string;
    questions: ExamQuestion[];
}

export const generateExam = async (): Promise<Exam> => {
    const prompt = `
        Génère un examen blanc d'anglais de 5 questions pour un finaliste.
        L'examen doit couvrir la grammaire, le vocabulaire et la compréhension.
        Inclus 3 questions à choix multiples ('multiple-choice') et 2 questions à réponse courte ('short-answer').
        Le format de sortie DOIT être un JSON valide qui respecte l'interface "Exam".

        Ne produis RIEN d'autre que le JSON.
    `;
    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const jsonString = response.text().replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(jsonString) as Exam;
    } catch (error) {
        console.error("Erreur lors de la génération de l'examen:", error);
        throw new Error("Impossible de générer l'examen.");
    }
};

export const gradeExam = async (questions: ExamQuestion[], userAnswers: { [key: number]: string }): Promise<{ score: number; feedback: string }> => {
    const prompt = `
        Évalue les réponses suivantes à un examen d'anglais.
        Questions : ${JSON.stringify(questions)}
        Réponses de l'utilisateur : ${JSON.stringify(userAnswers)}

        Fournis un score en pourcentage et un feedback général en français.
        Le format de sortie DOIT être un JSON valide : {"score": [ton score], "feedback": "[ton feedback]"}.
        Ne produis RIEN d'autre que le JSON.
    `;
    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const jsonString = response.text().replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(jsonString);
    } catch (error) {
        console.error("Erreur lors de la correction de l'examen:", error);
        throw new Error("Impossible de corriger l'examen.");
    }
};
