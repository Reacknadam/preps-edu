import React, { useEffect, useMemo } from 'react';
import { PaymentRequest } from '../types';

const WORKER_ROOT = 'https://yass-webhook.israelntalu328.workers.dev';

const generateDepositId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'dp_' + Math.random().toString(36).substring(2, 12) + Date.now().toString(36);
};

interface PaymentModalProps {
  request: PaymentRequest;
  onClose: () => void;
}

const PaymentModal: React.FC<PaymentModalProps> = ({ request, onClose }) => {
  const { amount, currency, type } = request;
  const depositId = useMemo(() => generateDepositId(), []);
  const returnUrl = `${window.location.origin}/payment-return`;

  const paymentUrl = `${WORKER_ROOT}/payment-page?amount=${encodeURIComponent(amount)}&currency=${encodeURIComponent(currency)}&depositId=${encodeURIComponent(depositId)}&returnUrl=${encodeURIComponent(returnUrl)}&type=${encodeURIComponent(type)}`;

  useEffect(() => {
    const url = new URL(window.location.href);
    if (
      url.pathname === '/payment-return' &&
      (url.searchParams.has('status') || url.searchParams.has('payment_status'))
    ) {
      setTimeout(onClose, 300);
    }
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 p-2 sm:p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl h-[85vh] flex flex-col overflow-hidden">
        <div className="p-4 border-b flex justify-between items-center">
          <h2 className="text-xl font-bold text-gray-800">Paiement sécurisé – PawaPay</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-900 text-2xl font-bold"
            aria-label="Fermer"
          >
            &times;
          </button>
        </div>
        <div className="flex-1 w-full">
          <iframe
            src={paymentUrl}
            className="w-full h-full border-0"
            title="PawaPay Checkout"
          />
        </div>
      </div>
    </div>
  );
};

export default PaymentModal;