import React, { ReactNode } from "react";
import { Sidebar } from "./Sidebar";
import { useAuth } from "@/contexts/AuthContext";
import { MathBackground } from "@/components/ui/MathBackground";

interface DashboardLayoutProps {
  children: ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const { role } = useAuth();
  const isTeacher = role === "teacher";

  return (
    <div className="min-h-screen bg-background relative">
      <MathBackground />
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
