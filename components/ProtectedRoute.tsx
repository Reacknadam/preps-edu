import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase/firestore';
import PaymentRequired from './PaymentRequired';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requirePayment?: boolean;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  requirePayment = false 
}) => {
  const { user, loading } = useAuth();
  const [hasPaid, setHasPaid] = React.useState<boolean | null>(null);
  const [checkingPayment, setCheckingPayment] = React.useState(true);
  const location = useLocation();

  React.useEffect(() => {
    const checkPaymentStatus = async () => {
      if (!user || !requirePayment) {
        setCheckingPayment(false);
        return;
      }

      try {
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          const userData = userDoc.data();
          setHasPaid(!!userData?.hasPaidAccess);
        } else {
          setHasPaid(false);
        }
      } catch (error) {
        console.error('Error checking payment status:', error);
        setHasPaid(false);
      } finally {
        setCheckingPayment(false);
      }
    };

    checkPaymentStatus();
  }, [user, requirePayment]);

  if (loading || (requirePayment && checkingPayment)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requirePayment && !hasPaid) {
    return <PaymentRequired />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
