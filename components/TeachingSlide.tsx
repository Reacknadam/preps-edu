import React from 'react';
import { TeachingSlide as TeachingSlideType } from '../types';
import { LightbulbIcon, SpeakerIcon } from './ui/Icons';
import { speak } from '../utils/tts';

interface TeachingSlideProps {
  slide: TeachingSlideType;
}

const TeachingSlide: React.FC<TeachingSlideProps> = ({ slide }) => {

  const handleSpeak = () => {
    // Annule toute parole en cours avant de commencer une nouvelle séquence
    window.speechSynthesis.cancel();

    // Parle les parties en français avec une voix française
    speak(`${slide.title}. ${slide.content}. Exemple :`, 'fr-FR');
    
    // Parle l'exemple en anglais avec une voix anglaise
    speak(slide.example, 'en-US');
  }

  return (
    <div className="bg-brand-blue-light text-white p-8 rounded-2xl w-full max-w-2xl shadow-lg border-b-8 border-brand-blue-dark/50">
      <div className="flex items-center mb-4">
        <LightbulbIcon className="w-8 h-8 mr-3 text-brand-yellow" />
        <h2 className="text-3xl font-extrabold flex-grow">{slide.title}</h2>
        <button onClick={handleSpeak} className="text-white/70 hover:text-white">
            <SpeakerIcon className="w-8 h-8"/>
        </button>
      </div>
      <p className="text-lg mb-4">{slide.content}</p>
      {slide.example && (
        <div className="bg-brand-blue/50 p-4 rounded-lg mt-4 border-l-4 border-brand-yellow">
          <p className="font-mono text-md"><em>Exemple :</em> {slide.example}</p>
        </div>
      )}
    </div>
  );
};

export default TeachingSlide;