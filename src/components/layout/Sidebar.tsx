import React from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { signOut } from "@/lib/auth";
import { 
  Users, 
  BookOpen, 
  ClipboardList, 
  MessageSquare, 
  Home,
  LogOut,
  GraduationCap,
  Menu,
  X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";

interface SidebarProps {
  isTeacher: boolean;
}

export function Sidebar({ isTeacher }: SidebarProps) {
  const location = useLocation();
  const { profile } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleSignOut = async () => {
    const { error } = await signOut();
    if (error) {
      console.error("Sign out error:", error);
      return;
    }
    navigate("/auth");
  };

  const teacherLinks = [
    { to: "/teacher", icon: Home, label: "Ana Sayfa" },
    { to: "/teacher/students", icon: Users, label: "Öğrencilerim" },
    { to: "/teacher/lessons", icon: BookOpen, label: "Ders Kayıtları" },
    { to: "/teacher/homeworks", icon: ClipboardList, label: "Ödevler" },
    { to: "/teacher/messages", icon: MessageSquare, label: "Mesajlar" },
  ];

  const parentLinks = [
    { to: "/parent", icon: Home, label: "Ana Sayfa" },
    { to: "/parent/lessons", icon: BookOpen, label: "Ders Geçmişi" },
    { to: "/parent/homeworks", icon: ClipboardList, label: "Ödevler" },
    { to: "/parent/messages", icon: MessageSquare, label: "Mesajlar" },
  ];

  const links = isTeacher ? teacherLinks : parentLinks;

  const SidebarContent = () => (
    <>
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-6 border-b border-sidebar-border">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sidebar-primary via-purple-600 to-accent flex items-center justify-center shadow-lg">
          <GraduationCap className="w-6 h-6 text-sidebar-primary-foreground" />
        </div>
        <div>
          <h1 className="font-display font-bold text-lg bg-gradient-to-r from-sidebar-primary via-purple-400 to-accent bg-clip-text text-transparent">
            Özel Ders
          </h1>
          <p className="text-xs text-sidebar-foreground/70">Takip Sistemi</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {links.map((link) => {
          const isActive = location.pathname === link.to || 
            (link.to !== "/teacher" && link.to !== "/parent" && location.pathname.startsWith(link.to));
          
          return (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "sidebar-item",
                isActive && "sidebar-item-active"
              )}
            >
              <link.icon className="w-5 h-5" />
              <span className="font-medium">{link.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* User info and logout */}
      <div className="p-4 border-t border-sidebar-border">
        <div className="mb-3 px-3">
          <p className="text-sm font-medium text-sidebar-foreground truncate">
            {profile?.full_name || "Kullanıcı"}
          </p>
          <p className="text-xs text-sidebar-foreground/60">
            {isTeacher ? "Öğretmen" : "Veli"}
          </p>
        </div>
        <Button
          variant="ghost"
          onClick={handleSignOut}
          className="w-full justify-start gap-3 text-sidebar-foreground/80 hover:text-sidebar-foreground hover:bg-sidebar-accent"
        >
          <LogOut className="w-5 h-5" />
          <span>Çıkış Yap</span>
        </Button>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-sidebar px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-sidebar-primary flex items-center justify-center">
            <GraduationCap className="w-5 h-5 text-sidebar-primary-foreground" />
          </div>
          <span className="font-display font-bold text-sidebar-foreground">Özel Ders</span>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="text-sidebar-foreground hover:bg-sidebar-accent"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </Button>
      </div>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div 
          className="lg:hidden fixed inset-0 z-40 bg-foreground/50"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile sidebar */}
      <aside className={cn(
        "lg:hidden fixed top-14 left-0 bottom-0 z-40 w-64 bg-sidebar flex flex-col transition-transform duration-300",
        mobileOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <SidebarContent />
      </aside>

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex fixed top-0 left-0 bottom-0 w-64 bg-sidebar flex-col z-30">
        <SidebarContent />
      </aside>
    </>
  );
}
