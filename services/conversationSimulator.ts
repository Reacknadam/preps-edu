import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

interface ConversationTurn {
  role: 'user' | 'model';
  parts: { text: string }[];
}

export const getSimulationResponse = async (history: ConversationTurn[], scenario: string): Promise<string> => {
  const chat = model.startChat({
    history,
    generationConfig: {
      maxOutputTokens: 250,
      temperature: 0.9,
    },
  });

  // Le premier message est prédéfini pour lancer la simulation
  const initialPrompt = `
    Vous êtes un examinateur d'anglais pour une simulation d'épreuve orale.
    Le scénario est : "${scenario}".
    Votre rôle est de poser des questions à l'utilisateur et de réagir à ses réponses de manière naturelle.
    Restez dans votre rôle d'examinateur. Ne parlez qu'en anglais.
    Terminez votre message par "END_OF_SIMULATION" lorsque vous estimez que la conversation est terminée (après 4-5 échanges).

    Commencez la simulation MAINTENANT avec votre première question.
  `;

  const prompt = history.length === 1 ? initialPrompt : history[history.length - 1].parts[0].text;

  try {
    const result = await chat.sendMessage(prompt);
    const response = result.response;
    const text = response.text();
    return text;
  } catch (error) {
    console.error("Erreur lors de l'appel à l'API Gemini:", error);
    return "I'm sorry, a technical error prevents me from continuing. Please try again later.";
  }
};

export const getSimulationFeedback = async (fullConversation: string): Promise<string> => {
    const prompt = `
        Voici la transcription d'une simulation d'épreuve orale d'anglais :
        ---
        ${fullConversation}
        ---
        Fournis un feedback constructif et encourageant en français.
        Le feedback doit se concentrer sur 3 points :
        1. Clarté de l'expression.
        2. Richesse du vocabulaire.
        3. Correction grammaticale.
        Sois concis et donne des exemples tirés de la conversation.
    `;
    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        return response.text();
    } catch (error) {
        console.error("Erreur lors de la génération du feedback:", error);
        return "Impossible de générer le feedback en raison d'une erreur.";
    }
}
