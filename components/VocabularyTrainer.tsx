import React, { useState } from 'react';
import Button from './ui/Button';
import { getVocabularySet, Flashcard } from '../services/vocabularyTrainer';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';

const topics = ['Les voyages', 'La technologie', 'La nourriture', 'Le travail', 'La nature'];

const VocabularyTrainer: React.FC = () => {
    const [topic, setTopic] = useState(topics[0]);
    const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
    const [currentCardIndex, setCurrentCardIndex] = useState(0);
    const [isFlipped, setIsFlipped] = useState(false);
    const [masteredCards, setMasteredCards] = useState<Set<string>>(new Set());
    const [isLoading, setIsLoading] = useState(false);

    const handleFetchVocabulary = async () => {
        setIsLoading(true);
        setFlashcards([]);
        setCurrentCardIndex(0);
        setMasteredCards(new Set());
        try {
            const cards = await getVocabularySet(topic);
            setFlashcards(cards);
        } catch (error) {
            console.error(error);
        }
        setIsLoading(false);
    };

    const nextCard = () => {
        setIsFlipped(false);
        setCurrentCardIndex(prev => (prev + 1) % flashcards.length);
    };

    const prevCard = () => {
        setIsFlipped(false);
        setCurrentCardIndex(prev => (prev - 1 + flashcards.length) % flashcards.length);
    };

    const toggleMastered = () => {
        const newSet = new Set(masteredCards);
        const currentWord = flashcards[currentCardIndex].word;
        if (newSet.has(currentWord)) {
            newSet.delete(currentWord);
        } else {
            newSet.add(currentWord);
        }
        setMasteredCards(newSet);
    };

    if (flashcards.length === 0) {
        return (
            <div className="max-w-xl mx-auto p-6 text-center">
                <h2 className="text-3xl font-display font-bold text-brand-blue-dark mb-4">Entraîneur de Vocabulaire</h2>
                <p className="text-lg text-brand-gray-700 mb-6">Choisissez un thème pour commencer à apprendre de nouveaux mots.</p>
                <div className="flex flex-col md:flex-row gap-4 items-center justify-center">
                    <select value={topic} onChange={e => setTopic(e.target.value)} className="w-full md:w-auto p-3 border-2 rounded-lg">
                        {topics.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                    <Button onClick={handleFetchVocabulary} disabled={isLoading}>
                        {isLoading ? "Chargement..." : "Commencer la session"}
                    </Button>
                </div>
            </div>
        );
    }

    const card = flashcards[currentCardIndex];
    const isMastered = masteredCards.has(card.word);

    return (
        <div className="max-w-xl mx-auto p-6 text-center">
            <h2 className="text-3xl font-display font-bold text-brand-blue-dark mb-4">Vocabulaire : {topic}</h2>

            <div className="relative h-64 w-full mb-4">
                 <div
                    className={`absolute w-full h-full rounded-xl shadow-lg border-2 transition-transform duration-500 [transform-style:preserve-3d] ${isFlipped ? '[transform:rotateY(180deg)]' : ''}`}
                    onClick={() => setIsFlipped(!isFlipped)}
                >
                    <div className="absolute w-full h-full bg-white flex flex-col items-center justify-center p-4 [backface-visibility:hidden]">
                        <p className="text-4xl font-bold">{card.word}</p>
                        <p className="text-gray-500 mt-2 italic">"{card.example}"</p>
                    </div>
                    <div className="absolute w-full h-full bg-brand-blue-light/10 flex items-center justify-center p-4 [backface-visibility:hidden] [transform:rotateY(180deg)]">
                        <p className="text-4xl font-bold text-brand-blue-dark">{card.translation}</p>
                    </div>
                </div>
            </div>

            <div className="flex items-center justify-between mb-6">
                <Button onClick={prevCard} variant="secondary"><ArrowLeft/></Button>
                <span>{currentCardIndex + 1} / {flashcards.length}</span>
                <Button onClick={nextCard} variant="secondary"><ArrowRight/></Button>
            </div>

            <Button onClick={toggleMastered} className={`${isMastered ? 'bg-green-600' : ''}`} size="lg">
                <Check className="mr-2"/>
                {isMastered ? "Maîtrisé !" : "Marquer comme maîtrisé"}
            </Button>

            <div className="mt-8">
                <p className="font-bold">{masteredCards.size} / {flashcards.length} mots maîtrisés</p>
                <div className="w-full bg-gray-200 rounded-full h-4 mt-2">
                    <div className="bg-green-500 h-4 rounded-full" style={{ width: `${(masteredCards.size / flashcards.length) * 100}%` }}></div>
                </div>
            </div>

            <Button onClick={() => setFlashcards([])} variant="secondary" className="mt-8">Changer de thème</Button>
        </div>
    );
};

export default VocabularyTrainer;
