import React from 'react';
import Button from './ui/Button';
import { BookOpenIcon, ChartBarIcon, StarIcon, ShieldCheckIcon } from './ui/Icons'; // Ajout de ShieldCheckIcon

interface LandingPageProps {
  onLoginClick: () => void;
  onGetStarted: () => void;
}

const FeatureCard: React.FC<{ icon: React.ReactNode, title: string, children: React.ReactNode }> = ({ icon, title, children }) => (
    <div className="bg-brand-blue-dark/50 p-6 rounded-lg border border-brand-gold/30 text-left">
        <div className="flex items-center text-brand-gold mb-3">
            {icon}
            <h3 className="font-display font-bold text-xl ml-3">{title}</h3>
        </div>
        <p className="text-brand-blue-light font-sans">{children}</p>
    </div>
);


const LandingPage: React.FC<LandingPageProps> = ({ onLoginClick, onGetStarted }) => {
  return (
    <div className="min-h-screen bg-brand-blue text-brand-white font-sans overflow-y-auto">
        <header className="py-4 px-6 container mx-auto flex justify-between items-center">
            <div className="font-display text-2xl font-bold text-brand-gold">PROGRAMME PREPS</div>
            <Button
                onClick={onLoginClick}
                variant="secondary"
                className="bg-transparent border-2 border-brand-gold text-brand-gold hover:bg-brand-gold hover:text-brand-blue"
            >
                Accès Candidat
            </Button>
        </header>

        <div className="container mx-auto px-6 py-12 md:py-20 text-center">
            
            {/* Hero Section */}
            <div className="max-w-4xl mx-auto">
                {/* L'icône du bouclier remplace le léopard pour une image plus institutionnelle */}
                <ShieldCheckIcon className="mx-auto w-24 h-auto mb-6 text-brand-gold" />

                <h1 className="text-4xl md:text-6xl font-display font-extrabold mb-4 text-brand-gold" style={{ textShadow: '1px 1px 3px rgba(0,0,0,0.5)' }}>
                    Initiative Nationale pour la Réussite à l'Examen d'État
                </h1>
                <p className="text-lg md:text-xl text-brand-blue-light mb-8 max-w-3xl mx-auto">
                    La plateforme officielle de préparation à l'épreuve d'anglais. Propulsée par l'intelligence artificielle, cette initiative vise à garantir à chaque finaliste les outils nécessaires pour exceller.
                </p>
                <div className="space-y-4">
                    <Button 
                        onClick={onGetStarted} 
                        variant="primary" 
                        className="w-full max-w-md mx-auto text-xl py-4 bg-brand-gold text-brand-blue-dark border-b-4 border-brand-gold-dark shadow-lg hover:bg-brand-gold/90"
                    >
                        Activer mon Pass Réussite 2026
                    </Button>
                </div>
            </div>

            {/* Features Section */}
            <div className="max-w-6xl mx-auto mt-20 md:mt-28">
                <h2 className="text-3xl font-display font-bold mb-10">Une Préparation d'Excellence, Agréée et Structurée</h2>
                <div className="grid md:grid-cols-3 gap-8">
                    <FeatureCard icon={<BookOpenIcon className="w-8 h-8"/>} title="Programme Conforme">
                        Un parcours pédagogique rigoureusement aligné sur le programme national, validé par des experts en éducation pour une préparation ciblée et efficace.
                    </FeatureCard>
                    <FeatureCard icon={<ChartBarIcon className="w-8 h-8"/>} title="Suivi par l'IA">
                        Bénéficiez d'une évaluation initiale et d'un suivi continu par notre intelligence artificielle qui adapte le parcours à vos besoins spécifiques pour combler vos lacunes.
                    </FeatureCard>
                    <FeatureCard icon={<StarIcon className="w-8 h-8"/>} title="Certification Agréée">
                        À l'issue de votre préparation, obtenez une certification de niveau qui atteste de votre maîtrise de la langue, un atout majeur pour votre avenir académique et professionnel.
                    </FeatureCard>
                </div>
            </div>

            <footer className="text-center text-sm text-brand-blue-light mt-20 md:mt-28">
                <p>&copy; 2025 Programme National de Soutien Linguistique. Tous droits réservés.</p>
                <p>Une initiative en partenariat avec le Ministère de l'Éducation (fictif).</p>
            </footer>
        </div>
    </div>
  );
};

export default LandingPage;