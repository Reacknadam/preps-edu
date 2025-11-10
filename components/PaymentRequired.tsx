import React from 'react';
import { useNavigate } from 'react-router-dom';
import { createPayment } from '../services/paymentService';
import { useAuth } from '../contexts/AuthContext';
import { CheckCircle } from 'lucide-react';

const PaymentRequired: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isProcessing, setIsProcessing] = React.useState(false);

  const handlePayment = async () => {
    if (!user) return;
    
    setIsProcessing(true);
    try {
      const paymentRequest = {
        amount: 5000,
        currency: 'CDF',
        type: 'access' as const,
        userId: user.uid,
        userName: user.displayName || user.email?.split('@')[0] || 'Utilisateur',
        email: user.email || undefined,
      };
      
      await createPayment(paymentRequest);
      // La redirection sera gérée par le composant PaymentModal
    } catch (error) {
      console.error('Erreur lors du traitement du paiement:', error);
      alert('Une erreur est survenue lors du traitement de votre paiement.');
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-lg p-8 max-w-2xl w-full">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Accès Premium Requis</h1>
          <p className="text-xl text-gray-600">
            Pour accéder à toutes les fonctionnalités de l'application, un paiement unique de 5000 CDF est nécessaire.
          </p>
        </div>

        <div className="bg-blue-50 p-6 rounded-xl mb-8">
          <h2 className="text-2xl font-bold text-center text-blue-800 mb-4">Ce que vous obtenez :</h2>
          <ul className="space-y-3">
            <li className="flex items-start">
              <CheckCircle className="w-6 h-6 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
              <span>Accès complet à toutes les fonctionnalités de l'application</span>
            </li>
            <li className="flex items-start">
              <CheckCircle className="w-6 h-6 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
              <span>Support prioritaire pour toutes vos questions</span>
            </li>
            <li className="flex items-start">
              <CheckCircle className="w-6 h-6 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
              <span>Accès à vie sans frais récurrents</span>
            </li>
          </ul>
        </div>

        <div className="text-center">
          <button
            onClick={handlePayment}
            disabled={isProcessing}
            className={`px-8 py-3 rounded-lg text-white font-semibold text-lg ${
              isProcessing 
                ? 'bg-blue-400 cursor-not-allowed' 
                : 'bg-blue-600 hover:bg-blue-700'
            } transition-colors`}
          >
            {isProcessing ? 'Traitement en cours...' : 'Payer 5000 CDF'}
          </button>
          
          {!user && (
            <p className="mt-4 text-gray-600">
              Vous devez être connecté pour effectuer un paiement.{" "}
              <button 
                onClick={() => navigate('/login')}
                className="text-blue-600 hover:underline"
              >
                Se connecter
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default PaymentRequired;
