import React from 'react';
import { LeoTheLeopard } from './Characters';
import Button from './ui/Button';
import { BookOpenIcon, ChartBarIcon, StarIcon } from './ui/Icons';

interface LandingPageProps {
  onLoginClick: () => void;
  onGetStarted: () => void;
}

const FeatureCard: React.FC<{ icon: React.ReactNode, title: string, children: React.ReactNode }> = ({ icon, title, children }) => (
    <div className="bg-white/10 p-6 rounded-2xl border border-white/20 backdrop-blur-sm">
        <div className="flex items-center text-brand-yellow-light mb-3">
            {icon}
            <h3 className="font-bold text-xl ml-3">{title}</h3>
        </div>
        <p className="text-brand-blue-light">{children}</p>
    </div>
);


const LandingPage: React.FC<LandingPageProps> = ({ onLoginClick, onGetStarted }) => {
  return (
    <div className="min-h-screen bg-brand-blue text-white overflow-y-auto">
        <div className="container mx-auto px-6 py-12 text-center">
            
            {/* Hero Section */}
            <div className="max-w-3xl mx-auto">
                <LeoTheLeopard state="happy" className="mx-auto w-40 h-auto mb-4" />
                <h1 className="text-4xl md:text-6xl font-extrabold mb-4" style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.2)' }}>
                    Réussissez votre épreuve d'anglais
                </h1>
                <p className="text-lg md:text-xl text-brand-blue-light mb-8 max-w-2xl mx-auto">
                    Preps est la nouvelle plateforme intelligente conçue pour vous aider à maîtriser l'anglais et à exceller à l'examen d'État. Apprenez avec Léo, notre mascotte, et suivez un parcours personnalisé.
                </p>
                <div className="space-y-4">
                    <Button 
                        onClick={onGetStarted} 
                        variant="primary" 
                        className="w-full max-w-xs mx-auto text-xl py-4 bg-brand-yellow-light text-brand-blue-dark border-brand-yellow-dark shadow-lg hover:bg-brand-yellow"
                    >
                        Commencer l'aventure
                    </Button>
                    <Button 
                        onClick={onLoginClick} 
                        variant="secondary" 
                        className="w-full max-w-xs mx-auto bg-transparent border-2 border-brand-blue-light text-brand-blue-light"
                    >
                        J'ai déjà un compte
                    </Button>
                </div>
            </div>

            {/* Features Section */}
            <div className="max-w-5xl mx-auto mt-20">
                <h2 className="text-3xl font-bold mb-8">Une méthode pensée pour votre succès</h2>
                <div className="grid md:grid-cols-3 gap-8">
                    <FeatureCard icon={<BookOpenIcon className="w-8 h-8"/>} title="Pédagogie Active">
                        Nous enseignons d'abord les concepts avec des cartes simples, puis vous pratiquez avec des exercices ciblés. Pas de pièges, juste un apprentissage efficace.
                    </FeatureCard>
                    <FeatureCard icon={<ChartBarIcon className="w-8 h-8"/>} title="Parcours Structuré">
                        Progressez à travers des niveaux clairs (A1, A2, B1) qui vous préparent pas à pas pour les exigences de l'examen final.
                    </FeatureCard>
                    <FeatureCard icon={<StarIcon className="w-8 h-8"/>} title="Certification Finale">
                        Atteignez la fin du parcours et débloquez notre test de certification (fonctionnalité Super Preps) pour valider vos compétences et être prêt pour le jour J.
                    </FeatureCard>
                </div>
            </div>
        </div>
    </div>
  );
};

export default LandingPage;