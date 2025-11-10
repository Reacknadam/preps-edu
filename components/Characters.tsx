
import React from 'react';
import { MascotState } from '../types';

interface LeoTheLeopardProps {
  state: MascotState;
  className?: string;
}

export const LeoTheLeopard: React.FC<LeoTheLeopardProps> = ({ state, className }) => {
  const baseClasses = "w-40 h-auto transition-transform duration-300 ease-in-out";
  const sadTransform = "transform -rotate-6 scale-95";
  const happyTransform = "transform rotate-6 scale-105";

  let transformClass = "";
  if (state === 'sad') transformClass = sadTransform;
  if (state === 'happy') transformClass = happyTransform;
  
  return (
    <div className={`${baseClasses} ${transformClass} ${className}`}>
      <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="leoGradient" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
            <stop offset="0%" style={{ stopColor: '#6ea8ff' }} />
            <stop offset="100%" style={{ stopColor: '#0066ff' }} />
          </radialGradient>
        </defs>

        {/* Body */}
        <path d="M 20 90 C 5 70, 5 40, 25 20 C 45 0, 75 0, 90 25 C 105 50, 100 80, 80 95 C 60 105, 40 105, 20 90 Z" fill="url(#leoGradient)" />
        
        {/* Inner ear */}
        <path d="M 28 25 C 32 18, 40 20, 42 28 Z" fill="#0047b3" />
        <path d="M 72 25 C 68 18, 60 20, 58 28 Z" fill="#0047b3" />

        {/* Muzzle */}
        <path d="M 35 75 C 30 65, 40 55, 50 58 C 60 55, 70 65, 65 75 C 60 85, 40 85, 35 75 Z" fill="#e0f2fe" />
        
        {/* Nose */}
        <polygon points="46,65 54,65 50,72" fill="#1a202c" />

        {/* Eyes */}
        <circle cx="38" cy="45" r="7" fill="white" />
        <circle cx="62" cy="45" r="7" fill="white" />
        <circle cx="38" cy="45" r="4" fill="#1a202c" />
        <circle cx="62" cy="45" r="4" fill="#1a202c" />
        
        {/* Mouth and expression */}
        {state === 'default' && (
            <path d="M 42 75 Q 50 80, 58 75" stroke="#1a202c" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        )}
        {state === 'happy' && (
           <>
            <path d="M 40 73 Q 50 85, 60 73" stroke="#1a202c" strokeWidth="1.5" fill="none" strokeLinecap="round" />
            <path d="M 30 40 Q 38 35, 46 40" stroke="#1a202c" strokeWidth="1.5" fill="none" strokeLinecap="round" />
            <path d="M 70 40 Q 62 35, 54 40" stroke="#1a202c" strokeWidth="1.5" fill="none" strokeLinecap="round" />
           </>
        )}
        {state === 'sad' && (
            <>
              <path d="M 42 80 Q 50 75, 58 80" stroke="#1a202c" strokeWidth="1.5" fill="none" strokeLinecap="round" />
              <path d="M 30 48 Q 38 53, 46 48" stroke="#1a202c" strokeWidth="1.5" fill="none" strokeLinecap="round" />
              <path d="M 70 48 Q 62 53, 54 48" stroke="#1a202c" strokeWidth="1.5" fill="none" strokeLinecap="round" />
            </>
        )}

        {/* Spots */}
        <circle cx="80" cy="40" r="5" fill="#0047b3" />
        <circle cx="75" cy="65" r="7" fill="#0047b3" />
        <circle cx="25" cy="60" r="6" fill="#0047b3" />
        <circle cx="88" cy="80" r="4" fill="#0047b3" />
        <circle cx="18" cy="35" r="3" fill="#0047b3" />

      </svg>
    </div>
  );
};
