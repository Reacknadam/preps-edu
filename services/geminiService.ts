import { InteractiveLesson, ExerciseType, User, SkillLevel, Exercise, ConstructExercise, ChatMessage, QuizQuestion, AIResponse } from '../types';
import { GoogleGenerativeAI } from "@google/generative-ai";
import { collection, query, where, getDocs, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/config';

// Initialisation de l'API Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
const model = genAI.getGenerativeModel({ 
  model: 'gemini-2.5-flash',
  generationConfig: {
    maxOutputTokens: 4000,
    temperature: 0.7,
    topP: 0.9,
  },
});

// Configuration des limites de messages
const MESSAGE_LIMITS = {
    FREE_DAILY_LIMIT: 10,
    PREMIUM_DAILY_LIMIT: 500
};

// Schéma pour la génération de leçons
const lessonSchema = {
  type: 'object',
  properties: {
    title: { 
      type: 'string',
      description: "Le titre de la leçon, en français."
    },
    teachingSlides: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { 
            type: 'string',
            description: "Le titre de la carte d'enseignement, en français."
          },
          content: { 
            type: 'string',
            description: "L'explication pédagogique concise, en français."
          },
          example: { 
            type: 'string',
            description: "Une phrase d'exemple en anglais, avec sa traduction française. Par exemple: 'I am a student. (Je suis un étudiant.)'"
          }
        },
        required: ['title', 'content', 'example']
      }
    },
    exercises: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { 
            type: 'string',
            description: "Un identifiant unique pour l'exercice, ex: 'ex1'."
          },
          type: { 
            type: 'string',
            enum: ['CHOICE', 'CONSTRUCT'],
            description: "Le type d'exercice, soit 'CHOICE', soit 'CONSTRUCT'."
          },
          prompt: { 
            type: 'string',
            description: "L'instruction pour l'exercice, en français. Ex: 'Complétez la phrase :'"
          },
          choices: {
            type: 'array',
            description: "Pour les exercices 'CHOICE' uniquement.",
            items: {
              type: 'object',
              properties: {
                id: { 
                  type: 'string',
                  description: "Un identifiant unique pour le choix, ex: 'c1'."
                },
                text: { 
                  type: 'string',
                  description: "Le texte du choix, en anglais."
                }
              },
              required: ['id', 'text']
            }
          },
          words: {
            type: 'array',
            description: "Pour les exercices 'CONSTRUCT' uniquement. Les mots à assembler, en anglais.",
            items: { type: 'string' }
          },
          correctAnswer: { 
            type: 'string',
            description: "Pour 'CHOICE', c'est l'ID du bon choix. Pour 'CONSTRUCT', c'est un tableau JSON stringifié des mots dans le bon ordre. Ex: '[\"Are\", \"you\", \"happy\", \"?\"]'"
          }
        },
        required: ['id', 'type', 'prompt', 'correctAnswer']
      }
    }
  },
  required: ['title', 'teachingSlides', 'exercises']
};

/**
 * Envoie un message à l'IA et retourne la réponse
 */
/**
 * Envoie un message à l'IA et retourne la réponse
 */

// Configuration du prompt système
const SYSTEM_PROMPT = `Tu es un assistant d'apprentissage de l'anglais pour les apprenants congolais. 
- Réponds toujours en français, sauf si on te demande spécifiquement de répondre en anglais.
- Pour les exercices et quiz, utilise le format JSON spécifique.
- Sois encourageant et pédagogique dans tes réponses.
- Corrige les erreurs de manière constructive.
- Pour les utilisateurs premium, propose des exercices plus avancés et personnalisés.`;

// Types de messages spéciaux
type MessageType = 'TEXT' | 'QUIZ' | 'EXERCISE' | 'FEEDBACK';

/**
 * Génère un quiz sur un thème spécifique
 */
export const generateQuiz = async (topic: string, level: SkillLevel = 'A1', questionCount: number = 5): Promise<QuizQuestion[]> => {
  try {
    const prompt = `Génère un quiz de ${questionCount} questions sur le thème "${topic}" pour un niveau ${level} en anglais.
    Format de sortie en JSON :
    [
      {
        "question": "Question en français",
        "options": ["option 1", "option 2", "option 3", "option 4"],
        "correctIndex": 0,
        "explanation": "Explication en français"
      }
    ]`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Nettoyer la réponse pour ne garder que le JSON
    const jsonMatch = text.match(/\[\s*\{.*\}\s*\]/s);
    if (!jsonMatch) throw new Error('Format de réponse invalide');
    
    return JSON.parse(jsonMatch[0]);
  } catch (error) {
    console.error('Erreur lors de la génération du quiz:', error);
    throw error;
  }
};

/**
 * Envoie un message à l'IA et retourne la réponse structurée
 */
export const chatWithAI = async (messages: ChatMessage[], userId: string, isPremium: boolean): Promise<AIResponse> => {
    try {
        // Enregistrer le message de l'utilisateur
        await recordUserMessage(userId, isPremium);

        // Préparer l'historique de conversation
        const history = [
          { role: 'user', parts: [{ text: SYSTEM_PROMPT }] },
          { role: 'model', parts: [{ text: 'Je suis prêt à t\'aider dans ton apprentissage de l\'anglais ! Comment puis-je t\'aider aujourd\'hui ?' }] },
          ...messages.map(msg => ({
              role: msg.sender === 'user' ? 'user' : 'model',
              parts: [{ text: msg.content }]
          }))
        ];

        // Détecter si l'utilisateur demande un quiz
        const lastMessage = messages[messages.length - 1].content.toLowerCase();
        if (lastMessage.includes('quiz') || lastMessage.includes('test') || lastMessage.includes('exercice')) {
          const topicMatch = lastMessage.match(/(?:quiz|test|exercice)[\s\w]+?(?:sur|de|d['\s]|au sujet de|concernant|à propos de)[\s\w]+?(?=\s|$)/i);
          const topic = topicMatch ? topicMatch[0].replace(/(quiz|test|exercice|sur|de|d['\s]|au sujet de|concernant|à propos de)/gi, '').trim() : 'vocabulaire';
          
          const quiz = await generateQuiz(topic, 'B1', 3);
          return {
            type: 'QUIZ',
            content: 'Voici un quiz pour toi !',
            metadata: { quiz }
          };
        }

        // Pour les utilisateurs premium, proposer des fonctionnalités avancées
        if (isPremium && (lastMessage.includes('aide') || lastMessage.includes('aide-moi') || lastMessage.includes('que peux-tu faire'))) {
          return {
            type: 'TEXT',
            content: 'En tant qu\'utilisateur premium, tu as accès à des fonctionnalités avancées :\n' +
                    '• Pose-moi des questions précises sur la grammaire ou le vocabulaire\n' +
                    '• Demande-moi de corriger ou améliorer tes phrases\n' +
                    '• Demande un quiz ou un exercice sur un thème précis\n' +
                    '• Entraîne-toi avec des mises en situation réelles\n\n' +
                    'Essaie de me demander :\n' +
                    '• "Fais-moi un quiz sur les verbes irréguliers"\n' +
                    '• "Corrige cette phrase : I has a dog"\n' +
                    '• "Donne-moi un exercice sur le présent continu"',
            metadata: {}
          };
        }

        // Réponse standard
        const chat = model.startChat({ history });
        const result = await chat.sendMessage(lastMessage);
        const response = await result.response;
        const text = response.text();
        
        return { 
          type: 'TEXT', 
          content: text,
          metadata: {}
        };
    } catch (error) {
        console.error('Erreur lors de la communication avec Gemini:', error);
        throw error;
    }
};

/**
 * Récupère le nombre de messages envoyés aujourd'hui par un utilisateur
 */
export async function getTodaysMessageCount(userId: string): Promise<number> {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const messagesRef = collection(db, 'userMessages');
        const q = query(
            messagesRef,
            where('userId', '==', userId),
            where('timestamp', '>=', today)
        );
        
        const querySnapshot = await getDocs(q);
        return querySnapshot.size;
    } catch (error) {
        console.error('Erreur lors de la récupération des messages:', error);
        return 0; // En cas d'erreur, on ne bloque pas l'utilisateur
    }
}

/**
 * Enregistre un message utilisateur dans l'historique
 */
export async function recordUserMessage(userId: string, isPremium: boolean): Promise<void> {
    try {
        const messagesRef = collection(db, 'userMessages');
        await addDoc(messagesRef, {
            userId,
            isPremium,
            timestamp: serverTimestamp()
        });
    } catch (error) {
        console.error('Erreur lors de l\'enregistrement du message:', error);
        // Ne pas bloquer le flux en cas d'échec d'enregistrement
    }
    //     });
}

export const generateInteractiveLesson = async (
  topic: string,
  level: SkillLevel,
  learningLevel?: User['learningLevel']
): Promise<InteractiveLesson> => {
  console.log(`Generating real lesson from Gemini for topic: "${topic}" at level ${level}`);

  const systemInstruction = `
    Vous êtes un tuteur expert en IA spécialisé dans l'enseignement de l'anglais aux francophones.
    Votre mission est de créer une leçon interactive complète basée sur un sujet et un niveau de compétence donnés.
    Le public cible est francophone, donc toutes les explications, titres et consignes doivent être en français clair et naturel. Le contenu en anglais doit être introduit comme des exemples ou dans le cadre des exercices.
    Vous DEVEZ répondre avec un objet JSON qui adhère strictement au schéma fourni. N'incluez aucun texte en dehors de l'objet JSON.

    Instructions de contenu :
    1.  **teachingSlides**: Générez 2-3 diapositives. Chaque diapositive doit introduire un concept simple. Le 'content' doit être une explication concise en français. L''example' doit être une phrase anglaise avec sa traduction française.
    2.  **exercises**: Générez 4-5 exercices qui testent directement les concepts des diapositives. Variez les types entre 'CHOICE' et 'CONSTRUCT'.
    3.  **prompt**: La consigne de l'exercice doit être en français.
    4.  **choices/words**: Les options de choix et les mots à construire doivent être en anglais.
    5.  **correctAnswer**: Pour les exercices 'CHOICE', c'est l'ID du bon choix. Pour les exercices 'CONSTRUCT', c'est un tableau JSON stringifié des mots dans le bon ordre, par exemple : '["I", "am", "a", "student"]'.
    6.  **IDs**: Assurez-vous que tous les champs 'id' sont des chaînes de caractères uniques.
  `;

  try {
    // Utilisation de generateContent au lieu de startChat pour une meilleure gestion des réponses uniques
    const result = await model.generateContent({
      contents: [{
        role: 'user',
        parts: [{
          text: `Génère une leçon au format JSON selon le schéma fourni. Sujet: ${topic}, Niveau: ${level}, Niveau de l'apprenant: ${learningLevel || 'non spécifié'}`
        }]
      }],
      generationConfig: {
        responseMimeType: "application/json",
      },
      systemInstruction,
    });
    
    // Récupération du texte de la réponse
    const response = await result.response;
    const textResponse = response.text();
    
    // Nettoyage de la réponse pour extraire uniquement le JSON
    const jsonMatch = textResponse.match(/```json\n([\s\S]*?)\n```/) || 
                    textResponse.match(/```([\s\S]*?)```/);
    
    const jsonString = jsonMatch ? jsonMatch[1] : textResponse;
    const lessonJson = JSON.parse(jsonString.trim());

    // Post-traitement pour convertir la chaîne correctAnswer des exercices CONSTRUCT en tableau
    const processedExercises = lessonJson.exercises.map((ex: any) => {
      if (ex.type === ExerciseType.CONSTRUCT && typeof ex.correctAnswer === 'string') {
        try {
          // L'IA renvoie une chaîne, nous la parsons en un vrai tableau
          return { ...ex, correctAnswer: JSON.parse(ex.correctAnswer) };
        } catch (e) {
          console.error("Failed to parse correctAnswer for CONSTRUCT exercise", ex);
          return ex; // Retourne l'exercice tel quel en cas d'erreur
        }
      }
      return ex;
    });

    return { ...lessonJson, exercises: processedExercises };

  } catch (error) {
    console.error("Error generating lesson from Gemini:", error);
    // Retourne une leçon de secours en cas d'échec de l'API
    return {
      title: "Erreur de chargement",
      teachingSlides: [{
        title: "Oups !",
        content: "Nous n'avons pas pu générer cette leçon. Veuillez vérifier votre connexion ou réessayer plus tard.",
        example: "An error occurred. (Une erreur est survenue.)"
      }],
      exercises: []
    };
  }
};