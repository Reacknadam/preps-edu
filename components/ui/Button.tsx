
import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'correct' | 'incorrect';
  children: React.ReactNode;
}

const Button: React.FC<ButtonProps> = ({ variant = 'primary', children, className = '', ...props }) => {
  const baseClasses = 'font-bold rounded-lg px-4 py-2 text-center transition-all flex items-center justify-center gap-2';
  
  const variantClasses = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700 shadow-md hover:shadow-lg',
    secondary: 'bg-white text-blue-700 border border-blue-600 hover:bg-blue-50 shadow-sm',
    correct: 'bg-green-500 text-white hover:bg-green-600',
    incorrect: 'bg-red-500 text-white hover:bg-red-600',
  };

  return (
    <button 
      className={`${baseClasses} ${variantClasses[variant]} ${className}`} 
      {...props}
    >
      {children}
    </button>
  );
};

export { Button };
export default Button;
