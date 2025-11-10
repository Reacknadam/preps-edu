import React from 'react';
import { User, View } from '../types';
import { 
  BookOpenIcon, 
  ChartBarIcon, 
  LogoutIcon, 
  StarIcon, 
  HeartIcon, 
  MessageSquareIcon,
  LockSimpleIcon as LockIcon,
  UserIcon,
  MicIcon,
  UsersIcon,
  EditIcon,
  DumbbellIcon,
  BookTextIcon,
  ClipboardIcon,
  LanguagesIcon,
  TrendingUpIcon,
  ForumIcon
} from './ui/Icons';
import { LeoTheLeopard } from './Characters';

interface SideNavProps {
    user: User;
    currentView: View;
    onViewChange: (view: View) => void;
    onSignOut: () => void;
    onRefillLives: () => void;
    hasPremium: boolean;
}

const NavItem: React.FC<{
    icon: React.ReactNode;
    label: string;
    isActive: boolean;
    onClick: () => void;
}> = ({ icon, label, isActive, onClick }) => {
    const activeClasses = 'bg-brand-blue-light/20 text-brand-blue-dark';
    const baseClasses = 'flex items-center w-full p-3 rounded-lg text-lg font-bold text-brand-gray-600 hover:bg-brand-gray-200 transition-colors'
    return (
        <button onClick={onClick} className={`${baseClasses} ${isActive ? activeClasses : ''}`}>
            <span className="mr-4">{icon}</span>
            <span className="hidden md:block">{label}</span>
        </button>
    )
}

const SideNav: React.FC<SideNavProps> = ({ 
    user, 
    currentView, 
    onViewChange, 
    onSignOut, 
    onRefillLives,
    hasPremium
}) => {
    const navItems: { 
        view: View | 'profile'; 
        label: string; 
        icon: React.ReactNode;
        premiumOnly?: boolean;
        href?: string;
    }[] = [
        { view: 'path', label: 'Apprendre', icon: <BookOpenIcon className="w-6 h-6"/> },
        { view: 'leaderboard', label: 'Classement', icon: <ChartBarIcon className="w-6 h-6"/> },
        { 
            view: 'chat', 
            label: 'Assistant IA', 
            icon: (
                <div className="relative">
                    <MessageSquareIcon className="w-6 h-6"/>
                    {!hasPremium && <LockIcon className="absolute -top-1 -right-1 w-3 h-3 text-yellow-500" />}
                </div>
            ),
            premiumOnly: true
        },
        {
            view: 'pronunciation',
            label: 'Prononciation',
            icon: (
                <div className="relative">
                    <MicIcon className="w-6 h-6"/>
                    {!hasPremium && <LockIcon className="absolute -top-1 -right-1 w-3 h-3 text-yellow-500" />}
                </div>
            ),
            premiumOnly: true
        },
        {
            view: 'pronunciation',
            label: 'Prononciation',
            icon: (
                <div className="relative">
                    <MicIcon className="w-6 h-6"/>
                    {!hasPremium && <LockIcon className="absolute -top-1 -right-1 w-3 h-3 text-yellow-500" />}
                </div>
            ),
            premiumOnly: true
        },
        {
            view: 'simulator',
            label: 'Simulateur Oral',
            icon: (
                <div className="relative">
                    <UsersIcon className="w-6 h-6"/>
                    {!hasPremium && <LockIcon className="absolute -top-1 -right-1 w-3 h-3 text-yellow-500" />}
                </div>
            ),
            premiumOnly: true
        },
        {
            view: 'writing',
            label: 'Atelier d\'écriture',
            icon: (
                <div className="relative">
                    <EditIcon className="w-6 h-6"/>
                    {!hasPremium && <LockIcon className="absolute -top-1 -right-1 w-3 h-3 text-yellow-500" />}
                </div>
            ),
            premiumOnly: true
        },
        {
            view: 'exercise',
            label: 'Exercices',
            icon: (
                <div className="relative">
                    <DumbbellIcon className="w-6 h-6"/>
                    {!hasPremium && <LockIcon className="absolute -top-1 -right-1 w-3 h-3 text-yellow-500" />}
                </div>
            ),
            premiumOnly: true
        },
        {
            view: 'vocabulary',
            label: 'Vocabulaire',
            icon: (
                <div className="relative">
                    <BookTextIcon className="w-6 h-6"/>
                    {!hasPremium && <LockIcon className="absolute -top-1 -right-1 w-3 h-3 text-yellow-500" />}
                </div>
            ),
            premiumOnly: true
        },
        {
            view: 'exam',
            label: 'Examen Blanc',
            icon: (
                <div className="relative">
                    <ClipboardIcon className="w-6 h-6"/>
                    {!hasPremium && <LockIcon className="absolute -top-1 -right-1 w-3 h-3 text-yellow-500" />}
                </div>
            ),
            premiumOnly: true
        },
        {
            view: 'translator',
            label: 'Traducteur',
            icon: (
                <div className="relative">
                    <LanguagesIcon className="w-6 h-6"/>
                    {!hasPremium && <LockIcon className="absolute -top-1 -right-1 w-3 h-3 text-yellow-500" />}
                </div>
            ),
            premiumOnly: true
        },
        {
            view: 'report',
            label: 'Rapport',
            icon: (
                <div className="relative">
                    <TrendingUpIcon className="w-6 h-6"/>
                    {!hasPremium && <LockIcon className="absolute -top-1 -right-1 w-3 h-3 text-yellow-500" />}
                </div>
            ),
            premiumOnly: true
        },
        {
            view: 'forum',
            label: 'Forum',
            icon: (
                <div className="relative">
                    <ForumIcon className="w-6 h-6"/>
                    {!hasPremium && <LockIcon className="absolute -top-1 -right-1 w-3 h-3 text-yellow-500" />}
                </div>
            ),
            premiumOnly: true
        },
    ];

    return (
        <>
            {/* Desktop Sidebar */}
            <nav className="hidden md:flex flex-col w-64 bg-white border-r border-brand-gray-200 p-4 space-y-4">
                <div className="flex items-center space-x-2 p-2">
                    <LeoTheLeopard state="default" className="w-12 h-auto" />
                    <span className="text-2xl font-extrabold text-brand-blue">Preps</span>
                </div>
                
                <div className="flex-grow space-y-2">
                    {navItems.map(item => {
                        if (item.view === 'profile') {
                            return (
                                <a 
                                    key="profile"
                                    href="/profile"
                                    className={`flex items-center w-full p-3 rounded-lg text-lg font-bold text-brand-gray-600 hover:bg-brand-gray-200 transition-colors ${
                                        window.location.pathname === '/profile' ? 'bg-brand-blue-light/20 text-brand-blue-dark' : ''
                                    }`}
                                >
                                    <span className="mr-4">{item.icon}</span>
                                    <span className="hidden md:block">{item.label}</span>
                                </a>
                            );
                        }
                        
                        return (
                            <NavItem 
                                key={item.view}
                                icon={item.icon}
                                label={
                                    <div className="flex items-center justify-between w-full">
                                        <span>{item.label}</span>
                                        {item.premiumOnly && !hasPremium && (
                                            <span className="ml-2 text-xs bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded-full">
                                                Premium
                                            </span>
                                        )}
                                    </div>
                                }
                                isActive={currentView === item.view}
                                onClick={() => {
                                    if (item.premiumOnly && !hasPremium) {
                                        onViewChange('subscription');
                                    } else {
                                        onViewChange(item.view);
                                    }
                                }}
                            />
                        );
                    })}
                {!hasPremium && (
                    <button 
                        onClick={() => onViewChange('subscription')} 
                        className="flex items-center w-full p-3 rounded-lg text-lg font-bold text-yellow-600 bg-yellow-50 hover:bg-yellow-100 transition-colors"
                    >
                        <StarIcon className="w-6 h-6 mr-3"/>
                        <span className="hidden md:block">Devenir Premium</span>
                    </button>
                )}
                </div>

                <div className="space-y-2">
                    <div className="flex justify-around p-2 text-lg">
                        <button 
                        onClick={hasPremium ? undefined : onRefillLives}
                        className={`flex items-center font-bold ${hasPremium ? 'text-green-500' : 'text-red-500'}`}
                        title={hasPremium ? 'Abonnement actif' : 'Acheter des vies'}
                    >
                        <HeartIcon className="w-6 h-6 mr-1" />
                        {hasPremium ? '∞' : user.lives}
                        {!hasPremium && user.lives < 3 && (
                            <span className="ml-1 text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">
                                +1
                            </span>
                        )}
                    </button>
                        <span className="flex items-center font-bold text-yellow-500" title="Série de jours">🔥 {user.streak}</span>
                        <span className="flex items-center font-bold text-blue-500" title="XP Total">💎 {user.xp}</span>
                    </div>
                     <button onClick={onSignOut} className="flex items-center w-full p-3 rounded-lg text-lg font-bold text-brand-gray-600 hover:bg-brand-gray-200 transition-colors">
                        <LogoutIcon className="w-8 h-8 mr-4" />
                        <span className="hidden md:block">Déconnexion</span>
                     </button>
                </div>
            </nav>

            {/* Mobile Bottom Bar */}
            <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-brand-gray-200 flex justify-around p-2 z-50">
                {navItems.map(item => (
                    <button 
                        key={item.view} 
                        onClick={() => {
                            if (item.premiumOnly && !hasPremium) {
                                onViewChange('subscription');
                            } else {
                                onViewChange(item.view);
                            }
                        }}
                        className={`flex flex-col items-center justify-center flex-1 p-2 rounded-lg ${
                            currentView === item.view ? 'text-blue-600' : 'text-gray-500'
                        } ${item.premiumOnly && !hasPremium ? 'relative' : ''}`}
                        aria-label={item.label}
                    >
                        {item.premiumOnly && !hasPremium ? (
                            <div className="relative">
                                {item.icon}
                                <LockIcon className="absolute -top-1 -right-1 w-3 h-3 text-yellow-500" />
                            </div>
                        ) : (
                            item.icon
                        )}
                        <span className="text-xs mt-1">
                            {item.label}
                            {item.premiumOnly && !hasPremium && (
                                <span className="absolute -top-1 -right-1 w-2 h-2 bg-yellow-500 rounded-full"></span>
                            )}
                        </span>
                    </button>
                ))}
                {!hasPremium && (
                    <button 
                        onClick={() => onViewChange('subscription')}
                        className="flex flex-col items-center justify-center flex-1 p-2 rounded-lg text-yellow-600"
                        aria-label="Devenir Premium"
                    >
                        <StarIcon className="w-6 h-6"/>
                        <span className="text-xs mt-1">Premium</span>
                    </button>
                )}
                <button 
                    onClick={onSignOut}
                    className="flex flex-col items-center justify-center flex-1 p-2 rounded-lg text-brand-gray-500"
                    aria-label="Déconnexion"
                >
                   <LogoutIcon className="w-6 h-6"/>
                   <span className="text-xs mt-1">Déconnexion</span>
                </button>
            </nav>
        </>
    )
}

export default SideNav;