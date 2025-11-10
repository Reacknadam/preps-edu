import React from 'react';
import { CheckCircle, ShieldCheck } from 'lucide-react';
import Button from './ui/Button';

const features = [
  "Accès illimité aux modules de préparation agréés",
  "Plan d'apprentissage personnalisé par IA",
  "Simulateur d'examen oral et écrit",
  "Atelier d'écriture avec corrections IA",
  "Accès prioritaire à la certification de niveau",
];

export const SubscriptionPlans: React.FC<{ onSubscribe: () => void }> = ({ onSubscribe }) => {
  return (
    <div className="max-w-4xl mx-auto py-12 px-4 font-sans bg-brand-gray-100">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-display font-bold text-brand-blue-dark mb-4">
          Activation de votre Accès au Programme National
        </h1>
        <p className="text-xl text-brand-gray-700">
          Votre Pass Réussite est la clé pour débloquer l'intégralité des modules de préparation et les outils d'entraînement par IA.
        </p>
      </div>

      <div className="flex justify-center">
        <div className="bg-brand-blue text-white rounded-xl shadow-2xl overflow-hidden border-2 border-brand-gold w-full max-w-lg transform hover:scale-[1.02] transition-transform duration-300">
          <div className="p-8">
            <div className="text-center mb-6">
               <span className="inline-block bg-brand-gold text-brand-blue-dark text-sm font-bold px-4 py-1 rounded-full mb-4">
                VALIDITÉ 2025-2026
              </span>
              <h2 className="text-3xl font-display font-bold mb-2">Pass Réussite</h2>
              <p className="text-brand-blue-light">Accès complet à la plateforme officielle</p>
            </div>
            
            <div className="text-center my-8">
              <span className="text-5xl font-bold">5,000 CDF</span>
              <p className="text-brand-blue-light mt-2">Contribution unique pour l'année scolaire</p>
            </div>

            <ul className="space-y-4 mb-10">
              {features.map((feature, index) => (
                <li key={index} className="flex items-start">
                  <CheckCircle className="w-6 h-6 text-brand-gold mr-3 flex-shrink-0 mt-1" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>

            <Button 
              onClick={onSubscribe}
              className="w-full bg-brand-gold text-brand-blue-dark hover:bg-white text-lg font-bold py-4 border-b-4 border-brand-gold-dark"
            >
              Activer mon Pass et Commencer la Préparation
            </Button>
          </div>
        </div>
      </div>

      <div className="mt-16 bg-brand-blue-light/10 p-6 rounded-xl text-center border border-brand-blue-light/30">
        <h3 className="text-xl font-display font-semibold text-brand-blue-dark mb-2">Contribution au Fonds de Soutien pour l'Excellence Éducative</h3>
        <p className="text-brand-gray-700 max-w-3xl mx-auto">
          Votre contribution garantit la maintenance de la plateforme, le développement de nouveaux outils pédagogiques et assure un accès équitable à une préparation de haute qualité pour tous les finalistes.
        </p>
      </div>
    </div>
  );
};
