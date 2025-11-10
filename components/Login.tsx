import React, { useState } from 'react';
import { signInWithGoogle, signInWithEmail, signUpWithEmail } from '../firebase/auth';
import Button from './ui/Button';
import { LeoTheLeopard } from './Characters';

interface LoginProps {
  onLoginSuccess: () => void;
}

const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSigningUp, setIsSigningUp] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    try {
      setLoading(true);
      await signInWithGoogle();
      // onLoginSuccess will be triggered by the onAuthStateChanged listener in App.tsx
    } catch (error) {
      console.error(error);
      setError("La connexion avec Google a échoué.");
      setLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
        if (isSigningUp) {
            await signUpWithEmail(email, password);
        } else {
            await signInWithEmail(email, password);
        }
    } catch (err: any) {
        setError("L'adresse e-mail ou le mot de passe est incorrect.");
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-brand-gray-100 p-4">
      <div className="w-full max-w-sm mx-auto">
        <LeoTheLeopard state="default" className="w-32 mx-auto" />
        <h1 className="text-3xl font-bold text-center text-brand-gray-800 mt-4 mb-8">
          {isSigningUp ? 'Créez votre compte' : 'Ravi de vous revoir !'}
        </h1>
        
        <div className="bg-white p-8 rounded-2xl shadow-lg">
          <form onSubmit={handleEmailAuth} className="space-y-4">
            <input 
              type="email" 
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-3 border border-brand-gray-300 rounded-lg focus:ring-2 focus:ring-brand-blue focus:outline-none"
              required
            />
            <input 
              type="password" 
              placeholder="Mot de passe"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-3 border border-brand-gray-300 rounded-lg focus:ring-2 focus:ring-brand-blue focus:outline-none"
              required
            />
            <Button type="submit" disabled={loading} className="w-full text-lg py-3">
              {loading ? '...' : (isSigningUp ? "S'inscrire" : 'Se connecter')}
            </Button>
          </form>

          {error && <p className="text-red-500 text-sm mt-4 text-center">{error}</p>}
          
          <div className="flex items-center my-6">
            <hr className="flex-grow border-t border-brand-gray-300" />
            <span className="px-4 text-brand-gray-500">OU</span>
            <hr className="flex-grow border-t border-brand-gray-300" />
          </div>

          <button 
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full flex items-center justify-center p-3 border border-brand-gray-300 rounded-lg hover:bg-brand-gray-100 transition-colors"
          >
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google icon" className="w-6 h-6 mr-3" />
            <span className="font-semibold text-brand-gray-700">Continuer avec Google</span>
          </button>
        </div>

        <p className="text-center mt-6">
          {isSigningUp ? 'Vous avez déjà un compte ?' : "Vous n'avez pas de compte ?"}
          <button onClick={() => { setIsSigningUp(!isSigningUp); setError(null); }} className="font-bold text-brand-blue ml-2 hover:underline">
            {isSigningUp ? 'Se connecter' : "S'inscrire"}
          </button>
        </p>
      </div>
    </div>
  );
};

export default Login;