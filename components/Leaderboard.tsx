import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { getLeaderboardData } from '../firebase/firestore';
import { UserCircleIcon } from './ui/Icons';

interface LeaderboardProps {
    currentUser: User | null;
}

const Leaderboard: React.FC<LeaderboardProps> = ({ currentUser }) => {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchLeaderboard = async () => {
            try {
                setLoading(true);
                const data = await getLeaderboardData();
                // Filtrer les utilisateurs invalides
                const validUsers = data.filter(user => user && user.uid);
                setUsers(validUsers);
            } catch (err) {
                console.error('Erreur lors du chargement du classement:', err);
                setError('Impossible de charger le classement. Veuillez réessayer plus tard.');
            } finally {
                setLoading(false);
            }
        };
        fetchLeaderboard();
    }, []);

    if (loading) {
        return (
            <div className="h-full flex flex-col items-center justify-center p-8">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
                <p className="text-gray-600">Chargement du classement...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="h-full flex items-center justify-center p-8">
                <div className="text-center">
                    <div className="text-red-500 text-5xl mb-4">⚠️</div>
                    <p className="text-red-600 font-medium">{error}</p>
                    <button 
                        onClick={() => window.location.reload()}
                        className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        Réessayer
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="h-full overflow-y-auto p-4 md:p-8">
            <h1 className="text-3xl md:text-4xl font-extrabold text-brand-gray-800 mb-6 md:mb-8">🏆 Classement des apprenants</h1>
            
            {users.length === 0 ? (
                <div className="text-center py-12">
                    <p className="text-gray-500">Aucun utilisateur dans le classement pour le moment.</p>
                </div>
            ) : (
                <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                    <div className="grid grid-cols-12 bg-gray-50 p-4 font-semibold text-gray-600 text-sm">
                        <div className="col-span-1">#</div>
                        <div className="col-span-7">Utilisateur</div>
                        <div className="col-span-4 text-right">XP</div>
                    </div>
                    <ul className="divide-y divide-gray-100">
                        {users.map((user, index) => {
                            if (!user || !user.uid) return null;
                            const isCurrentUser = currentUser?.uid === user.uid;
                            const displayName = user.displayName || 'Utilisateur anonyme';
                            const userXP = user.xp || 0;
                            
                            return (
                                <li 
                                    key={user.uid} 
                                    className={`p-4 hover:bg-gray-50 transition-colors ${isCurrentUser ? 'bg-blue-50' : ''}`}
                                >
                                    <div className="grid grid-cols-12 items-center">
                                        <div className="col-span-1 text-gray-500 font-medium">
                                            {index + 1}
                                        </div>
                                        <div className="col-span-7 flex items-center space-x-3">
                                            {user.photoURL ? (
                                                <img 
                                                    src={user.photoURL} 
                                                    alt={displayName} 
                                                    className="w-10 h-10 rounded-full object-cover"
                                                />
                                            ) : (
                                                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                                                    <UserCircleIcon className="w-6 h-6 text-blue-600" />
                                                </div>
                                            )}
                                            <div>
                                                <p className={`font-medium ${isCurrentUser ? 'text-blue-600' : 'text-gray-800'}`}>
                                                    {displayName}
                                                </p>
                                                {user.learningLevel && (
                                                    <span className="text-xs text-gray-500">
                                                        Niveau {user.learningLevel}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                        <div className="col-span-4">
                                            <div className="flex items-center justify-end">
                                                <span className="bg-yellow-100 text-yellow-800 text-sm font-medium px-2.5 py-0.5 rounded-full">
                                                    {userXP} XP
                                                </span>
                                                {isCurrentUser && (
                                                    <span className="ml-2 bg-blue-100 text-blue-800 text-xs px-2 py-0.5 rounded-full">
                                                        Vous
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            )}
            
            <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-100">
                <h3 className="font-medium text-blue-800 mb-2">Comment gagner plus de points ?</h3>
                <ul className="text-sm text-blue-700 space-y-1">
                    <li>✓ Complétez des leçons (+10 à +50 XP)</li>
                    <li>✓ Maintenez une série de connexions (+5 XP/jour)</li>
                    <li>✓ Réussissez les exercices (+5 à +20 XP)</li>
                    <li>✓ Atteignez des objectifs quotidiens</li>
                </ul>
            </div>
        </div>
    );
};

export default Leaderboard;