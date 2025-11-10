import React, { useState } from 'react';
import Button from './ui/Button';
import { generateExercise, getExplanation, Exercise } from '../services/exerciseGenerator';
import { Lightbulb, Check, X, HelpCircle } from 'lucide-react';

const topics = ['Present Simple', 'Past Continuous', 'Prepositions of Time', 'Modal Verbs', 'Conditionals'];
const difficulties: ('facile' | 'moyen' | 'difficile')[] = ['facile', 'moyen', 'difficile'];

const ExerciseGenerator: React.FC = () => {
    const [topic, setTopic] = useState(topics[0]);
    const [difficulty, setDifficulty] = useState(difficulties[1]);
    const [exercise, setExercise] = useState<Exercise | null>(null);
    const [userAnswer, setUserAnswer] = useState('');
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [explanation, setExplanation] = useState('');
    const [isLoadingExplanation, setIsLoadingExplanation] = useState(false);

    const handleGenerate = async () => {
        setIsLoading(true);
        setExercise(null);
        setUserAnswer('');
        setIsSubmitted(false);
        try {
            const ex = await generateExercise(topic, difficulty);
            setExercise(ex);
        } catch (error) {
            console.error(error);
        }
        setIsLoading(false);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if(!userAnswer) return;
        setIsSubmitted(true);
    };

    const handleExplain = async () => {
        if (!exercise || !userAnswer) return;
        setIsLoadingExplanation(true);
        setExplanation('');
        try {
            const expl = await getExplanation(exercise.question, userAnswer, exercise.correctAnswer);
            setExplanation(expl);
        } catch (error) {
            console.error(error);
            setExplanation("Désolé, impossible de charger l'explication.");
        }
        setIsLoadingExplanation(false);
    }

    const isCorrect = exercise && userAnswer.toLowerCase() === exercise.correctAnswer.toLowerCase();

    return (
        <div className="max-w-3xl mx-auto p-6">
            <div className="text-center mb-8">
                <h2 className="text-3xl font-display font-bold text-brand-blue-dark">Centre d'Entraînement</h2>
                <p className="text-lg text-brand-gray-700 mt-2">Générez des exercices à l'infini pour maîtriser chaque aspect de la langue.</p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-lg border mb-8 flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                    <label className="font-bold">Sujet</label>
                    <select value={topic} onChange={e => setTopic(e.target.value)} className="w-full p-2 border-2 rounded-lg mt-1">
                        {topics.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                </div>
                <div className="flex-1">
                    <label className="font-bold">Difficulté</label>
                    <select value={difficulty} onChange={e => setDifficulty(e.target.value as any)} className="w-full p-2 border-2 rounded-lg mt-1">
                        {difficulties.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                </div>
                <Button onClick={handleGenerate} disabled={isLoading} className="self-end">
                    {isLoading ? "Génération..." : "Nouvel Exercice"}
                </Button>
            </div>

            {isLoading && !exercise && (
                 <div className="text-center">
                    <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-brand-blue mx-auto"></div>
                </div>
            )}

            {exercise && (
                <div className="bg-white p-6 rounded-xl shadow-lg border">
                    <p className="text-xl font-semibold mb-4">{exercise.question}</p>
                    <form onSubmit={handleSubmit}>
                        {exercise.type === 'multiple-choice' && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {exercise.options?.map(option => (
                                    <button
                                        type="button"
                                        key={option}
                                        onClick={() => setUserAnswer(option)}
                                        disabled={isSubmitted}
                                        className={`p-4 rounded-lg border-2 text-left ${userAnswer === option ? 'bg-brand-blue-light/30 border-brand-blue' : ''} ${isSubmitted && (option === exercise.correctAnswer ? 'bg-green-200' : (userAnswer === option ? 'bg-red-200' : ''))}`}
                                    >
                                        {option}
                                    </button>
                                ))}
                            </div>
                        )}
                        {exercise.type === 'fill-in-the-blank' && (
                             <input
                                type="text"
                                value={userAnswer}
                                onChange={e => setUserAnswer(e.target.value)}
                                disabled={isSubmitted}
                                className={`w-full p-3 border-2 rounded-lg ${isSubmitted ? (isCorrect ? 'border-green-500' : 'border-red-500') : ''}`}
                            />
                        )}
                         <div className="text-right mt-6">
                            <Button type="submit" disabled={isSubmitted || !userAnswer}>
                                Valider
                            </Button>
                        </div>
                    </form>

                    {isSubmitted && (
                        <div className={`mt-6 p-4 rounded-lg ${isCorrect ? 'bg-green-100 border-green-300' : 'bg-red-100 border-red-300'} border`}>
                            <h3 className="font-bold text-lg flex items-center">
                                {isCorrect ? <Check className="mr-2"/> : <X className="mr-2"/>}
                                {isCorrect ? "Correct !" : "Incorrect"}
                            </h3>
                            {!isCorrect && (
                                <>
                                    <p>La bonne réponse était : <strong>{exercise.correctAnswer}</strong></p>
                                    <Button onClick={handleExplain} disabled={isLoadingExplanation} variant="secondary" size="sm" className="mt-2">
                                        <HelpCircle className="mr-2"/>
                                        {isLoadingExplanation ? "Chargement..." : "Explique-moi mon erreur"}
                                    </Button>
                                </>
                            )}
                            <p className="mt-2 pt-2 border-t"><Lightbulb className="inline-block mr-2"/>{exercise.explanation}</p>
                            {explanation && (
                                <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                                    <h4 className="font-bold text-blue-800">Explication de l'IA</h4>
                                    <p>{explanation}</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default ExerciseGenerator;
