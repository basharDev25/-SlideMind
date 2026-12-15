import React from 'react';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ className = '', size = 'md', showTagline = false }) => {
  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-12 h-12',
  };

  const textSizes = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl',
  };

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* Custom SlideMind Icon: Presentation Frame + AI Spark Node */}
      <div className={`relative flex items-center justify-center ${iconSizes[size]} rounded-xl bg-gradient-to-br from-indigo-600 via-blue-600 to-emerald-500 p-0.5 shadow-md shadow-indigo-500/20`}>
        <div className="w-full h-full bg-slate-900 rounded-[10px] flex items-center justify-center overflow-hidden relative">
          {/* Subtle grid pattern background */}
          <div className="absolute inset-0 bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:8px_8px] opacity-20" />
          
          <svg
            className="w-3/5 h-3/5 text-white relative z-10"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* Slide Frame */}
            <rect x="3" y="3" width="18" height="12" rx="2" />
            <path d="M7 19h10" />
            <path d="M12 15v4" />
            
            {/* AI Spark Mind symbol on top of slide */}
            <path d="M8 8.5h4" strokeWidth="2" strokeLinecap="round" />
            <circle cx="15" cy="8.5" r="1.25" fill="currentColor" />
            <path d="M8 11.5h2" strokeWidth="2" opacity="0.8" />
          </svg>
        </div>
      </div>

      <div className="flex flex-col">
        <div className="flex items-center gap-1.5">
          <span className={`font-bold tracking-tight text-slate-900 dark:text-white ${textSizes[size]}`}>
            Slide<span className="text-indigo-600 dark:text-indigo-400">Mind</span>
          </span>
          <span className="px-1.5 py-0.5 text-[10px] font-medium bg-indigo-100 text-indigo-700 dark:bg-indigo-950/80 dark:text-indigo-300 rounded-md border border-indigo-200/50 dark:border-indigo-800/50">
            AI Study
          </span>
        </div>
        {showTagline && (
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium font-arabic mt-0.5" dir="rtl">
            من سلايد إلى فهم.
          </span>
        )}
      </div>
    </div>
  );
};
