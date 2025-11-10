import { GoogleGenerativeAI } from '@google/generative-ai';

// Remplacez par votre clé API si vous n'utilisez pas de variables d'environnement
const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);

const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

interface ConversationTurn {
  role: 'user' | 'model';
  parts: { text: string }[];
}

export const getAIEvaluationResponse = async (history: ConversationTurn[]): Promise<string> => {
  const chat = model.startChat({
    history,
    generationConfig: {
      maxOutputTokens: 200,
      temperature: 0.8,
    },
  });

  // Le premier message est prédéfini pour lancer l'évaluation
  const prompt = history.length === 1
    ? `
        Vous êtes un évaluateur pour une plateforme d'apprentissage de l'anglais destinée aux finalistes en RDC.
        Votre but est d'évaluer le niveau de l'utilisateur (débutant, intermédiaire, avancé) en 3 ou 4 questions maximum.
        Commencez par une question simple et augmentez la difficulté progressivement.
        Variez les questions : demandez une traduction, une petite description, ou de corriger une erreur.
        Soyez encourageant. Après la dernière question, terminez votre message par "EVALUATION_COMPLETE: [niveau]",
        où [niveau] est 'beginner', 'intermediate', ou 'advanced'.

        Commencez MAINTENANT avec votre première question. Par exemple : "Bonjour ! Bienvenue au test de niveau. Pour commencer, comment diriez-vous 'Je suis un étudiant' en anglais ?"
      `
    : history[history.length - 1].parts[0].text; // Sinon, utilisez la dernière réponse de l'utilisateur

  try {
    const result = await chat.sendMessage(prompt);
    const response = result.response;
    const text = response.text();
    return text;
  } catch (error) {
    console.error("Erreur lors de l'appel à l'API Gemini:", error);
    return "Je suis désolé, une erreur technique m'empêche de continuer. Veuillez réessayer plus tard.";
  }
};
