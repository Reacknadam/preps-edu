import { GoogleGenerativeAI } from '@google/genai';
import { LessonNode, User } from '../types';

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

// Définir une structure de sortie plus fiable
interface ILessonNode {
  id: string;
  title: string;
  type: 'lesson' | 'quiz' | 'certification';
  isPremium: boolean;
  xp: number;
}

interface IGeneratedPath {
  modules: {
    title: string;
    lessons: ILessonNode[];
  }[];
}

export const generateLearningPath = async (level: User['learningLevel']): Promise<LessonNode[]> => {
  const prompt = `
    Génère un parcours d'apprentissage de l'anglais pour un finaliste en RDC de niveau "${level}".
    Le parcours doit être structuré en 3 modules clairs et progressifs.
    Chaque module doit contenir entre 4 et 6 leçons.
    Chaque leçon doit avoir un ID unique (ex: "module1-lesson1"), un titre, un type ('lesson' ou 'quiz'),
    un statut isPremium (toujours true), et une valeur d'XP (entre 10 et 30).
    Termine le parcours par un module "Certification" contenant un seul élément de type "certification".

    Le format de sortie DOIT être un JSON valide correspondant à l'interface IGeneratedPath.
    Ne produis AUCUN texte avant ou après le JSON.

    Exemple de structure attendue :
    {
      "modules": [
        {
          "title": "Module 1: Les Fondamentaux",
          "lessons": [
            { "id": "m1-l1", "title": "Salutations et Présentations", "type": "lesson", "isPremium": true, "xp": 10 },
            { "id": "m1-q1", "title": "Quiz: Salutations", "type": "quiz", "isPremium": true, "xp": 20 }
          ]
        },
        // ... autres modules
        {
          "title": "Certification",
          "lessons": [
            { "id": "cert1", "title": "Examen de Certification Final", "type": "certification", "isPremium": true, "xp": 100 }
          ]
        }
      ]
    }
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Nettoyer la sortie pour s'assurer que c'est un JSON valide
    const jsonString = text.replace(/```json/g, '').replace(/```/g, '').trim();
    const parsedPath: IGeneratedPath = JSON.parse(jsonString);

    // Aplatir la structure pour correspondre à LessonNode[] en ajoutant le titre du module
    let lessonCounter = 0;
    const flatPath: LessonNode[] = parsedPath.modules.flatMap(module =>
      module.lessons.map((lesson, lessonIndex) => {
        const newNode: LessonNode = {
          ...lesson,
          moduleTitle: module.title, // Ajout du titre du module
          position: { x: (lessonIndex % 2) * 200, y: lessonCounter * 150 }, // Positionnement en zigzag
          dependencies: lessonCounter > 0 ? [parsedPath.modules.flatMap(m => m.lessons)[lessonCounter - 1].id] : [],
        };
        lessonCounter++;
        return newNode;
      })
    );

    return flatPath;

  } catch (error) {
    console.error("Erreur lors de la génération du parcours d'apprentissage:", error);
    // Retourner un parcours par défaut en cas d'erreur
    return [
      { id: 'error-l1', title: 'Leçon de secours 1', type: 'lesson', isPremium: true, xp: 10, position: {x: 0, y: 100}, dependencies: [] },
      { id: 'error-l2', title: 'Leçon de secours 2', type: 'lesson', isPremium: true, xp: 10, position: {x: 0, y: 250}, dependencies: ['error-l1'] },
    ];
  }
};
