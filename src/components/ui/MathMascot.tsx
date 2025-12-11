import React from "react";

interface MathMascotProps {
  message?: string;
}

export function MathMascot({ message = "Bugünün sorusu: Düzenli takip, düzenli başarı!" }: MathMascotProps) {
  return (
    <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-teal-50 to-yellow-50 rounded-2xl border-2 border-teal-300/50 shadow-lg">
      {/* Robot mascot */}
      <div className="flex-shrink-0">
        <svg className="w-20 h-20 text-teal-500" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="2">
          {/* Robot body */}
          <rect x="25" y="30" width="50" height="50" rx="5" fill="currentColor" opacity="0.15" />
          <rect x="25" y="30" width="50" height="50" rx="5" stroke="currentColor" strokeWidth="2.5" />
          {/* Robot head */}
          <rect x="30" y="15" width="40" height="20" rx="3" fill="currentColor" opacity="0.15" />
          <rect x="30" y="15" width="40" height="20" rx="3" stroke="currentColor" strokeWidth="2.5" />
          {/* Eyes */}
          <circle cx="40" cy="25" r="3.5" fill="currentColor" />
          <circle cx="60" cy="25" r="3.5" fill="currentColor" />
          {/* Smile */}
          <path d="M 40 32 Q 50 38, 60 32" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
          {/* Antenna */}
          <line x1="50" y1="15" x2="50" y2="5" stroke="currentColor" strokeWidth="2.5" />
          <circle cx="50" cy="5" r="2.5" fill="currentColor" />
          {/* Arms */}
          <line x1="25" y1="45" x2="15" y2="40" stroke="currentColor" strokeWidth="2.5" />
          <line x1="25" y1="55" x2="15" y2="60" stroke="currentColor" strokeWidth="2.5" />
          <line x1="75" y1="45" x2="85" y2="40" stroke="currentColor" strokeWidth="2.5" />
          <line x1="75" y1="55" x2="85" y2="60" stroke="currentColor" strokeWidth="2.5" />
          {/* Math symbol on chest */}
          <text x="50" y="62" fontSize="24" textAnchor="middle" fontWeight="bold" fill="currentColor">=</text>
        </svg>
      </div>
      
      {/* Message */}
      <div className="flex-1">
        <p className="text-sm font-semibold text-teal-900 leading-relaxed">
          {message}
        </p>
      </div>
      
      {/* Decorative math symbols */}
      <div className="flex-shrink-0 flex flex-col gap-1 text-teal-400/40">
        <span className="text-2xl font-bold">+</span>
        <span className="text-xl font-bold">×</span>
        <span className="text-2xl font-bold">=</span>
      </div>
    </div>
  );
}

