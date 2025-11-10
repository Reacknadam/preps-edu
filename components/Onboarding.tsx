import React, { useState, useEffect, useRef } from 'react';
import { User } from '../types';
import Button from './ui/Button';
import { ShieldCheck, MessageSquare, Send } from 'lucide-react';
import { getAIEvaluationResponse } from '../services/aiEvaluation';

interface OnboardingProps {
  onComplete: (level: User['learningLevel']) => void;
}

type Message = {
  sender: 'user' | 'ai';
  text: string;
};

type Level = User['learningLevel'];

const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [userInput, setUserInput] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [finalLevel, setFinalLevel] = useState<Level | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  // Démarrer l'évaluation avec le message de l'IA
  useEffect(() => {
    const startEvaluation = async () => {
      const aiResponse = await getAIEvaluationResponse([{ role: 'user', parts: [{ text: "Bonjour" }] }]);
      setMessages([{ sender: 'ai', text: aiResponse }]);
      setIsLoading(false);
    };
    startEvaluation();
  }, []);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim() || isLoading) return;

    const newMessages: Message[] = [...messages, { sender: 'user', text: userInput }];
    setMessages(newMessages);
    setUserInput('');
    setIsLoading(true);

    const history = newMessages.map(msg => ({
      role: msg.sender === 'user' ? 'user' : 'model',
      parts: [{ text: msg.text }],
    }));

    const aiResponse = await getAIEvaluationResponse(history);

    // Vérifier si l'évaluation est terminée
    if (aiResponse.includes("EVALUATION_COMPLETE:")) {
      const [responseText, level] = aiResponse.split("EVALUATION_COMPLETE:");
      const finalLevel = level.trim() as Level;
      setMessages([...newMessages, { sender: 'ai', text: responseText }]);
      setFinalLevel(finalLevel);
    } else {
      setMessages([...newMessages, { sender: 'ai', text: aiResponse }]);
    }

    setIsLoading(false);
  };

  const levelDescriptions = {
    beginner: {
      title: "Niveau Débutant",
      desc: "Vous avez des bases à renforcer. Nous allons nous concentrer sur le vocabulaire essentiel et les structures de phrases fondamentales pour vous donner confiance.",
      plan: ["Leçons sur l'alphabet et la prononciation", "Construction de phrases simples (sujet-verbe-objet)", "Vocabulaire de la vie quotidienne"]
    },
    intermediate: {
      title: "Niveau Intermédiaire",
      desc: "Vous pouvez déjà communiquer. Votre plan d'apprentissage sera axé sur l'enrichissement de votre vocabulaire, la maîtrise des temps et l'amélioration de votre fluidité.",
      plan: ["Utilisation des temps progressifs et parfaits", "Introduction aux clauses subordonnées", "Exercices de compréhension orale"]
    },
    advanced: {
      title: "Niveau Avancé",
      desc: "Vous avez une bonne maîtrise. Nous allons perfectionner votre aisance, travailler les expressions idiomatiques et les structures complexes pour que vous parliez comme un natif.",
      plan: ["Maîtrise des phrases conditionnelles et du subjonctif", "Analyse de textes et argumentation", "Entraînement à la conversation sur des sujets complexes"]
    }
  }

  if (finalLevel) {
    const details = levelDescriptions[finalLevel];
    return (
       <div className="flex flex-col items-center justify-center min-h-screen bg-brand-blue p-4 text-white">
        <div className="w-full max-w-2xl mx-auto text-center bg-brand-blue-dark/50 p-8 rounded-xl border border-brand-gold/50">
          <ShieldCheck className="w-16 h-16 mx-auto text-brand-gold mb-4" />
          <h1 className="text-3xl font-display font-bold mb-2">Évaluation Terminée</h1>
          <h2 className="text-2xl font-bold text-brand-gold mb-4">{details.title}</h2>
          <p className="text-brand-blue-light mb-6">{details.desc}</p>
          <div className="text-left bg-black/20 p-4 rounded-lg mb-8">
            <h3 className="font-bold mb-3">Votre Plan d'Apprentissage Recommandé :</h3>
            <ul className="space-y-2">
              {details.plan.map((item, i) => <li key={i} className="flex items-start"><CheckCircle className="w-5 h-5 text-brand-gold mr-2 mt-1"/><span>{item}</span></li>)}
            </ul>
          </div>
          <Button onClick={() => onComplete(finalLevel)} className="w-full max-w-xs mx-auto py-3 text-lg">
            Démarrer mon parcours
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-brand-blue font-sans p-4">
      <div className="w-full max-w-lg mx-auto bg-white rounded-2xl shadow-2xl flex flex-col h-[80vh]">
        <div className="p-4 border-b text-center bg-brand-blue-dark rounded-t-2xl text-white">
          <h1 className="font-display text-2xl font-bold">Évaluation de Niveau par IA</h1>
          <p className="text-sm text-brand-blue-light">Répondez à quelques questions pour calibrer votre parcours.</p>
        </div>

        <div className="flex-1 p-4 overflow-y-auto bg-brand-gray-100">
          {messages.map((msg, index) => (
            <div key={index} className={`flex mb-4 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`rounded-xl px-4 py-2 max-w-xs lg:max-w-md ${msg.sender === 'user' ? 'bg-brand-blue text-white' : 'bg-white border'}`}>
                {msg.text}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start mb-4">
              <div className="rounded-xl px-4 py-2 bg-white border animate-pulse">
                ...
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={handleSendMessage} className="p-4 border-t bg-white rounded-b-2xl">
          <div className="flex items-center">
            <input
              type="text"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder="Écrivez votre réponse..."
              className="w-full px-4 py-2 border rounded-full focus:outline-none focus:ring-2 focus:ring-brand-blue"
              disabled={isLoading}
            />
            <Button type="submit" disabled={isLoading} className="ml-3 rounded-full p-3">
              <Send className="w-5 h-5" />
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Onboarding;