import React, { useState, useEffect, useCallback } from 'react';
import { LessonNode, InteractiveLesson, MascotState, Exercise, ExerciseType, Choice } from '../types';
import { generateInteractiveLesson } from '../services/geminiService';
import { LeoTheLeopard } from './Characters';
import TeachingSlide from './TeachingSlide';
import Button from './ui/Button';
import { XIcon, CheckIcon, HeartIcon, SpeakerIcon } from './ui/Icons';
import ProgressBar from './ui/ProgressBar';
import { speak } from '../utils/tts';

interface LessonSessionProps {
  lesson: LessonNode;
  userLives: number;
  onLessonComplete: (lessonId: string, xpGained: number, livesLeft: number) => void;
  onQuit: (livesLeft: number) => void;
}

const LessonSession: React.FC<LessonSessionProps> = ({ lesson, userLives, onLessonComplete, onQuit }) => {
  const [interactiveLesson, setInteractiveLesson] = useState<InteractiveLesson | null>(null);
  const [loading, setLoading] = useState(true);
  const [phase, setPhase] = useState<'teaching' | 'practicing' | 'summary'>('teaching');
  const [currentIndex, setCurrentIndex] = useState(0);
  
  const [lives, setLives] = useState(userLives);
  const [xp, setXp] = useState(0);
  const [mascotState, setMascotState] = useState<MascotState>('default');
  const [answerState, setAnswerState] = useState<'unanswered' | 'correct' | 'incorrect'>('unanswered');
  
  const [constructedAnswer, setConstructedAnswer] = useState<string[]>([]);
  
  useEffect(() => {
    const fetchLesson = async () => {
      setLoading(true);
      const lessonContent = await generateInteractiveLesson(lesson.title, lesson.level);
      setInteractiveLesson(lessonContent);
      setLoading(false);
    };
    fetchLesson();
  }, [lesson.title, lesson.level]);

  const resetMascot = useCallback(() => {
    setTimeout(() => {
      setMascotState('default');
    }, 1500);
  }, []);

  const handleNext = () => {
    setAnswerState('unanswered');
    setMascotState('default');
    
    if (phase === 'teaching') {
      if (currentIndex < (interactiveLesson?.teachingSlides.length ?? 0) - 1) {
        setCurrentIndex(currentIndex + 1);
      } else {
        setPhase('practicing');
        setCurrentIndex(0);
      }
    } else if (phase === 'practicing') {
       if (currentIndex < (interactiveLesson?.exercises.length ?? 0) - 1) {
          setCurrentIndex(currentIndex + 1);
          setConstructedAnswer([]); 
       } else {
          setPhase('summary');
       }
    }
  };

  const checkAnswer = (answer: string | string[]) => {
      if (!interactiveLesson) return;
      const currentExercise = interactiveLesson.exercises[currentIndex];
      let isCorrect = false;

      if(currentExercise.type === ExerciseType.CHOICE && typeof answer === 'string') {
          isCorrect = currentExercise.correctAnswer === answer;
      }
      if(currentExercise.type === ExerciseType.CONSTRUCT && Array.isArray(answer)) {
          isCorrect = JSON.stringify(currentExercise.correctAnswer) === JSON.stringify(answer);
      }

      if (isCorrect) {
          setAnswerState('correct');
          setMascotState('happy');
          setXp(xp + 10);
      } else {
          setAnswerState('incorrect');
          setMascotState('sad');
          setLives(lives - 1);
      }
      // Do not reset mascot here, but wait for the user to click "continue"
  };
  
  const handleWordBankClick = (word: string) => {
    setConstructedAnswer([...constructedAnswer, word]);
  };

  const handleConstructedWordClick = (index: number) => {
    const newAnswer = [...constructedAnswer];
    newAnswer.splice(index, 1);
    setConstructedAnswer(newAnswer);
  };

  const handlePromptSpeak = (prompt: string) => {
    window.speechSynthesis.cancel();
    const parts = prompt.split(':');
    if (parts.length > 1) {
        speak(parts[0] + ':', 'fr-FR'); // Parle l'instruction en français
        speak(parts.slice(1).join(':'), 'en-US');   // Parle la phrase en anglais
    } else {
        speak(prompt, 'fr-FR'); // Suppose que tout est en français si pas de ":"
    }
  }
  
  if (loading || !interactiveLesson) {
    return <div className="flex flex-col items-center justify-center min-h-screen text-center p-4">
        <div className="w-16 h-16 border-4 border-brand-blue border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xl font-bold text-brand-gray-600 mt-4">L'IA prépare votre leçon...</p>
    </div>;
  }
  
  const totalSteps = interactiveLesson.teachingSlides.length + interactiveLesson.exercises.length;
  const currentStep = phase === 'teaching' ? currentIndex + 1 : interactiveLesson.teachingSlides.length + currentIndex + 1;
  const progress = (currentStep / totalSteps) * 100;
  
  if (phase === 'summary') {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-brand-blue-light p-4 text-center">
        <LeoTheLeopard state="happy" className="w-48 mx-auto" />
        <h1 className="text-4xl font-extrabold text-white mt-4">Leçon terminée !</h1>
        <div className="bg-white/90 rounded-xl shadow-lg p-8 mt-8 space-y-4">
          <p className="text-2xl font-bold text-brand-yellow-dark">XP Gagnés : +{xp}</p>
          <p className="text-xl text-brand-gray-700">Excellent travail ! Continue comme ça.</p>
        </div>
        <Button onClick={() => onLessonComplete(lesson.id, xp, lives)} className="mt-8 text-xl py-4 px-10">Continuer</Button>
      </div>
    );
  }

  const currentExercise = interactiveLesson.exercises[currentIndex];
  const wordBank = currentExercise.type === ExerciseType.CONSTRUCT ? currentExercise.words.filter((word, index) => {
      const constructedCount = constructedAnswer.filter(w => w === word).length;
      const totalCount = currentExercise.words.filter(w => w === word).length;
      const usedInBankCount = constructedAnswer.slice(0, index).filter(w => w === word).length;
      return constructedCount < totalCount;
  }) : [];


  return (
    <div className="min-h-screen flex flex-col p-4 md:p-8">
      <header className="flex items-center justify-between w-full max-w-4xl mx-auto mb-4">
        <button onClick={() => onQuit(lives)} className="text-brand-gray-400 hover:text-brand-gray-600">
          <XIcon className="w-8 h-8" />
        </button>
        <ProgressBar progress={progress} />
        <div className="flex items-center text-red-500 font-bold text-xl">
          <HeartIcon className="w-7 h-7 mr-1" />
          <span>{lives < 0 ? 0 : lives}</span>
        </div>
      </header>

      <main className="flex-grow flex flex-col items-center justify-center w-full max-w-2xl mx-auto">
        {phase === 'teaching' ? (
          <TeachingSlide slide={interactiveLesson.teachingSlides[currentIndex]} />
        ) : (
          <div>
            <div className="flex items-center justify-center mb-6 text-center">
                <h2 className="text-2xl font-bold text-brand-gray-800 ">{currentExercise.prompt}</h2>
                <button onClick={() => handlePromptSpeak(currentExercise.prompt)} className="ml-4 text-brand-blue hover:text-brand-blue-dark">
                    <SpeakerIcon className="w-8 h-8"/>
                </button>
            </div>

            {currentExercise.type === ExerciseType.CHOICE && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                {currentExercise.choices.map((choice) => (
                  <Button 
                    key={choice.id} 
                    onClick={() => checkAnswer(choice.id)} 
                    disabled={answerState !== 'unanswered'}
                    className="text-lg py-4 h-full"
                  >
                    {choice.text}
                  </Button>
                ))}
              </div>
            )}
             {currentExercise.type === ExerciseType.CONSTRUCT && (
                <div className="flex flex-col items-center w-full">
                    <div className="bg-white border-b-2 border-brand-gray-300 min-h-[6rem] w-full p-4 rounded-t-xl flex flex-wrap items-start justify-center gap-2">
                        {constructedAnswer.map((word, index) => (
                           <button key={index} onClick={() => handleConstructedWordClick(index)} className="bg-brand-gray-200 text-brand-gray-800 font-bold p-3 rounded-lg text-lg">
                             {word}
                           </button>
                        ))}
                    </div>
                    <div className="min-h-[6rem] w-full p-4 flex flex-wrap items-center justify-center gap-2">
                        {currentExercise.words.map((word, index) => (
                            <button key={index} onClick={() => handleWordBankClick(word)} className="bg-brand-gray-200 text-brand-gray-800 font-bold p-3 rounded-lg text-lg hover:bg-brand-gray-300">
                                {word}
                            </button>
                        ))}
                    </div>
                </div>
            )}
          </div>
        )}
      </main>

      <footer className={`transition-colors duration-300 ${answerState === 'correct' ? 'bg-green-100' : ''} ${answerState === 'incorrect' ? 'bg-red-100' : ''}`}>
        <div className="w-full max-w-4xl mx-auto p-4 flex items-center justify-between min-h-[100px]">
            {answerState !== 'unanswered' ? (
                <div className="flex items-center">
                    {answerState === 'correct' ? <CheckIcon className="w-10 h-10 text-correct mr-2" /> : <XIcon className="w-10 h-10 text-incorrect mr-2" />}
                    <p className={`font-bold text-2xl ${answerState === 'correct' ? 'text-correct' : 'text-incorrect'}`}>
                        {answerState === 'correct' ? 'Bonne réponse !' : 'Incorrect'}
                    </p>
                </div>
            ) : <div />}
            
            {answerState === 'unanswered' && phase === 'teaching' && (
              <Button onClick={handleNext} className="ml-auto">Continuer</Button>
            )}

            {answerState === 'unanswered' && phase === 'practicing' && currentExercise.type === ExerciseType.CONSTRUCT && (
              <Button onClick={() => checkAnswer(constructedAnswer)} disabled={constructedAnswer.length === 0} className="ml-auto">Vérifier</Button>
            )}
            
            {answerState !== 'unanswered' && (
              <Button onClick={handleNext} variant={answerState === 'correct' ? 'correct' : 'incorrect'} className="ml-auto">Continuer</Button>
            )}
        </div>
        <div className="flex justify-center -mb-4">
             <LeoTheLeopard state={mascotState} />
        </div>
      </footer>
    </div>
  );
};

export default LessonSession;