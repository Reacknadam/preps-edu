import React, { useState } from 'react';
import { User } from '../types';
import Button from './ui/Button';
import { LeoTheLeopard } from './Characters';

interface OnboardingProps {
  onComplete: (level: User['learningLevel']) => void;
}

type Level = User['learningLevel'];

const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [selectedLevel, setSelectedLevel] = useState<Level | null>(null);

  const levels: { level: Level; title: string; desc: string }[] = [
    { level: 'beginner', title: 'Je débute', desc: "Je suis nouveau en anglais ou je connais juste quelques mots." },
    { level: 'intermediate', title: 'Je connais les bases', desc: 'Je peux former des phrases simples et comprendre des expressions courantes.' },
    // Fix: Used double quotes for the title to handle the apostrophe in "l'aise" correctly.
    { level: 'advanced', title: "Je suis à l'aise en anglais", desc: 'Je peux tenir des conversations et je veux perfectionner mes compétences.' },
  ];

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-brand-gray-100 p-4">
      <div className="w-full max-w-2xl mx-auto text-center">
        <LeoTheLeopard state="default" className="w-32 mx-auto" />
        <h1 className="text-3xl font-bold text-brand-gray-800 mt-4 mb-2">Une petite question...</h1>
        <p className="text-lg text-brand-gray-600 mb-8">Cela nous aidera à personnaliser votre parcours d'apprentissage.</p>

        <div className="space-y-4">
          {levels.map(({ level, title, desc }) => (
            <button
              key={level}
              onClick={() => setSelectedLevel(level)}
              className={`w-full p-6 text-left border-2 rounded-2xl transition-all ${
                selectedLevel === level
                  ? 'border-brand-blue bg-brand-blue-light/10'
                  : 'border-brand-gray-300 bg-white hover:border-brand-blue-light'
              }`}
            >
              <h2 className="font-bold text-xl text-brand-gray-800">{title}</h2>
              <p className="text-brand-gray-600">{desc}</p>
            </button>
          ))}
        </div>

        <div className="mt-8">
          <Button
            onClick={() => onComplete(selectedLevel!)}
            disabled={!selectedLevel}
            className="max-w-xs mx-auto py-4 text-xl"
          >
            Continuer
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Onboarding;