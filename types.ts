export interface User {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
  isPremium: boolean;
  lives: number;
  streak: number;
  xp: number;
  learningLevel?: 'beginner' | 'intermediate' | 'advanced';
  progress: string[]; // Array of completed lesson IDs
  lastLessonCompletedAt?: { seconds: number; nanoseconds: number } | null;
}

export type View = 'landing' | 'login' | 'path' | 'lesson' | 'leaderboard' | 'onboarding' | 'certification' | 'chat' | 'subscription';

export interface ChatMessage {
  id: string;
  content: string;
  sender: 'user' | 'ai';
  timestamp: Date;
  userId: string;
  isPremium: boolean;
  type?: MessageType;
  quizData?: QuizQuestion[];
}

export enum LessonStatus {
  LOCKED = 'LOCKED',
  AVAILABLE = 'AVAILABLE',
  COMPLETED = 'COMPLETED',
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  userAnswer?: number;
  isCorrect?: boolean;
}

export type MessageType = 'TEXT' | 'QUIZ' | 'EXERCISE' | 'FEEDBACK';

export interface AIResponse {
  type: MessageType;
  content: string;
  metadata?: {
    quiz?: QuizQuestion[];
    // Ajouter d'autres types de métadonnées au besoin
  };
}

export type SkillLevel = 'A1' | 'A2' | 'B1';

export interface LessonNode {
  id: string;
  title: string;
  icon: string; // Emoji or SVG identifier
  type: 'lesson' | 'castle' | 'chest' | 'certification';
  level: SkillLevel;
  isPremium?: boolean;
}

// --- Lesson Content from Gemini ---

export interface TeachingSlide {
  title: string;
  content: string;
  example: string;
}

export enum ExerciseType {
  CHOICE = 'CHOICE',
  FILL_IN = 'FILL_IN',
  CONSTRUCT = 'CONSTRUCT',
  MATCHING = 'MATCHING',
}

export interface Choice {
  id: string;
  text: string;
}

export interface MatchingPair {
  id: string;
  text: string;
  matchId: string;
}

export interface BaseExercise {
  id: string;
  type: ExerciseType;
  prompt: string;
}

export interface ChoiceExercise extends BaseExercise {
  type: ExerciseType.CHOICE;
  choices: Choice[];
  correctAnswer: string; // id of the correct choice
}

export interface ConstructExercise extends BaseExercise {
  type: ExerciseType.CONSTRUCT;
  words: string[];
  correctAnswer: string[];
}

export type Exercise = ChoiceExercise | ConstructExercise; // Add other types as needed

export interface InteractiveLesson {
  title: string;
  teachingSlides: TeachingSlide[];
  exercises: Exercise[];
}

export type MascotState = 'default' | 'happy' | 'sad';

// --- Payment & Data ---

export interface PaymentRequest {
  type: 'subscription' | 'certification';
  amount: number;
  currency: string;
  description: string;
}

export interface PaymentRecord {
  paymentId: string;
  userId: string;
  type: 'subscription' | 'certification';
  amount: number;
  currency: string;
  status: 'SUCCESSFUL' | 'FAILED';
  createdAt: any; // serverTimestamp
}

export interface CertificateRequest {
  requestId: string;
  userId: string;
  userName: string;
  status: 'pending' | 'issued';
  createdAt: any; // serverTimestamp
}