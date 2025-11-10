import React, { useState } from 'react';
import Button from './ui/Button';
import { getContextualTranslation, TranslationResult } from '../services/contextualTranslator';
import { Languages } from 'lucide-react';

const ContextualTranslator: React.FC = () => {
    const [text, setText] = useState('');
    const [phrase, setPhrase] = useState('');
    const [result, setResult] = useState<TranslationResult | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!text.trim() || !phrase.trim()) {
            setError('Veuillez remplir les deux champs.');
            return;
        }
        setIsLoading(true);
        setError('');
        setResult(null);
        try {
            const translationResult = await getContextualTranslation(text, phrase);
            setResult(translationResult);
        } catch (err) {
            setError('Une erreur est survenue. Veuillez réessayer.');
        }
        setIsLoading(false);
    };

    return (
        <div className="max-w-3xl mx-auto p-6">
            <div className="text-center mb-8">
                <h2 className="text-3xl font-display font-bold text-brand-blue-dark">Traducteur Contextuel</h2>
                <p className="text-lg text-brand-gray-700 mt-2">Comprenez les expressions idiomatiques et le vocabulaire complexe dans leur contexte.</p>
            </div>

            <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-lg border mb-8">
                <div className="mb-4">
                    <label className="font-bold">Texte complet</label>
                    <textarea
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        placeholder="Collez le texte en anglais ici..."
                        className="w-full h-32 p-2 border-2 rounded-lg mt-1"
                        disabled={isLoading}
                    />
                </div>
                <div className="mb-4">
                    <label className="font-bold">Expression à traduire</label>
                    <input
                        type="text"
                        value={phrase}
                        onChange={(e) => setPhrase(e.target.value)}
                        placeholder="Ex: 'break a leg'"
                        className="w-full p-2 border-2 rounded-lg mt-1"
                        disabled={isLoading}
                    />
                </div>
                {error && <p className="text-red-500 mt-2">{error}</p>}
                <div className="text-right mt-4">
                    <Button type="submit" disabled={isLoading}>
                        {isLoading ? "Traduction..." : "Traduire"}
                    </Button>
                </div>
            </form>

            {isLoading && (
                 <div className="text-center">
                    <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-brand-blue mx-auto"></div>
                </div>
            )}

            {result && (
                <div className="bg-white p-6 rounded-xl shadow-lg border">
                    <h3 className="text-2xl font-bold text-brand-blue-dark mb-3 flex items-center">
                        <Languages className="w-6 h-6 mr-2"/> Traduction
                    </h3>
                    <p className="text-2xl font-semibold">"{result.translation}"</p>
                    <div className="mt-4 pt-4 border-t">
                        <h4 className="font-bold">Explication</h4>
                        <p>{result.explanation}</p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ContextualTranslator;
