import React, { ReactNode } from "react";
import { Sidebar } from "./Sidebar";
import { useAuth } from "@/contexts/AuthContext";
import { MathDoodles } from "@/components/ui/MathDoodles";

interface DashboardLayoutProps {
  children: ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const { role } = useAuth();
  const isTeacher = role === "teacher";

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-yellow-50 to-pink-50 relative">
      <MathDoodles />
      <Sidebar isTeacher={isTeacher} />
      
      {/* Main content */}
      <main className="lg:pl-64 pt-14 lg:pt-0 min-h-screen relative z-0">
        <div className="p-4 lg:p-6 max-w-7xl mx-auto animate-fade-in">
          {children}
        </div>
      </main>
    </div>
  );
}
