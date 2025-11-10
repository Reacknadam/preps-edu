import React from 'react';
import Button from './ui/Button';
import { LeoTheLeopard } from './Characters';
import { HeartIcon } from './ui/Icons';

interface RefillLivesModalProps {
  onGoPremium: () => void;
  onClose: () => void;
}

const RefillLivesModal: React.FC<RefillLivesModalProps> = ({ onGoPremium, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 text-center transform transition-all duration-300 scale-95 animate-modal-enter">
        <LeoTheLeopard state="sad" className="mx-auto w-32" />
        <h2 className="text-3xl font-extrabold text-brand-gray-800 mt-4">
          Vous n'avez plus de vies !
        </h2>
        <p className="text-brand-gray-600 my-4">
            Passez à Super Preps pour obtenir des vies illimitées et ne jamais interrompre votre apprentissage.
        </p>
        
        <div className="mt-6 space-y-3">
          <Button 
            onClick={onGoPremium} 
            className="w-full text-lg py-3 bg-purple-500 border-purple-700 flex items-center justify-center"
          >
            <HeartIcon className="w-6 h-6 mr-2"/>
            Vies Illimitées
          </Button>
          <Button onClick={onClose} variant="secondary" className="w-full">
            Non merci
          </Button>
        </div>
      </div>
      <style>{`
        @keyframes modal-enter {
          from { opacity: 0; transform: scale(0.9); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-modal-enter {
          animation: modal-enter 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default RefillLivesModal;