import React, { createContext, useContext, useEffect, useState } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import { onAuthStateChangedListener } from '../firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase/firestore';

interface AuthContextType {
  user: FirebaseUser | null;
  loading: boolean;
  isPremium: boolean;
  userData: any;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  isPremium: false,
  userData: null,
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isPremium, setIsPremium] = useState(false);

  useEffect(() => {
    let unsubscribeUser: (() => void) | null = null;
    
    const unsubscribeAuth = onAuthStateChangedListener(async (user) => {
      setUser(user);
      
      if (user) {
        try {
          // Mettre en place un écouteur en temps réel sur le document utilisateur
          const userRef = doc(db, 'users', user.uid);
          
          // Vérifier d'abord si le document existe
          const userDoc = await getDoc(userRef);
          
          if (!userDoc.exists()) {
            // Créer un document utilisateur s'il n'existe pas
            const newUserData = {
              email: user.email,
              displayName: user.displayName || user.email?.split('@')[0],
              createdAt: serverTimestamp(),
              isPremium: false,
              premiumUntil: null,
              updatedAt: serverTimestamp()
            };
            await setDoc(userRef, newUserData);
            setUserData(newUserData);
            setIsPremium(false);
          }
          
          // Configurer l'écouteur en temps réel
          unsubscribeUser = onSnapshot(userRef, (doc) => {
            if (doc.exists()) {
              const userData = doc.data();
              console.log('Mise à jour des données utilisateur:', userData);
              setUserData(userData);
              
              // Mettre à jour le statut premium en fonction de isPremium
              const isPremiumValid = userData.isPremium === true;
              console.log('Mise à jour du statut premium:', isPremiumValid);
              setIsPremium(isPremiumValid);
            }
          });
          
        } catch (error) {
          console.error('Erreur lors de la gestion de l\'utilisateur:', error);
          setUserData(null);
          setIsPremium(false);
        }
      } else {
        // Utilisateur déconnecté
        setUserData(null);
        setIsPremium(false);
      }
      
      setLoading(false);
    });

    // Nettoyer les abonnements lors du démontage du composant
    return () => {
      unsubscribeAuth();
      if (unsubscribeUser) {
        unsubscribeUser();
      }
    };
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, isPremium, userData }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
