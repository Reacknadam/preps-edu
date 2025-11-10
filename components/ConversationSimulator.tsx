import React, { useState, useEffect, useRef } from 'react';
import Button from './ui/Button';
import { Mic, Send, RefreshCw, FileText } from 'lucide-react';
import { getSimulationResponse, getSimulationFeedback } from '../services/conversationSimulator';

type Message = {
  sender: 'user' | 'ai';
  text: string;
};

const scenarios = [
  { id: 'job_interview', title: 'Entretien d\'embauche', description: 'Simulez un entretien pour un stage.' },
  { id: 'daily_life', title: 'Vie quotidienne', description: 'Parlez de votre routine et de vos loisirs.' },
  { id: 'project_presentation', title: 'Présentation de projet', description: 'Présentez un projet que vous avez réalisé.' },
];

const ConversationSimulator: React.FC = () => {
  const [selectedScenario, setSelectedScenario] = useState<typeof scenarios[0] | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [simulationEnded, setSimulationEnded] = useState(false);
  const [feedback, setFeedback] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
  recognition.lang = 'en-US';
  recognition.interimResults = false;

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    setIsRecording(false);
    handleSendMessage(transcript);
  };

  recognition.onerror = (event) => {
    console.error("Erreur de reconnaissance vocale:", event.error);
    setIsRecording(false);
  };

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  useEffect(scrollToBottom, [messages, feedback]);

  const startSimulation = async () => {
    if (!selectedScenario) return;
    setIsLoading(true);
    setSimulationEnded(false);
    setFeedback('');

    const history = [{ role: 'user', parts: [{ text: "Start" }] }];
    const aiResponse = await getSimulationResponse(history, selectedScenario.title);

    setMessages([{ sender: 'ai', text: aiResponse }]);
    setIsLoading(false);
  };

  const handleSendMessage = async (userText: string) => {
    if (!userText.trim() || isLoading) return;

    const newMessages: Message[] = [...messages, { sender: 'user', text: userText }];
    setMessages(newMessages);
    setIsLoading(true);

    const history = newMessages.map(msg => ({
      role: msg.sender === 'user' ? 'user' : 'model',
      parts: [{ text: msg.text }],
    }));

    const aiResponse = await getSimulationResponse(history, selectedScenario!.title);

    if (aiResponse.includes("END_OF_SIMULATION")) {
      const cleanedResponse = aiResponse.replace("END_OF_SIMULATION", "").trim();
      setMessages([...newMessages, { sender: 'ai', text: cleanedResponse }]);
      setSimulationEnded(true);
    } else {
      setMessages([...newMessages, { sender: 'ai', text: aiResponse }]);
    }
    setIsLoading(false);
  };

  const handleMicClick = () => {
    if (isRecording) {
      recognition.stop();
    } else {
      recognition.start();
    }
    setIsRecording(!isRecording);
  };

  const generateFeedback = async () => {
      setIsLoading(true);
      const conversationText = messages.map(m => `${m.sender === 'user' ? 'Vous' : 'Examinateur'}: ${m.text}`).join('\\n');
      const feedbackText = await getSimulationFeedback(conversationText);
      setFeedback(feedbackText);
      setIsLoading(false);
  }

  const resetSimulation = () => {
    setSelectedScenario(null);
    setMessages([]);
    setSimulationEnded(false);
    setFeedback('');
  }

  if (!selectedScenario) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <h2 className="text-2xl font-display font-bold text-brand-blue-dark mb-4 text-center">Simulateur d'Épreuve Orale</h2>
        <p className="text-center text-brand-gray-600 mb-8">Choisissez un scénario pour commencer votre entraînement.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {scenarios.map(s => (
            <button key={s.id} onClick={() => setSelectedScenario(s)} className="p-6 bg-white rounded-lg border-2 hover:border-brand-blue transition text-left">
              <h3 className="font-bold text-xl text-brand-blue-dark">{s.title}</h3>
              <p className="text-brand-gray-600">{s.description}</p>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto bg-white rounded-2xl shadow-2xl flex flex-col h-[80vh] border">
      <div className="p-4 border-b text-center bg-brand-blue-dark rounded-t-2xl text-white">
        <h1 className="font-display text-xl font-bold">Simulation : {selectedScenario.title}</h1>
      </div>

      <div className="flex-1 p-4 overflow-y-auto bg-brand-gray-100">
        {messages.map((msg, index) => (
            <div key={index} className={`flex mb-4 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`rounded-xl px-4 py-2 max-w-xs ${msg.sender === 'user' ? 'bg-brand-blue text-white' : 'bg-white border'}`}>
                {msg.text}
              </div>
            </div>
        ))}
        {isLoading && <div className="text-center text-gray-500">...</div>}
        <div ref={messagesEndRef} />
      </div>

      {simulationEnded ? (
        <div className="p-4 border-t bg-white">
            {feedback ? (
                 <div className="bg-brand-blue-light/10 p-4 rounded-lg">
                    <h3 className="font-bold text-lg mb-2 flex items-center"><FileText className="mr-2"/>Votre Feedback</h3>
                    <p className="whitespace-pre-wrap">{feedback}</p>
                    <Button onClick={resetSimulation} className="w-full mt-4">Nouvelle Simulation</Button>
                </div>
            ) : (
                <div className="text-center">
                    <p className="mb-4">Simulation terminée !</p>
                    <Button onClick={generateFeedback} disabled={isLoading} className="w-full">
                        {isLoading ? "Analyse..." : "Obtenir mon Feedback"}
                    </Button>
                </div>
            )}
        </div>
      ) : (
        <div className="p-4 border-t bg-white">
          <div className="flex items-center justify-center">
            <Button onClick={handleMicClick} disabled={isLoading} className={`rounded-full p-4 ${isRecording ? 'bg-red-500 animate-pulse' : 'bg-brand-blue'}`}>
              <Mic className="w-8 h-8 text-white" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ConversationSimulator;
