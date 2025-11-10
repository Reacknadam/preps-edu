import React from 'react';
import { CheckCircle } from 'lucide-react';
import Button from './ui/Button';

const features = [
  'Accès complet au chat avec l\'IA',
  'Corrections détaillées de vos réponses',
  'Simulateurs d\'examen',
  'Suivi de progression',
  'Support prioritaire',
];

export const SubscriptionPlans: React.FC<{ onSubscribe: () => void }> = ({ onSubscribe }) => {
  return (
    <div className="max-w-4xl mx-auto py-12 px-4">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Préparez-vous à l'Examen d'État 2026</h1>
        <p className="text-xl text-gray-600">
          Accédez à toutes les fonctionnalités premium pour réussir votre épreuve d'anglais
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="bg-white rounded-xl shadow-md overflow-hidden border-2 border-gray-200">
          <div className="p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Gratuit</h2>
            <p className="text-gray-500 mb-6">Découvrez les fonctionnalités de base</p>
            
            <div className="mb-8">
              <span className="text-4xl font-bold text-gray-900">0 CDF</span>
              <span className="text-gray-500"> / toujours</span>
            </div>

            <ul className="space-y-3 mb-8">
              {features.slice(0, 2).map((feature, index) => (
                <li key={index} className="flex items-center text-gray-600">
                  <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
                  {feature}
                </li>
              ))}
              {features.slice(2).map((feature, index) => (
                <li key={index + 2} className="flex items-center text-gray-400">
                  <CheckCircle className="w-5 h-5 text-gray-300 mr-2" />
                  <span className="line-through">{feature}</span>
                </li>
              ))}
            </ul>

            <Button 
              variant="secondary" 
              className="w-full"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            >
              Plan actuel
            </Button>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl shadow-lg overflow-hidden text-white transform hover:scale-[1.02] transition-transform duration-300">
          <div className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-2xl font-bold mb-2">Premium</h2>
                <p className="text-blue-100">Accès complet à toutes les fonctionnalités</p>
              </div>
              <div className="bg-yellow-400 text-yellow-900 text-xs font-bold px-3 py-1 rounded-full">
                POPULAIRE
              </div>
            </div>
            
            <div className="my-6">
              <span className="text-4xl font-bold">5 000 CDF</span>
              <span className="text-blue-200"> / mois</span>
              <p className="text-sm text-blue-100 mt-1">Sans engagement, annulation à tout moment</p>
            </div>

            <ul className="space-y-3 mb-8">
              {features.map((feature, index) => (
                <li key={index} className="flex items-center">
                  <CheckCircle className="w-5 h-5 text-green-300 mr-2" />
                  {feature}
                </li>
              ))}
            </ul>

            <Button 
              onClick={onSubscribe}
              className="w-full bg-white text-blue-700 hover:bg-blue-50 text-lg py-3"
            >
              S'abonner maintenant
            </Button>
          </div>
        </div>
      </div>

      <div className="mt-12 bg-blue-50 p-6 rounded-xl text-center">
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Soutien à l'éducation en RDC</h3>
        <p className="text-gray-600 max-w-2xl mx-auto">
          En vous abonnant, vous soutenez le développement de ressources éducatives de qualité pour les élèves de la République Démocratique du Congo.
        </p>
      </div>
    </div>
  );
};
