import React from "react";

export function MathBackground() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
      {/* Base gradient - more vibrant */}
      <div className="absolute inset-0 math-gradient" />
      
      {/* Animated floating math symbols - much more visible */}
      <svg
        className="absolute top-10 right-10 w-40 h-40 text-purple-500/35 animate-pulse"
        viewBox="0 0 100 100"
        fill="currentColor"
      >
        <text x="50" y="60" fontSize="80" textAnchor="middle" fontWeight="bold">∑</text>
      </svg>
      
      <svg
        className="absolute bottom-20 left-10 w-36 h-36 text-orange-500/35 animate-pulse"
        style={{ animationDelay: '0.5s' }}
        viewBox="0 0 100 100"
        fill="currentColor"
      >
        <text x="50" y="60" fontSize="72" textAnchor="middle" fontWeight="bold">∫</text>
      </svg>
      
      <svg
        className="absolute top-1/3 left-1/4 w-32 h-32 text-blue-500/35 animate-pulse"
        style={{ animationDelay: '1s' }}
        viewBox="0 0 100 100"
        fill="currentColor"
      >
        <text x="50" y="60" fontSize="64" textAnchor="middle" fontWeight="bold">π</text>
      </svg>
      
      <svg
        className="absolute bottom-1/3 right-1/4 w-28 h-28 text-teal-500/35 animate-pulse"
        style={{ animationDelay: '1.5s' }}
        viewBox="0 0 100 100"
        fill="currentColor"
      >
        <text x="50" y="60" fontSize="56" textAnchor="middle" fontWeight="bold">√</text>
      </svg>
      
      {/* Additional math symbols - more visible */}
      <svg
        className="absolute top-1/2 right-1/3 w-24 h-24 text-purple-400/25"
        viewBox="0 0 100 100"
        fill="currentColor"
      >
        <text x="50" y="60" fontSize="48" textAnchor="middle" fontWeight="bold">α</text>
      </svg>
      
      <svg
        className="absolute top-2/3 left-1/3 w-20 h-20 text-orange-400/25"
        viewBox="0 0 100 100"
        fill="currentColor"
      >
        <text x="50" y="60" fontSize="40" textAnchor="middle" fontWeight="bold">β</text>
      </svg>

      <svg
        className="absolute top-1/4 left-1/2 w-22 h-22 text-blue-400/25 animate-pulse"
        style={{ animationDelay: '2s' }}
        viewBox="0 0 100 100"
        fill="currentColor"
      >
        <text x="50" y="60" fontSize="44" textAnchor="middle" fontWeight="bold">Δ</text>
      </svg>

      <svg
        className="absolute bottom-1/4 right-1/5 w-26 h-26 text-purple-400/25"
        viewBox="0 0 100 100"
        fill="currentColor"
      >
        <text x="50" y="60" fontSize="52" textAnchor="middle" fontWeight="bold">∞</text>
      </svg>
      
      {/* Geometric shapes - more visible */}
      <div className="absolute top-1/4 right-1/5 w-20 h-20 border-3 border-purple-400/20 rotate-45 rounded-lg" />
      <div className="absolute bottom-1/4 left-1/5 w-16 h-16 border-3 border-orange-400/20 rounded-full" />
      <div className="absolute top-3/4 right-1/2 w-18 h-18 border-3 border-blue-400/20 rotate-12 rounded-lg" />
      <div className="absolute top-1/2 left-1/6 w-14 h-14 border-3 border-teal-400/20 rotate-45" style={{ clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)' }} />
      
      {/* Coordinate grid pattern - more visible */}
      <div 
        className="absolute inset-0 opacity-[0.08]"
        style={{
          backgroundImage: `
            linear-gradient(hsl(262 80% 50%) 1px, transparent 1px),
            linear-gradient(90deg, hsl(262 80% 50%) 1px, transparent 1px)
          `,
          backgroundSize: "60px 60px"
        }}
      />
      
      {/* Formula patterns - more visible */}
      <div className="absolute top-1/5 left-1/2 text-purple-500/15 text-3xl font-mono font-bold transform -rotate-12">
        y = ax² + bx + c
      </div>
      <div className="absolute bottom-1/5 right-1/3 text-orange-500/15 text-2xl font-mono font-bold transform rotate-6">
        sin²θ + cos²θ = 1
      </div>
      <div className="absolute top-2/3 right-1/4 text-blue-500/15 text-2xl font-mono font-bold transform rotate-12">
        e^(iπ) + 1 = 0
      </div>
      <div className="absolute bottom-1/3 left-1/4 text-teal-500/15 text-xl font-mono font-bold transform -rotate-6">
        f(x) = ∫g(x)dx
      </div>

      {/* Number patterns */}
      <div className="absolute top-1/6 left-1/3 text-purple-400/12 text-4xl font-bold font-mono">
        1, 1, 2, 3, 5, 8...
      </div>
      <div className="absolute bottom-1/6 right-1/3 text-orange-400/12 text-3xl font-bold font-mono">
        x² + y² = r²
      </div>
    </div>
  );
}
