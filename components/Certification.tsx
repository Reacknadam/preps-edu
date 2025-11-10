import React, { useState, useEffect } from 'react';
import Button from './ui/Button';
import { LeoTheLeopard } from './Characters';
import { CertificateIcon, StarIcon } from './ui/Icons';
import { User } from '../types';

interface CertificationProps {
  isPremium: boolean;
  onPurchaseCertificate: () => void;
  onGoPremium: () => void;
}

const Certification: React.FC<CertificationProps> = ({ isPremium, onPurchaseCertificate, onGoPremium }) => {
  const [requestSent, setRequestSent] = useState(false); // This would typically be fetched from user data

  const handlePurchase = () => {
    // We don't set requestSent here. The UI will update once the payment is confirmed
    // and the user data is refetched from Firestore, where a 'certificateRequest' field would exist.
    onPurchaseCertificate();
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-brand-gray-100 p-4">
      <div className="w-full max-w-2xl mx-auto text-center bg-white rounded-2xl shadow-lg p-8">
        <CertificateIcon className="w-24 h-24 mx-auto text-brand-yellow" />
        <h1 className="text-4xl font-extrabold text-brand-gray-800 mt-4 mb-2">Test de Certification Preps</h1>
        <p className="text-lg text-brand-gray-600 mb-8">
          Validez vos compétences et prouvez votre préparation pour l'épreuve d'anglais.
        </p>

        <div className="bg-brand-gray-100 p-6 rounded-lg text-left space-y-3 mb-8">
            <p>✅ Évalue votre compréhension écrite et orale.</p>
            <p>✅ Simule les conditions de l'examen final.</p>
            <p>✅ Recevez un certificat numérique à la réussite.</p>
        </div>

        {isPremium ? (
          requestSent ? (
             <div>
                <p className="text-green-600 font-semibold mb-4">Votre demande de certification a été envoyée !</p>
                <p className="text-brand-gray-600">Nous la traitons et vous contacterons bientôt.</p>
             </div>
          ) : (
            <div>
              <p className="text-brand-gray-700 font-semibold mb-1">Prêt à valider vos compétences ?</p>
              <p className="text-brand-gray-500 mb-4 text-sm">Un paiement unique de 5000 FC est requis.</p>
              <Button onClick={handlePurchase} className="max-w-xs mx-auto py-4 text-xl">
                Payer pour le certificat
              </Button>
            </div>
          )
        ) : (
          <div>
            <p className="font-semibold text-purple-700 mb-4 flex items-center justify-center">
                <StarIcon className="w-6 h-6 mr-2"/>Cette fonctionnalité est réservée aux membres Super Preps.
            </p>
            <Button onClick={onGoPremium} className="max-w-xs mx-auto py-4 text-xl bg-purple-500 border-purple-700">
                Devenir Super Preps
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Certification;