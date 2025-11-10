import { db } from '../firebase/firestore';
import { addDoc, collection, doc, setDoc, serverTimestamp } from 'firebase/firestore';

const WORKER_ROOT = 'https://yass-webhook.israelntalu328.workers.dev';

export interface PaymentRequest {
  amount: number;
  currency: string;
  type: 'subscription' | 'certification' | 'access';
  userId: string;
  userName: string;
  email?: string;
}

export const createPayment = async (request: PaymentRequest) => {
  try {
    const depositId = crypto.randomUUID();
    const returnUrl = `${window.location.origin}/payment-return`;
    
    // Enregistrer la transaction en attente
    const paymentDoc = {
      userId: request.userId,
      depositId,
      amount: request.amount,
      currency: request.currency,
      type: request.type,
      status: 'pending',
      createdAt: serverTimestamp(),
    };
    
    const paymentRef = await addDoc(collection(db, 'payments'), paymentDoc);
    
    // Rediriger vers la page de paiement
    const params = new URLSearchParams({
      depositId,
      amount: request.amount.toString(),
      currency: request.currency,
      type: request.type,
      returnUrl,
      paymentId: paymentRef.id,
      userId: request.userId
    });
    
    window.location.href = `${WORKER_ROOT}/payment-page?${params.toString()}`;
    
    return { success: true, paymentId: paymentRef.id };
  } catch (error) {
    console.error('Error creating payment:', error);
    return { success: false, error: 'Failed to process payment' };
  }
};

export const updatePaymentStatus = async (paymentId: string, status: 'success' | 'failed' | 'pending', data: any = {}) => {
  try {
    const paymentRef = doc(db, 'payments', paymentId);
    await setDoc(paymentRef, {
      status,
      updatedAt: serverTimestamp(),
      ...data
    }, { merge: true });
    
    // Mettre à jour le statut de l'utilisateur si le paiement est réussi
    if (status === 'success') {
      const userRef = doc(db, 'users', data.userId);
      const updateData: any = {
        updatedAt: serverTimestamp()
      };

      if (data.type === 'subscription') {
        updateData.isPremium = true;
        // Ne pas écraser premiumUntil s'il existe déjà
        if (!data.premiumUntil) {
          updateData.premiumUntil = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
        }
      } else if (data.type === 'access') {
        updateData.hasPaidAccess = true;
        updateData.accessGrantedAt = serverTimestamp();
      }
      
      await setDoc(userRef, updateData, { merge: true });
      console.log(`Statut ${data.type} mis à jour pour l'utilisateur:`, data.userId, updateData);
    }
    
    return { success: true };
  } catch (error) {
    console.error('Error updating payment status:', error);
    return { success: false, error: 'Failed to update payment status' };
  }
};
