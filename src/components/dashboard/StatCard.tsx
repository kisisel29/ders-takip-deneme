import React, { ReactNode } from "react";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  description?: string;
  trend?: "up" | "down" | "neutral";
  trendValue?: string;
}

export function StatCard({ title, value, icon: Icon, description, trend, trendValue }: StatCardProps) {
  return (
    <div className="stat-card">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-bold text-teal-700 mb-2">{title}</p>
          <p className="text-3xl font-display font-extrabold bg-gradient-to-r from-teal-600 to-pink-500 bg-clip-text text-transparent">{value}</p>
          {description && (
            <p className="text-xs font-semibold text-teal-600 mt-2">{description}</p>
          )}
          {trend && trendValue && (
            <p className={`text-xs mt-1 font-bold ${
              trend === "up" ? "text-green-600" : 
              trend === "down" ? "text-red-500" : 
              "text-teal-600"
            }`}>
              {trend === "up" ? "↑" : trend === "down" ? "↓" : "→"} {trendValue}
            </p>
          )}
        </div>
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-400 via-yellow-400 to-pink-400 flex items-center justify-center shadow-lg transform hover:scale-110 transition-transform">
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </div>
  );
}
