import React from "react";

export function MathBackground() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
      {/* Base gradient */}
      <div className="absolute inset-0 math-gradient" />
      
      {/* Math pattern overlay */}
      <div className="absolute inset-0 math-pattern opacity-50" />
      
      {/* Floating math symbols - subtle decorative elements */}
      <svg
        className="absolute top-10 right-10 w-24 h-24 text-primary/5"
        viewBox="0 0 100 100"
        fill="currentColor"
      >
        <text x="50" y="60" fontSize="48" textAnchor="middle">∑</text>
      </svg>
      
      <svg
        className="absolute bottom-20 left-10 w-20 h-20 text-accent/5"
        viewBox="0 0 100 100"
        fill="currentColor"
      >
        <text x="50" y="60" fontSize="40" textAnchor="middle">∫</text>
      </svg>
      
      <svg
        className="absolute top-1/3 left-1/4 w-16 h-16 text-primary/3"
        viewBox="0 0 100 100"
        fill="currentColor"
      >
        <text x="50" y="60" fontSize="36" textAnchor="middle">π</text>
      </svg>
      
      <svg
        className="absolute bottom-1/3 right-1/4 w-14 h-14 text-accent/3"
        viewBox="0 0 100 100"
        fill="currentColor"
      >
        <text x="50" y="60" fontSize="32" textAnchor="middle">√</text>
      </svg>
      
      {/* Subtle grid pattern */}
      <div 
        className="absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage: `
            linear-gradient(hsl(var(--primary)) 1px, transparent 1px),
            linear-gradient(90deg, hsl(var(--primary)) 1px, transparent 1px)
          `,
          backgroundSize: "50px 50px"
        }}
      />
    </div>
  );
}
