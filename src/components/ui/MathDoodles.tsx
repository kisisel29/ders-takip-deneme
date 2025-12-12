import React from "react";

// Hand-drawn style math doodles and characters
export function MathDoodles() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
      {/* Colorful background blobs */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-teal-400/20 rounded-full blur-3xl animate-pulse-soft" />
      <div className="absolute top-1/4 right-0 w-80 h-80 bg-yellow-400/20 rounded-full blur-3xl animate-pulse-soft" style={{ animationDelay: '1s' }} />
      <div className="absolute bottom-0 left-1/4 w-72 h-72 bg-pink-400/20 rounded-full blur-3xl animate-pulse-soft" style={{ animationDelay: '2s' }} />
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-purple-400/20 rounded-full blur-3xl animate-pulse-soft" style={{ animationDelay: '0.5s' }} />
      
      {/* Hand-drawn style math symbols */}
      <svg className="absolute top-20 left-10 w-24 h-24 text-teal-500/30 hidden md:block" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="3">
        <circle cx="50" cy="50" r="35" />
        <text x="50" y="65" fontSize="50" textAnchor="middle" fontWeight="bold" fill="currentColor">π</text>
      </svg>
      
      <svg className="absolute top-1/3 right-20 w-20 h-20 text-yellow-500/30 hidden lg:block animate-bounce" style={{ animationDuration: '3s' }} viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="3">
        <text x="50" y="60" fontSize="45" textAnchor="middle" fontWeight="bold" fill="currentColor">+</text>
      </svg>
      
      <svg className="absolute bottom-20 left-20 w-22 h-22 text-pink-500/30 hidden md:block animate-bounce" style={{ animationDuration: '4s', animationDelay: '1s' }} viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="3">
        <text x="50" y="60" fontSize="48" textAnchor="middle" fontWeight="bold" fill="currentColor">×</text>
      </svg>
      
      <svg className="absolute top-1/2 right-10 w-18 h-18 text-purple-500/30 hidden lg:block animate-bounce" style={{ animationDuration: '5s', animationDelay: '2s' }} viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="3">
        <text x="50" y="60" fontSize="40" textAnchor="middle" fontWeight="bold" fill="currentColor">÷</text>
      </svg>
      
      {/* Simple robot mascot */}
      <svg className="absolute bottom-10 right-10 w-32 h-32 text-teal-500/25 hidden lg:block" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="2">
        {/* Robot body */}
        <rect x="25" y="30" width="50" height="50" rx="5" fill="currentColor" opacity="0.2" />
        <rect x="25" y="30" width="50" height="50" rx="5" stroke="currentColor" strokeWidth="2" />
        {/* Robot head */}
        <rect x="30" y="15" width="40" height="20" rx="3" fill="currentColor" opacity="0.2" />
        <rect x="30" y="15" width="40" height="20" rx="3" stroke="currentColor" strokeWidth="2" />
        {/* Eyes */}
        <circle cx="40" cy="25" r="3" fill="currentColor" />
        <circle cx="60" cy="25" r="3" fill="currentColor" />
        {/* Antenna */}
        <line x1="50" y1="15" x2="50" y2="5" stroke="currentColor" strokeWidth="2" />
        <circle cx="50" cy="5" r="2" fill="currentColor" />
        {/* Arms */}
        <line x1="25" y1="45" x2="15" y2="40" stroke="currentColor" strokeWidth="2" />
        <line x1="25" y1="55" x2="15" y2="60" stroke="currentColor" strokeWidth="2" />
        <line x1="75" y1="45" x2="85" y2="40" stroke="currentColor" strokeWidth="2" />
        <line x1="75" y1="55" x2="85" y2="60" stroke="currentColor" strokeWidth="2" />
        {/* Math symbol on chest */}
        <text x="50" y="60" fontSize="20" textAnchor="middle" fontWeight="bold" fill="currentColor">=</text>
      </svg>
      
      {/* Teacher character */}
      <svg className="absolute top-10 left-1/4 w-28 h-28 text-orange-500/25 hidden xl:block" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="2">
        {/* Head */}
        <circle cx="50" cy="30" r="12" fill="currentColor" opacity="0.2" />
        <circle cx="50" cy="30" r="12" stroke="currentColor" strokeWidth="2" />
        {/* Body */}
        <path d="M 50 42 L 35 70 L 65 70 Z" fill="currentColor" opacity="0.2" />
        <path d="M 50 42 L 35 70 L 65 70 Z" stroke="currentColor" strokeWidth="2" />
        {/* Chalkboard */}
        <rect x="20" y="75" width="60" height="20" rx="2" fill="currentColor" opacity="0.3" />
        <rect x="20" y="75" width="60" height="20" rx="2" stroke="currentColor" strokeWidth="2" />
        <text x="50" y="88" fontSize="12" textAnchor="middle" fontWeight="bold" fill="currentColor">x²</text>
      </svg>
      
      {/* Calculator */}
      <svg className="absolute bottom-1/4 left-10 w-20 h-20 text-purple-500/25 hidden md:block" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="20" y="20" width="60" height="60" rx="3" fill="currentColor" opacity="0.2" />
        <rect x="20" y="20" width="60" height="60" rx="3" stroke="currentColor" strokeWidth="2" />
        <rect x="25" y="30" width="50" height="15" rx="1" fill="currentColor" opacity="0.3" />
        <circle cx="35" cy="55" r="4" fill="currentColor" />
        <circle cx="50" cy="55" r="4" fill="currentColor" />
        <circle cx="65" cy="55" r="4" fill="currentColor" />
        <circle cx="35" cy="70" r="4" fill="currentColor" />
        <circle cx="50" cy="70" r="4" fill="currentColor" />
        <circle cx="65" cy="70" r="4" fill="currentColor" />
      </svg>
      
      {/* Floating numbers */}
      <div className="absolute top-1/4 left-1/2 text-teal-500/20 text-4xl font-bold font-display hidden xl:block animate-bounce" style={{ animationDuration: '6s' }}>
        1, 2, 3...
      </div>
      <div className="absolute bottom-1/3 right-1/3 text-yellow-500/20 text-3xl font-bold font-display hidden lg:block animate-bounce" style={{ animationDuration: '7s', animationDelay: '1s' }}>
        5 + 5 = 10
      </div>
      
      {/* Squiggly lines */}
      <svg className="absolute top-1/2 left-1/3 w-40 h-8 text-pink-500/15 hidden xl:block" viewBox="0 0 100 20" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M 0 10 Q 25 5, 50 10 T 100 10" strokeLinecap="round" />
      </svg>
      
      {/* Stars */}
      <svg className="absolute top-1/3 right-1/4 w-16 h-16 text-yellow-500/20 hidden lg:block animate-pulse" viewBox="0 0 100 100" fill="currentColor">
        <path d="M 50 5 L 55 35 L 85 35 L 62 55 L 70 85 L 50 65 L 30 85 L 38 55 L 15 35 L 45 35 Z" />
      </svg>
    </div>
  );
}



