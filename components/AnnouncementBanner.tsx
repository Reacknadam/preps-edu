import React from 'react';
import Button from './ui/Button';

export const AnnouncementBanner: React.FC<{ onSubscribe: () => void }> = ({ onSubscribe }) => {
  return (
    <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white p-6 rounded-xl shadow-lg mb-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex-1">
            <h2 className="text-2xl font-bold mb-2">Nouveauté 2026 : Épreuve d'Anglais à l'Examen d'État</h2>
            <p className="text-blue-100">
              Le Ministère de l'Éducation nationale et de la Nouvelle Citoyenneté de la RDC annonce l'introduction de l'épreuve orale d'anglais dès 2026.
            </p>
          </div>
          <Button 
            onClick={onSubscribe}
            className="bg-white text-blue-700 hover:bg-blue-50 whitespace-nowrap"
          >
            Accéder à la préparation
          </Button>
        </div>
      </div>
    </div>
  );
};
