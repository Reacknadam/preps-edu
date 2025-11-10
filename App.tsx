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

  const fetchUserData = useCallback(async (firebaseUser: any) => {
    let userData = await getUserData(firebaseUser.uid);
    if (!userData) {
      await createUserProfile(firebaseUser);
      userData = await getUserData(firebaseUser.uid);
      setView('onboarding');
    } else {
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
      await updateUserData(user.uid, { learningLevel: level });
      setUser({ ...user, learningLevel: level });
      setView('path');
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
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      );
    }

    if (user) {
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
          <main className="flex-1 overflow-y-auto bg-gray-50 p-4 md:p-8">
            {/* Bannière d'annonce */}
            {!isPremium && view !== 'subscription' && (
              <AnnouncementBanner onSubscribe={() => setView('subscription')} />
            )}

            {view === 'path' && (
              <LearningPath 
                user={user} 
                onLessonSelect={handleStartLesson} 
                onViewChange={setView} 
                hasPremium={isPremium}
                onUpgradeRequired={() => setView('subscription')}
              />
            )}
            {view === 'lesson' && currentLesson && (
              <LessonSession 
                lesson={currentLesson} 
                onComplete={handleLessonComplete} 
                onBack={() => setView('path')} 
                hasPremium={isPremium}
                onUpgradeRequired={() => setView('subscription')}
              />
            )}
            {view === 'leaderboard' && <Leaderboard />}
            {view === 'certification' && (
              <Certification 
                user={user} 
                onStartPayment={handlePurchaseCertificate}
                hasPremium={isPremium}
              />
            )}
            {view === 'chat' && (
              <div className="max-w-4xl mx-auto h-[calc(100vh-200px)]">
                {/* ✅ Plus de prop `user` — ChatAI utilise useAuth() */}
                <ChatAI onUpgradeRequired={() => setView('subscription')} />
              </div>
            )}
            {view === 'subscription' && (
              <SubscriptionPlans onSubscribe={handleSubscribe} />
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