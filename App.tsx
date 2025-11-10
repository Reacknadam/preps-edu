import React, { useState, useEffect, useCallback } from 'react';
import { View, User, LessonNode, PaymentRequest } from './types';
import { onAuthStateChangedListener, signOutUser } from './firebase/auth';
import { 
  createUserProfile, 
  getUserData, 
  updateUserData, 
  updateUserSubscription, 
  updateUserProgress,
  logPayment,
  createCertificateRequest
} from './firebase/firestore';

import LandingPage from './components/LandingPage';
import LearningPath from './components/LearningPath';
import LessonSession from './components/LessonSession';
import PaymentModal from './components/PaymentModal';
import Login from './components/Login';
import SideNav from './components/SideNav';
import Leaderboard from './components/Leaderboard';
import Onboarding from './components/Onboarding';
import Certification from './components/Certification';
import RefillLivesModal from './components/RefillLivesModal';
import { ChatAI } from './components/ChatAI'; // ✅ Utilise useAuth() en interne
import { SubscriptionPlans } from './components/SubscriptionPlans';
import { AnnouncementBanner } from './components/AnnouncementBanner';
import PronunciationCoach from './components/PronunciationCoach';
import ConversationSimulator from './components/ConversationSimulator';
import WritingWorkshop from './components/WritingWorkshop';
import ExerciseGenerator from './components/ExerciseGenerator';
import VocabularyTrainer from './components/VocabularyTrainer';
import ExamSimulator from './components/ExamSimulator';
import ContextualTranslator from './components/ContextualTranslator';
import ProgressReport from './components/ProgressReport';
import Forum from './components/Forum';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [authState, setAuthState] = useState<'loading' | 'authenticated' | 'unauthenticated'>('loading');
  const [view, setView] = useState<View>('landing');
  const [currentLesson, setCurrentLesson] = useState<LessonNode | null>(null);
  const [paymentRequest, setPaymentRequest] = useState<PaymentRequest | null>(null);
  const [showRefillLivesModal, setShowRefillLivesModal] = useState(false);

  const calculateStreak = (lastLessonDate: User['lastLessonCompletedAt']) => {
    if (!lastLessonDate) return 0;
    const today = new Date();
    const lastDate = new Date(lastLessonDate.seconds * 1000);
    today.setHours(0, 0, 0, 0);
    lastDate.setHours(0, 0, 0, 0);
    const diffTime = today.getTime() - lastDate.getTime();
    const diffDays = diffTime / (1000 * 60 * 60 * 24);
    if (diffDays <= 1) return user?.streak || 1;
    return 0;
  };

import { generateLearningPath } from './services/learningPathGenerator';
// ... autres imports

// ... dans le composant App

  const fetchUserData = useCallback(async (firebaseUser: any) => {
    let userData = await getUserData(firebaseUser.uid);
    if (!userData) {
      await createUserProfile(firebaseUser);
      userData = await getUserData(firebaseUser.uid);
      // C'est un nouvel utilisateur, il passera par l'onboarding.
      // Le parcours sera généré à la fin de l'onboarding.
      setView('onboarding');
    } else {
      // Si l'utilisateur existe mais n'a pas de parcours, on en génère un.
      if (!userData.learningPath || userData.learningPath.length === 0) {
        const path = await generateLearningPath(userData.learningLevel || 'beginner');
        await updateUserData(firebaseUser.uid, { learningPath: path });
        userData.learningPath = path;
      }

      const streak = calculateStreak(userData.lastLessonCompletedAt);
      if (streak !== userData.streak) {
        await updateUserData(firebaseUser.uid, { streak });
        userData.streak = streak;
      }
      setView('path');
    }
    setUser(userData);
    setAuthState('authenticated');
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChangedListener(async (firebaseUser) => {
      if (firebaseUser) {
        await fetchUserData(firebaseUser);
      } else {
        setUser(null);
        setAuthState('unauthenticated');
        setView('landing');
      }
    });
    return unsubscribe;
  }, [fetchUserData]);

  // --- Gestion du retour de paiement PawaPay ---
  useEffect(() => {
    const handlePaymentReturn = async () => {
      const url = new URL(window.location.href);
      if (url.pathname !== '/payment-return') return;

      const status = url.searchParams.get('payment_status') || url.searchParams.get('status');
      const type = (url.searchParams.get('type') as PaymentRequest['type']) || null;
      const depositId = url.searchParams.get('depositId');

      if (
        status &&
        ['SUCCESSFUL', 'SUCCESS'].includes(status.toUpperCase()) &&
        type &&
        depositId &&
        user
      ) {
        setAuthState('loading');
        try {
          if (type === 'subscription') {
            await updateUserSubscription(user.uid);
            await logPayment(user.uid, depositId, { type: 'subscription', amount: 3000, currency: 'CDF' });
          } else if (type === 'certification') {
            await createCertificateRequest(user.uid, user.displayName || 'Unknown User');
            await logPayment(user.uid, depositId, { type: 'certification', amount: 5000, currency: 'CDF' });
          }
          await fetchUserData({ uid: user.uid });
        } catch (error) {
          console.error('Erreur après paiement:', error);
        }
      }

      window.history.replaceState({}, document.title, '/path');
    };

    if (user) {
      handlePaymentReturn();
    }
  }, [user, fetchUserData]);

  const handleNavigate = (newView: View) => {
    setView(newView);
  };
  
  const handleSignOut = async () => {
    await signOutUser();
  };

  const handleStartLesson = (lesson: LessonNode) => {
    if (user && user.lives <= 0 && !user.isPremium) {
      setShowRefillLivesModal(true);
      return;
    }

    if (lesson.type === 'certification') {
      if (!user?.isPremium) {
        setView('subscription');
      } else {
        setView('certification');
      }
      return;
    }

    if (lesson.isPremium && !user?.isPremium) {
      setView('subscription');
    } else {
      setCurrentLesson(lesson);
      setView('lesson');
    }
  };

  const handleLessonComplete = async (lessonId: string, xpGained: number, livesLeft: number) => {
    if (user) {
      await updateUserProgress(user.uid, lessonId, xpGained, livesLeft);
      await fetchUserData({ uid: user.uid });
    }
    setView('path');
    setCurrentLesson(null);
  };

  const handleQuitLesson = async (livesLeft: number) => {
    if (user) {
      await updateUserData(user.uid, { lives: livesLeft });
      setUser({ ...user, lives: livesLeft });
    }
    setView('path');
    setCurrentLesson(null);
  };
  
  const handleOnboardingComplete = async (level: User['learningLevel']) => {
    if (user) {
      setAuthState('loading');
      const path = await generateLearningPath(level);
      await updateUserData(user.uid, { learningLevel: level, learningPath: path });
      const updatedUser = { ...user, learningLevel: level, learningPath: path };
      setUser(updatedUser);
      // Après l'onboarding, on envoie l'utilisateur vers la page de souscription
      // comme le requiert le nouveau flux de monétisation stricte.
      setView('subscription');
      setAuthState('authenticated');
    }
  };

  const handlePurchaseCertificate = () => {
    setPaymentRequest({ type: 'certification', amount: 5000, currency: 'CDF', description: 'Achat de Certification' });
  };

  const handleSubscribe = () => {
    if (!user) {
      setView('login');
      return;
    }
    
    setPaymentRequest({
      amount: 5000,
      currency: 'CDF',
      type: 'subscription',
      userId: user.uid,
      userName: user.displayName || 'Utilisateur',
      email: user.email || undefined,
      metadata: {
        description: 'Abonnement Premium - Préparation à l\'Examen d\'État 2026',
        features: JSON.stringify([
          'Accès complet au chat IA',
          'Corrections détaillées',
          'Sujets d\'examen',
          'Simulateurs',
          'Support prioritaire'
        ])
      }
    });
  };

  const isPremium = user?.isPremium === true;

  const renderView = () => {
    if (authState === 'loading') {
      return (
        <div className="flex items-center justify-center min-h-screen bg-brand-blue">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand-gold"></div>
        </div>
      );
    }

    if (user) {
      // --- Logique du Mur de Paiement Infranchissable ---
      // Si l'utilisateur n'est pas premium, la seule vue autorisée est la page d'abonnement.
      if (!user.isPremium && view !== 'subscription') {
        // Redirige de force vers la page d'abonnement.
        setView('subscription');
      }

      return (
        <div className="flex h-screen overflow-hidden">
          <SideNav 
            user={user} 
            onSignOut={handleSignOut} 
            currentView={view}
            onViewChange={setView}
            onRefillLives={() => setShowRefillLivesModal(true)}
            hasPremium={isPremium}
          />
          <main className="flex-1 overflow-y-auto bg-brand-gray-100 p-4 md:p-8">
            {/* Si l'utilisateur est premium, il voit le contenu normal */}
            {isPremium && view === 'path' && (
              <LearningPath 
                user={user} 
                onLessonSelect={handleStartLesson} 
                onViewChange={setView} 
                hasPremium={isPremium}
                onUpgradeRequired={() => setView('subscription')} // Gardé par sécurité
              />
            )}
            {isPremium && view === 'lesson' && currentLesson && (
              <LessonSession 
                lesson={currentLesson} 
                onComplete={handleLessonComplete} 
                onBack={() => setView('path')} 
                hasPremium={isPremium}
                onUpgradeRequired={() => setView('subscription')} // Gardé par sécurité
              />
            )}
            {isPremium && view === 'leaderboard' && <Leaderboard />}
            {isPremium && view === 'certification' && (
              <Certification 
                user={user} 
                onStartPayment={handlePurchaseCertificate}
                hasPremium={isPremium}
              />
            )}
            {isPremium && view === 'chat' && (
              <div className="max-w-4xl mx-auto h-[calc(100vh-200px)]">
                <ChatAI onUpgradeRequired={() => setView('subscription')} />
              </div>
            )}
            {isPremium && view === 'pronunciation' && (
              <PronunciationCoach />
            )}
            {isPremium && view === 'simulator' && (
              <ConversationSimulator />
            )}
            {isPremium && view === 'writing' && (
              <WritingWorkshop />
            )}
            {isPremium && view === 'exercise' && (
              <ExerciseGenerator />
            )}
            {isPremium && view === 'vocabulary' && (
              <VocabularyTrainer />
            )}
            {isPremium && view === 'exam' && (
              <ExamSimulator />
            )}
            {isPremium && view === 'translator' && (
              <ContextualTranslator />
            )}
            {isPremium && view === 'report' && user && (
              <ProgressReport user={user} />
            )}
            {isPremium && view === 'forum' && (
              <Forum />
            )}

            {/* La page d'abonnement est toujours accessible */}
            {view === 'subscription' && (
              <SubscriptionPlans onSubscribe={handleSubscribe} />
            )}

            {/* Affiche un message si un non-premium essaie d'accéder à une autre page (maintenu par setView) */}
            {!isPremium && view !== 'subscription' && (
               <div className="text-center p-10">
                 <h2 className="text-2xl font-bold">Accès Réservé</h2>
                 <p>Veuillez activer votre Pass Réussite pour accéder à cette section.</p>
               </div>
            )}
          </main>
        </div>
      );
    } else {
      return (
        <div className="min-h-screen">
          {view === 'landing' && (
            <LandingPage 
              onLoginClick={() => setView('login')} 
              onGetStarted={() => setView('subscription')}
            />
          )}
          {view === 'login' && (
            <Login 
              onLoginSuccess={async (firebaseUser) => {
                const userData = await getUserData(firebaseUser.uid);
                if (userData) {
                  setUser(userData);
                  setAuthState('authenticated');
                  setView('path');
                }
              }} 
              onBack={() => setView('landing')} 
            />
          )}
          {view === 'subscription' && (
            <div className="py-12">
              <SubscriptionPlans onSubscribe={() => setView('login')} />
            </div>
          )}
        </div>
      );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {renderView()}
      {user && view === 'onboarding' && (
        <Onboarding 
          user={user} 
          onComplete={async (userData) => {
            setUser(userData);
            setView('subscription');
          }} 
        />
      )}

      {paymentRequest && (
        <PaymentModal 
          request={paymentRequest} 
          onClose={() => setPaymentRequest(null)}
        />
      )}

      {showRefillLivesModal && (
        <RefillLivesModal 
          onClose={() => setShowRefillLivesModal(false)} 
          onPurchase={handlePurchaseCertificate}
        />
      )}
    </div>
  );
};

export default App;