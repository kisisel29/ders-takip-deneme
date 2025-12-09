import React from "react";

export function MathBackground() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
      {/* Base gradient */}
      <div className="absolute inset-0 math-gradient" />
      
      {/* Animated floating math symbols - more visible and colorful */}
      <svg
        className="absolute top-10 right-10 w-32 h-32 text-purple-400/20 animate-pulse"
        viewBox="0 0 100 100"
        fill="currentColor"
      >
        <text x="50" y="60" fontSize="64" textAnchor="middle" fontWeight="bold">∑</text>
      </svg>
      
      <svg
        className="absolute bottom-20 left-10 w-28 h-28 text-orange-400/20 animate-pulse"
        style={{ animationDelay: '0.5s' }}
        viewBox="0 0 100 100"
        fill="currentColor"
      >
        <text x="50" y="60" fontSize="56" textAnchor="middle" fontWeight="bold">∫</text>
      </svg>
      
      <svg
        className="absolute top-1/3 left-1/4 w-24 h-24 text-blue-400/20 animate-pulse"
        style={{ animationDelay: '1s' }}
        viewBox="0 0 100 100"
        fill="currentColor"
      >
        <text x="50" y="60" fontSize="48" textAnchor="middle" fontWeight="bold">π</text>
      </svg>
      
      <svg
        className="absolute bottom-1/3 right-1/4 w-20 h-20 text-teal-400/20 animate-pulse"
        style={{ animationDelay: '1.5s' }}
        viewBox="0 0 100 100"
        fill="currentColor"
      >
        <text x="50" y="60" fontSize="40" textAnchor="middle" fontWeight="bold">√</text>
      </svg>
      
      {/* Additional math symbols */}
      <svg
        className="absolute top-1/2 right-1/3 w-18 h-18 text-purple-300/15"
        viewBox="0 0 100 100"
        fill="currentColor"
      >
        <text x="50" y="60" fontSize="36" textAnchor="middle" fontWeight="bold">α</text>
      </svg>
      
      <svg
        className="absolute top-2/3 left-1/3 w-16 h-16 text-orange-300/15"
        viewBox="0 0 100 100"
        fill="currentColor"
      >
        <text x="50" y="60" fontSize="32" textAnchor="middle" fontWeight="bold">β</text>
      </svg>
      
      {/* Geometric shapes - triangles, circles */}
      <div className="absolute top-1/4 right-1/5 w-16 h-16 border-2 border-purple-300/10 rotate-45 rounded-lg" />
      <div className="absolute bottom-1/4 left-1/5 w-12 h-12 border-2 border-orange-300/10 rounded-full" />
      <div className="absolute top-3/4 right-1/2 w-14 h-14 border-2 border-blue-300/10 rotate-12 rounded-lg" />
      
      {/* Coordinate grid pattern - more visible */}
      <div 
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: `
            linear-gradient(hsl(262 80% 50%) 1px, transparent 1px),
            linear-gradient(90deg, hsl(262 80% 50%) 1px, transparent 1px)
          `,
          backgroundSize: "60px 60px"
        }}
      />
      
      {/* Formula patterns */}
      <div className="absolute top-1/5 left-1/2 text-purple-300/8 text-2xl font-mono transform -rotate-12">
        y = ax² + bx + c
      </div>
      <div className="absolute bottom-1/5 right-1/3 text-orange-300/8 text-xl font-mono transform rotate-6">
        sin²θ + cos²θ = 1
      </div>
    </div>
  );
}
