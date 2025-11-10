import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, Check, X } from 'lucide-react';
import { ChatMessage, QuizQuestion } from '../types';
import { chatWithAI } from '../services/geminiService';
import { useAuth } from '../contexts/AuthContext';

interface ChatAIProps {
  onUpgradeRequired: () => void;
}

export const ChatAI: React.FC<ChatAIProps> = ({ onUpgradeRequired }) => {
  const { user, isPremium, userData } = useAuth();

  useEffect(() => {
    console.log('=== DÉBOGAGE AUTH ===');
    console.log('Utilisateur connecté:', user ? 'Oui' : 'Non');
    if (user) {
      console.log('ID utilisateur:', user.uid);
      console.log('Email:', user.email);
    }
    console.log('Statut Premium (du contexte):', isPremium);
    console.log('Données utilisateur complètes:', userData);
    if (userData) {
      console.log('isPremium (depuis userData):', userData.isPremium);
      console.log('premiumUntil (si existant):', userData.premiumUntil);
    }
    console.log('====================');
  }, [user, isPremium, userData]);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentQuiz, setCurrentQuiz] = useState<QuizQuestion[] | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<number[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !user || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      content: input,
      sender: 'user',
      timestamp: new Date(),
      userId: user.uid,
      isPremium,
      type: 'TEXT'
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput('');
    setIsLoading(true);

    try {
      if (!isPremium) {
        throw new Error('PREMIUM_REQUIRED');
      }

      const response = await chatWithAI(updatedMessages, user.uid, isPremium);

      if (response.type === 'QUIZ' && response.metadata?.quiz) {
        setCurrentQuiz(response.metadata.quiz);
        setCurrentQuestionIndex(0);
        setUserAnswers([]);

        const aiMessage: ChatMessage = {
          id: `quiz-${Date.now()}`,
          content: response.content,
          sender: 'ai',
          timestamp: new Date(),
          userId: 'system',
          isPremium,
          type: 'QUIZ',
          quizData: response.metadata.quiz
        };
        setMessages(prev => [...prev, aiMessage]);
      } else {
        const aiMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          content: response.content,
          sender: 'ai',
          timestamp: new Date(),
          userId: 'system',
          isPremium,
          type: 'TEXT'
        };
        setMessages(prev => [...prev, aiMessage]);
      }
    } catch (error) {
      if (error instanceof Error && error.message === 'PREMIUM_REQUIRED') {
        const errorMessage: ChatMessage = {
          id: `error-${Date.now()}`,
          content: "Cette fonctionnalité est réservée aux abonnés Premium. Passez à la version Premium pour profiter de l'assistant sans limites !",
          sender: 'ai',
          timestamp: new Date(),
          userId: 'system',
          isPremium: false,
          type: 'TEXT'
        };
        setMessages(prev => [...prev, errorMessage]);
        onUpgradeRequired();
      } else {
        console.error('Erreur IA:', error);
        const errorMessage: ChatMessage = {
          id: `error-${Date.now()}`,
          content: "Une erreur est survenue. Veuillez réessayer plus tard.",
          sender: 'ai',
          timestamp: new Date(),
          userId: 'system',
          isPremium: true,
          type: 'TEXT'
        };
        setMessages(prev => [...prev, errorMessage]);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuizAnswer = (questionIndex: number, answerIndex: number) => {
    if (!currentQuiz) return;

    const newUserAnswers = [...userAnswers];
    newUserAnswers[questionIndex] = answerIndex;
    setUserAnswers(newUserAnswers);

    if (questionIndex < currentQuiz.length - 1) {
      setCurrentQuestionIndex(questionIndex + 1);
    } else {
      const score = currentQuiz.reduce((acc, question, idx) => {
        return acc + (newUserAnswers[idx] === question.correctIndex ? 1 : 0);
      }, 0);

      const resultMessage: ChatMessage = {
        id: `quiz-result-${Date.now()}`,
        content: `Quiz terminé ! Votre score : ${score}/${currentQuiz.length}\n\n` +
                currentQuiz.map((q, i) =>
                  `Question ${i + 1}: ${newUserAnswers[i] === q.correctIndex ? '✅' : '❌'}\n` +
                  `Explication: ${q.explanation}`
                ).join('\n\n'),
        sender: 'ai',
        timestamp: new Date(),
        userId: 'system',
        isPremium,
        type: 'TEXT'
      };

      setMessages(prev => [...prev, resultMessage]);
      setCurrentQuiz(null);
    }
  };

  const renderQuizQuestion = (question: QuizQuestion | null | undefined, index: number) => {
    // 🔒 Protection : évite l'erreur si question ou options sont manquants
    if (!question || !Array.isArray(question.options) || question.options.length === 0) {
      return (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-700">Erreur : question de quiz invalide.</p>
        </div>
      );
    }

    return (
      <div key={index} className="mb-6">
        <h3 className="text-lg font-medium mb-3">{question.question}</h3>
        <div className="space-y-2">
          {question.options.map((option, i) => (
            <button
              key={i}
              onClick={() => handleQuizAnswer(index, i)}
              className={`w-full text-left p-3 rounded-lg border ${
                userAnswers[index] === i
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:bg-gray-50'
              }`}
              disabled={userAnswers[index] !== undefined}
            >
              <div className="flex items-center">
                <div className={`w-5 h-5 rounded-full border mr-3 flex items-center justify-center ${
                  userAnswers[index] === i
                    ? 'border-blue-500 bg-blue-100'
                    : 'border-gray-300'
                }`}>
                  {userAnswers[index] === i && (
                    <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                  )}
                </div>
                <span>{option}</span>
              </div>
            </button>
          ))}
        </div>
        {userAnswers[index] !== undefined && (
          <div className="mt-3 p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center">
              {userAnswers[index] === question.correctIndex ? (
                <>
                  <Check className="w-5 h-5 text-green-500 mr-2" />
                  <span className="text-green-700">Bonne réponse !</span>
                </>
              ) : (
                <>
                  <X className="w-5 h-5 text-red-500 mr-2" />
                  <span className="text-red-700">Ce n'est pas la bonne réponse.</span>
                </>
              )}
            </div>
            <p className="text-sm text-gray-600 mt-2">{question.explanation}</p>
            {index < (currentQuiz?.length ?? 0) - 1 && (
              <button
                onClick={() => setCurrentQuestionIndex(index + 1)}
                className="mt-3 w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Question suivante
              </button>
            )}
          </div>
        )}
      </div>
    );
  };

  const getSubscriptionStatus = () => {
    return isPremium
      ? { text: 'Compte Premium actif', icon: <Zap className="w-4 h-4 text-yellow-500" />, color: 'text-green-600' }
      : { text: 'Version gratuite', icon: <Lock className="w-4 h-4 text-gray-500" />, color: 'text-gray-600' };
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-8">
            <div className="bg-blue-100 p-4 rounded-full mb-4">
              <Bot className="w-8 h-8 text-blue-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Assistant de préparation</h2>
            <p className="text-gray-600 mb-6">
              Posez-moi des questions sur l'examen d'anglais, et je vous aiderai à vous préparer.
            </p>

            {!isPremium && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Lock className="w-4 h-4 text-blue-600 mr-2" />
                    <span className="text-sm text-blue-800">
                      Version gratuite - Passez à Premium pour débloquer l'accès
                    </span>
                  </div>
                  <button
                    onClick={onUpgradeRequired}
                    className="text-sm font-medium text-blue-600 hover:text-blue-700 flex items-center"
                  >
                    <Zap className="w-4 h-4 mr-1" />
                    Passer à Premium
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-2xl">
              <button
                onClick={() => setInput('Quels sont les sujets importants pour l\'examen d\'anglais ?')}
                className="p-4 bg-white border border-gray-200 rounded-lg text-left hover:bg-gray-50 transition-colors"
              >
                <span className="font-medium text-blue-600">Sujets importants</span>
                <p className="text-sm text-gray-500 mt-1">Quels sont les points clés à réviser ?</p>
              </button>
              <button
                onClick={() => setInput('Peux-tu me donner un exemple de dialogue en anglais ?')}
                className="p-4 bg-white border border-gray-200 rounded-lg text-left hover:bg-gray-50 transition-colors"
              >
                <span className="font-medium text-blue-600">Exemple de dialogue</span>
                <p className="text-sm text-gray-500 mt-1">Pratiquez votre compréhension orale</p>
              </button>
            </div>
          </div>
        ) : (
          <>
            <div
              className={`mb-4 p-3 rounded-lg flex items-center justify-between ${
                isPremium ? 'bg-green-50 border border-green-200' : 'bg-blue-50 border border-blue-200'
              }`}
            >
              <div className="flex items-center">
                {getSubscriptionStatus().icon}
                <span className={`text-sm ml-2 ${getSubscriptionStatus().color} font-medium`}>
                  {getSubscriptionStatus().text}
                </span>
              </div>
              {!isPremium && (
                <button
                  onClick={onUpgradeRequired}
                  className="text-sm font-medium text-blue-600 hover:text-blue-700 flex items-center"
                >
                  <Zap className="w-4 h-4 mr-1" />
                  Passer à Premium
                </button>
              )}
            </div>

            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {message.type === 'QUIZ' && message.quizData ? (
                  <div className="mb-6">
                    <div className="flex items-center mb-4">
                      <Bot className="w-5 h-5 text-gray-500 mr-2" />
                      <span className="text-sm font-medium text-gray-500">Assistant</span>
                    </div>
                    <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
                      <h3 className="text-lg font-medium mb-4">{message.content}</h3>
                      {renderQuizQuestion(currentQuiz?.[currentQuestionIndex], currentQuestionIndex)}
                    </div>
                  </div>
                ) : (
                  <div
                    className={`max-w-3/4 rounded-lg p-4 ${
                      message.sender === 'user'
                        ? 'bg-blue-600 text-white rounded-br-none'
                        : 'bg-gray-100 text-gray-800 rounded-bl-none'
                    }`}
                  >
                    <div className="flex items-center mb-1">
                      {message.sender === 'ai' && <Bot className="w-4 h-4 mr-2 text-gray-500" />}
                      <span className="text-xs font-medium">
                        {message.sender === 'user' ? 'Vous' : 'Assistant'}
                      </span>
                    </div>
                    <p className="whitespace-pre-wrap">{message.content}</p>
                    <div className="text-xs mt-1 opacity-70">
                      {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                )}
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-gray-100 text-gray-800 rounded-lg rounded-bl-none p-4 max-w-3/4">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-200">
        <div className="flex space-x-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              currentQuiz
                ? 'Répondez au quiz ci-dessus...'
                : isPremium
                ? 'Posez votre question...'
                : 'Connectez-vous pour utiliser le chat'
            }
            className={`flex-1 p-3 border rounded-lg focus:outline-none focus:ring-2 ${
              isPremium
                ? 'border-gray-300 focus:ring-blue-500 focus:border-transparent'
                : 'border-gray-200 bg-gray-50 cursor-not-allowed'
            }`}
            disabled={isLoading || !!currentQuiz || !isPremium}
          />
          <button
            type="submit"
            disabled={isLoading || !isPremium || !!currentQuiz}
            className={`p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 ${
              isLoading || !isPremium || currentQuiz
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500'
            }`}
            title={
              !isPremium
                ? 'Passez à la version Premium pour utiliser le chat'
                : currentQuiz
                ? "Répondez d'abord au quiz"
                : 'Envoyer un message'
            }
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
        <p className="text-xs text-gray-500 mt-2 text-center">
          L'assistant peut faire des erreurs. Vérifiez toujours les informations importantes.
        </p>
      </form>
    </div>
  );
};

// 🔧 Import manquant dans la version précédente
import { Zap, Lock } from 'lucide-react';