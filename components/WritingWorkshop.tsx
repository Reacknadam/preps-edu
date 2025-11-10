import React, { useState } from 'react';
import Button from './ui/Button';
import { getCorrectionFeedback, CorrectionFeedback } from '../services/textCorrector';
import { ThumbsUp } from 'lucide-react';

const WritingWorkshop: React.FC = () => {
    const [text, setText] = useState('');
    const [feedback, setFeedback] = useState<CorrectionFeedback | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!text.trim()) {
            setError('Veuillez entrer un texte à analyser.');
            return;
        }
        setIsLoading(true);
        setError('');
        setFeedback(null);
        try {
            const result = await getCorrectionFeedback(text);
            setFeedback(result);
        } catch (err) {
            setError('Une erreur est survenue lors de la correction. Veuillez réessayer.');
        }
        setIsLoading(false);
    };

    return (
        <div className="max-w-4xl mx-auto p-6">
            <div className="text-center mb-8">
                <h2 className="text-3xl font-display font-bold text-brand-blue-dark">Atelier d'Écriture</h2>
                <p className="text-lg text-brand-gray-700 mt-2">Soumettez vos textes et recevez une analyse détaillée de notre IA pour perfectionner votre style.</p>
            </div>

            <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-lg border mb-8">
                <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Écrivez ou collez votre texte en anglais ici..."
                    className="w-full h-48 p-4 border-2 border-brand-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-blue"
                    disabled={isLoading}
                />
                {error && <p className="text-red-500 mt-2">{error}</p>}
                <div className="text-right mt-4">
                    <Button type="submit" disabled={isLoading}>
                        {isLoading ? "Analyse en cours..." : "Analyser mon texte"}
                    </Button>
                </div>
            </form>

            {isLoading && (
                 <div className="text-center">
                    <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-brand-blue mx-auto"></div>
                    <p className="mt-3 text-brand-gray-600">L'IA peaufine sa correction...</p>
                </div>
            )}

            {feedback && (
                <div className="space-y-6">
                    <div>
                        <h3 className="text-2xl font-bold text-brand-blue-dark mb-3">Texte Corrigé</h3>
                        <div className="bg-green-50 p-4 rounded-lg border border-green-200 whitespace-pre-wrap">
                            {feedback.correctedText}
                        </div>
                    </div>
                    <div>
                        <h3 className="text-2xl font-bold text-brand-blue-dark mb-3">Points Clés à Améliorer</h3>
                        <div className="space-y-4">
                            {feedback.corrections.map((correction, index) => (
                                <div key={index} className="bg-white p-4 rounded-lg border">
                                    <p className="text-brand-gray-600 line-through">{correction.original}</p>
                                    <p className="text-green-700 font-semibold">{correction.corrected}</p>
                                    <p className="text-sm text-brand-gray-800 mt-2 pt-2 border-t">{correction.explanation}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                     <div>
                        <h3 className="text-2xl font-bold text-brand-blue-dark mb-3 flex items-center">
                           <ThumbsUp className="w-6 h-6 mr-2 text-brand-gold"/> Avis Général de l'IA
                        </h3>
                        <div className="bg-brand-blue-light/10 p-4 rounded-lg border border-brand-blue-light/30">
                           <p>{feedback.generalFeedback}</p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default WritingWorkshop;
