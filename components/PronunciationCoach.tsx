import React, { useState, useEffect } from 'react';
import Button from './ui/Button';
import { Mic, RefreshCw, Award } from 'lucide-react';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

const PronunciationCoach: React.FC = () => {
  const [phrase, setPhrase] = useState('');
  const [userTranscript, setUserTranscript] = useState('');
  const [feedback, setFeedback] = useState('');
  const [score, setScore] = useState<number | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
  recognition.lang = 'en-US';
  recognition.interimResults = false;

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    setUserTranscript(transcript);
    setIsRecording(false);
    analyzePronunciation(transcript);
  };

  recognition.onerror = (event) => {
    console.error("Erreur de reconnaissance vocale:", event.error);
    setIsRecording(false);
    setIsLoading(false);
  };

  const fetchNewPhrase = async () => {
    setIsLoading(true);
    setFeedback('');
    setScore(null);
    setUserTranscript('');
    try {
        const prompt = "Donne-moi une phrase en anglais, de difficulté intermédiaire, couramment utilisée dans une conversation. La phrase uniquement, sans guillemets.";
        const result = await model.generateContent(prompt);
        const response = await result.response;
        setPhrase(response.text());
    } catch (error) {
        console.error("Erreur lors de la génération de la phrase:", error);
        setPhrase("The quick brown fox jumps over the lazy dog.");
    }
    setIsLoading(false);
  };

  const analyzePronunciation = async (transcript: string) => {
    setIsLoading(true);
    try {
      const prompt = `
        Phrase originale : "${phrase}"
        Transcription de l'utilisateur : "${transcript}"

        Analyse la prononciation de l'utilisateur. Donne un score de 0 à 100 et un court feedback constructif.
        Le feedback doit être encourageant et pointer 1 ou 2 axes d'amélioration maximum.
        Le format de sortie DOIT être un JSON valide comme suit : {"score": [ton score], "feedback": "[ton feedback]"}.
        Ne produis RIEN d'autre que le JSON.
      `;
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const jsonResponse = JSON.parse(response.text().replace(/```json/g, '').replace(/```/g, '').trim());
      setScore(jsonResponse.score);
      setFeedback(jsonResponse.feedback);
    } catch (error) {
      console.error("Erreur lors de l'analyse de la prononciation:", error);
      setFeedback("Désolé, une erreur est survenue lors de l'analyse.");
    }
    setIsLoading(false);
  };

  const handleMicClick = () => {
    if (isRecording) {
      recognition.stop();
      setIsRecording(false);
    } else {
      setUserTranscript('');
      setFeedback('');
      setScore(null);
      recognition.start();
      setIsRecording(true);
    }
  };

  useEffect(() => {
    fetchNewPhrase();
  }, []);

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-xl shadow-lg border">
      <h2 className="text-2xl font-display font-bold text-brand-blue-dark mb-4 text-center">Coach de Prononciation</h2>
      <p className="text-center text-brand-gray-600 mb-6">Lisez la phrase à voix haute. Notre IA analysera votre prononciation.</p>

      <div className="bg-brand-gray-100 p-6 rounded-lg text-center mb-6">
        <p className="text-2xl font-semibold text-brand-blue-dark">
          {isLoading && !phrase ? "Chargement..." : phrase}
        </p>
      </div>

      <div className="flex items-center justify-center space-x-4 mb-6">
        <Button onClick={handleMicClick} disabled={isLoading} className={`rounded-full p-4 ${isRecording ? 'bg-red-500 animate-pulse' : 'bg-brand-blue'}`}>
          <Mic className="w-8 h-8 text-white" />
        </Button>
        <Button onClick={fetchNewPhrase} disabled={isLoading} variant="secondary" className="rounded-full p-4">
          <RefreshCw className="w-8 h-8" />
        </Button>
      </div>

      {userTranscript && (
        <div className="mb-6">
          <h3 className="font-bold">Votre transcription :</h3>
          <p className="text-brand-gray-700 italic">"{userTranscript}"</p>
        </div>
      )}

      {isLoading && userTranscript && (
         <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-brand-blue mx-auto"></div>
            <p className="mt-2 text-brand-gray-600">Analyse en cours...</p>
        </div>
      )}

      {score !== null && (
        <div className="bg-brand-blue-light/10 p-6 rounded-lg border border-brand-blue-light/30">
          <h3 className="text-xl font-bold text-brand-blue-dark mb-3 flex items-center"><Award className="w-6 h-6 mr-2 text-brand-gold"/>Résultats de l'analyse</h3>
          <div className="text-center mb-4">
            <span className="text-5xl font-bold text-brand-blue">{score}</span>
            <span className="text-2xl text-brand-gray-600">/100</span>
          </div>
          <p className="text-brand-gray-800">{feedback}</p>
        </div>
      )}
    </div>
  );
};

export default PronunciationCoach;
