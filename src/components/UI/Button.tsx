import React from 'react';
import { cn } from '@/utils/cn';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'ghostRed' | 'destructive' | 'inno';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...props
}) => {
  const baseClasses = "inline-flex items-center justify-center rounded-xl font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50";
  
  const variants = {
    primary: "bg-blue-600 text-white border border-blue-600 hover:bg-blue-700 shadow-lg hover:shadow-xl transform hover:scale-105",
    secondary: "bg-blue-100 text-blue-900 hover:bg-blue-200 border border-blue-200",
    outline: "border border-blue-300 bg-white text-blue-700 hover:bg-blue-50",
    ghost: "text-blue-700 hover:bg-blue-100 border border-blue-300",
    ghostRed: "text-red-700 hover:bg-red-100 border border-blue-300",
    destructive: "bg-red-600 text-white hover:bg-red-700 shadow-lg hover:shadow-xl",
    inno: "inline-flex justify-center items-center gap-1.5 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-[0_0_0_4px_rgba(23,92,211,1),0_0_0_2px_rgba(255,255,255,1),0_1px_2px_0_rgba(10,13,18,0.05),inset_0_-2px_0_0_rgba(10,13,18,0.05),inset_0_0_0_1px_rgba(10,13,18,0.18)] ring-2 ring-blue-700 ring-offset-2 ring-offset-white outline outline-2 outline-offset-[-2px] outline-white/10",
  };
  
  const sizes = {
    sm: "h-8 px-3 text-sm rounded-lg",
    md: "h-10 px-4 py-2 rounded-xl",
    lg: "h-12 px-6 text-lg rounded-xl",
  };

  return (
    <button
      className={cn(
        baseClasses,
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
