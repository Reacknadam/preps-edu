import React, { useState } from 'react';
import Button from './ui/Button';
import { getForumAnswer } from '../services/forumHelper';
import { HelpCircle, Send } from 'lucide-react';

interface Post {
    id: number;
    user: string;
    question: string;
    answer: string | null;
}

const initialPosts: Post[] = [
    { id: 1, user: 'ElèveAnonyme', question: 'Quelle est la différence entre "I have been" et "I had been" ?', answer: 'Bonne question ! "I have been" (present perfect continuous) est utilisé pour une action qui a commencé dans le passé et continue dans le présent. "I had been" (past perfect continuous) est pour une action qui a commencé dans le passé et s\'est terminée avant une autre action passée.' },
    { id: 2, user: 'FuturBilingue', question: 'Quand utiliser "in", "on" et "at" pour les lieux ?', answer: 'En général, on utilise "in" pour les grands espaces (ville, pays), "on" pour les surfaces (rue, table), et "at" pour des points précis (adresse, magasin).' },
];

const Forum: React.FC = () => {
    const [posts, setPosts] = useState<Post[]>(initialPosts);
    const [userQuestion, setUserQuestion] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleAskQuestion = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!userQuestion.trim()) return;

        setIsLoading(true);
        const newQuestion: Post = {
            id: posts.length + 1,
            user: 'Vous',
            question: userQuestion,
            answer: null,
        };
        // Add the question first, then fetch the answer
        setPosts(prev => [newQuestion, ...prev]);
        setUserQuestion('');

        try {
            const answer = await getForumAnswer(userQuestion);
            setPosts(prev => prev.map(p => p.id === newQuestion.id ? { ...p, answer } : p));
        } catch (error) {
            console.error(error);
             setPosts(prev => prev.map(p => p.id === newQuestion.id ? { ...p, answer: "Désolé, une erreur est survenue." } : p));
        }
        setIsLoading(false);
    };

    return (
        <div className="max-w-4xl mx-auto p-6">
            <div className="text-center mb-8">
                <h2 className="text-3xl font-display font-bold text-brand-blue-dark">Forum d'Aide</h2>
                <p className="text-lg text-brand-gray-700 mt-2">Posez vos questions et obtenez des réponses de notre tuteur IA.</p>
            </div>

            <form onSubmit={handleAskQuestion} className="bg-white p-6 rounded-xl shadow-lg border mb-8 flex gap-4">
                <input
                    type="text"
                    value={userQuestion}
                    onChange={e => setUserQuestion(e.target.value)}
                    placeholder="Posez votre question ici..."
                    className="w-full p-3 border-2 rounded-lg"
                    disabled={isLoading}
                />
                <Button type="submit" disabled={isLoading}><Send/></Button>
            </form>

            <div className="space-y-6">
                {posts.map(post => (
                    <div key={post.id} className="bg-white p-5 rounded-xl shadow-md border">
                        <p className="font-semibold text-brand-gray-700">{post.user} a demandé :</p>
                        <p className="text-lg font-bold text-brand-blue-dark mb-3">{post.question}</p>

                        <div className="border-t pt-3">
                            <h4 className="font-bold flex items-center text-brand-gray-800"><HelpCircle className="w-5 h-5 mr-2 text-green-600"/> Réponse du Tuteur IA</h4>
                            {post.answer ? (
                                <p className="text-brand-gray-900 mt-1">{post.answer}</p>
                            ) : (
                                <p className="text-gray-500 italic mt-1">L'IA prépare sa réponse...</p>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Forum;
