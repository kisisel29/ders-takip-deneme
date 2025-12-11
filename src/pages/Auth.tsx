import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { MathBackground } from "@/components/ui/MathBackground";
import { signIn, signUp, resetPassword, type AppRole } from "@/lib/auth";
import { toast } from "sonner";
import { Loader2, GraduationCap, Mail, Lock, User } from "lucide-react";
import { Link } from "react-router-dom";

export default function Auth() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("login");

  // Login form
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Signup form
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupName, setSignupName] = useState("");
  const [signupRole, setSignupRole] = useState<AppRole>("parent");
  
  // Password reset
  const [resetEmail, setResetEmail] = useState("");
  const [resetLoading, setResetLoading] = useState(false);
  const [showResetForm, setShowResetForm] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!loginEmail.trim() || !loginPassword.trim()) {
      toast.error("Lütfen e-posta ve şifre girin");
      return;
    }

    setLoading(true);
    const { data, error } = await signIn(loginEmail, loginPassword);
    setLoading(false);

    if (error) {
      console.error("Login error:", error);
      if (error.message.includes("Invalid login credentials")) {
        toast.error("Geçersiz e-posta veya şifre");
      } else {
        toast.error("Giriş yapılırken bir hata oluştu");
      }
      return;
    }

    toast.success("Başarıyla giriş yapıldı");
    navigate("/");
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!resetEmail.trim()) {
      toast.error("Lütfen e-posta adresinizi girin");
      return;
    }

    setResetLoading(true);
    const { error } = await resetPassword(resetEmail);
    setResetLoading(false);

    if (error) {
      toast.error("Şifre sıfırlama e-postası gönderilirken bir hata oluştu");
      return;
    }

    toast.success("Şifre sıfırlama linki e-postanıza gönderildi!");
    setShowResetForm(false);
    setResetEmail("");
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!signupEmail.trim() || !signupPassword.trim() || !signupName.trim()) {
      toast.error("Lütfen tüm alanları doldurun");
      return;
    }

    if (signupPassword.length < 6) {
      toast.error("Şifre en az 6 karakter olmalıdır");
      return;
    }

    if (!signupRole) {
      toast.error("Lütfen bir rol seçin");
      return;
    }

    setLoading(true);
    try {
      console.log("Starting signup process...");
      const { data, error } = await signUp(signupEmail, signupPassword, signupName, signupRole);
      
      console.log("Signup completed:", { data: !!data, error: error?.message });
      
      if (error) {
        console.error("Signup error:", error);
        console.error("Full error object:", JSON.stringify(error, null, 2));
        
        let errorMessage = "Kayıt olurken bir hata oluştu";
        
        if (error.message?.includes("already registered") || error.message?.includes("already exists") || error.message?.includes("already been registered")) {
          errorMessage = "Bu e-posta adresi zaten kayıtlı";
        } else if (error.message?.includes("user_roles") || error.message?.includes("role") || error.message?.includes("permission denied")) {
          errorMessage = `Rol eklenirken hata: ${error.message}`;
        } else if (error.message?.includes("policy") || error.message?.includes("permission") || error.message?.includes("RLS")) {
          errorMessage = `İzin hatası: ${error.message}. Lütfen Supabase SQL Editor'de INSERT politikasını kontrol edin.`;
        } else if (error.message?.includes("relation") || error.message?.includes("does not exist")) {
          errorMessage = "Veritabanı tablosu bulunamadı. Lütfen Supabase SQL'i çalıştırdığınızdan emin olun.";
        } else if (error.message?.includes("Failed to fetch") || error.message?.includes("fetch")) {
          errorMessage = "Sunucuya bağlanılamadı. Lütfen internet bağlantınızı ve Supabase ayarlarını kontrol edin. Development server'ı yeniden başlatmayı deneyin.";
        } else {
          errorMessage = `Hata: ${error.message || "Bilinmeyen hata"}`;
        }
        
        toast.error(errorMessage);
        setLoading(false);
        return;
      }

      // Check if email confirmation is required
      if (data.user && !data.session) {
        toast.success("Kayıt başarılı! Lütfen e-postanızı kontrol edin ve hesabınızı doğrulayın.");
        setLoading(false);
        // Switch to login tab
        setActiveTab("login");
        setSignupEmail("");
        setSignupPassword("");
        setSignupName("");
        return;
      }

      // If session exists, user is logged in
      if (data.session) {
        toast.success("Hesap başarıyla oluşturuldu!");
        navigate("/");
      } else {
        toast.success("Kayıt başarılı! Giriş yapabilirsiniz.");
        setActiveTab("login");
        setLoginEmail(signupEmail);
        setSignupEmail("");
        setSignupPassword("");
        setSignupName("");
      }
    } catch (err) {
      console.error("Unexpected signup error:", err);
      toast.error("Beklenmeyen bir hata oluştu. Lütfen tekrar deneyin.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      <MathBackground />
      
      {/* Floating math symbols around the card - decorative - more visible */}
      <div className="absolute top-20 left-10 w-20 h-20 text-primary/40 animate-pulse pointer-events-none hidden md:block">
        <svg viewBox="0 0 100 100" fill="currentColor">
          <text x="50" y="60" fontSize="80" textAnchor="middle" fontWeight="bold">π</text>
        </svg>
      </div>
      <div className="absolute bottom-20 right-10 w-18 h-18 text-accent/40 animate-pulse pointer-events-none hidden md:block" style={{ animationDelay: '0.5s' }}>
        <svg viewBox="0 0 100 100" fill="currentColor">
          <text x="50" y="60" fontSize="72" textAnchor="middle" fontWeight="bold">∑</text>
        </svg>
      </div>
      <div className="absolute top-1/2 right-20 w-16 h-16 text-primary/35 pointer-events-none hidden lg:block">
        <svg viewBox="0 0 100 100" fill="currentColor">
          <text x="50" y="60" fontSize="64" textAnchor="middle" fontWeight="bold">∫</text>
        </svg>
      </div>
      <div className="absolute top-1/3 left-20 w-14 h-14 text-accent/35 pointer-events-none hidden lg:block">
        <svg viewBox="0 0 100 100" fill="currentColor">
          <text x="50" y="60" fontSize="56" textAnchor="middle" fontWeight="bold">√</text>
        </svg>
      </div>
      
      <Card className="w-full max-w-lg glass-card animate-slide-up relative z-10 border-2 border-primary/40 shadow-2xl bg-white/98">
        <CardHeader className="text-center pb-4 px-8 pt-8">
          {/* Logo with math theme */}
          <div className="mx-auto w-20 h-20 rounded-2xl bg-gradient-to-br from-primary via-purple-600 to-accent flex items-center justify-center mb-6 shadow-xl transform hover:scale-105 transition-transform duration-300">
            <GraduationCap className="w-10 h-10 text-primary-foreground" />
          </div>
          
          {/* Brand name with strong gradient */}
          <CardTitle className="text-3xl lg:text-4xl font-display font-bold mb-2 math-title">
            Özel Ders Takip
          </CardTitle>
          
          {/* Slogan */}
          <CardDescription className="text-base text-muted-foreground font-medium">
            Öğrencilerinizi ve derslerinizi kolayca yönetin
          </CardDescription>
          
          {/* Small math formula decoration - more visible */}
          <div className="mt-4 text-sm font-mono text-primary/60 font-semibold">
            f(x) = ∫g(x)dx
          </div>
        </CardHeader>

        <CardContent className="px-8 pb-8">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2 mb-8 bg-muted/50 p-1 rounded-xl border-2 border-primary/10">
              <TabsTrigger 
                value="login" 
                className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-lg font-semibold transition-all duration-300 hover:scale-105"
              >
                Giriş Yap
              </TabsTrigger>
              <TabsTrigger 
                value="signup"
                className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-lg font-semibold transition-all duration-300 hover:scale-105"
              >
                Kayıt Ol
              </TabsTrigger>
            </TabsList>

            <TabsContent value="login" className="space-y-6">
              <form onSubmit={handleLogin} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="login-email" className="text-sm font-semibold text-foreground">
                    E-posta
                  </Label>
                  <div className="relative group">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-primary/60 group-focus-within:text-primary transition-colors z-10" />
                    <Input
                      id="login-email"
                      name="login-email"
                      type="email"
                      placeholder="ornek@email.com"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      className="pl-12 h-12 border-2 border-primary/20 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-300 hover:border-primary/30 bg-background font-medium"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="login-password" className="text-sm font-semibold text-foreground">
                    Şifre
                  </Label>
                  <div className="relative group">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-primary/60 group-focus-within:text-primary transition-colors z-10" />
                    <Input
                      id="login-password"
                      name="login-password"
                      type="password"
                      placeholder="••••••••"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="pl-12 h-12 border-2 border-primary/20 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-300 hover:border-primary/30 bg-background font-medium"
                      required
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end -mt-1 mb-1">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setShowResetForm(true);
                    }}
                    className="text-sm font-semibold text-primary hover:text-accent transition-all duration-300 hover:underline hover:scale-105"
                  >
                    Şifremi unuttum
                  </button>
                </div>

                <Button 
                  type="submit" 
                  className="w-full h-12 text-base font-bold bg-gradient-to-r from-primary via-purple-600 to-accent hover:from-primary/90 hover:via-purple-600/90 hover:to-accent/90 shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all duration-300" 
                  disabled={loading}
                >
                  {loading && <Loader2 className="w-5 h-5 mr-2 animate-spin" />}
                  Giriş Yap
                </Button>
              </form>

              {showResetForm && (
                <div className="mt-6 p-5 bg-gradient-to-br from-muted/80 to-muted/50 rounded-xl border-2 border-primary/20 shadow-lg">
                  <h3 className="text-base font-bold text-foreground mb-3 flex items-center gap-2">
                    <Lock className="w-4 h-4 text-primary" />
                    Şifre Sıfırlama
                  </h3>
                  <form onSubmit={handleResetPassword} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="reset-email" className="text-sm font-semibold">E-posta</Label>
                      <Input
                        id="reset-email"
                        type="email"
                        placeholder="ornek@email.com"
                        value={resetEmail}
                        onChange={(e) => setResetEmail(e.target.value)}
                        className="h-11 border-2 border-primary/20 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                        required
                      />
                    </div>
                    <div className="flex gap-3">
                      <Button
                        type="submit"
                        size="sm"
                        className="flex-1 h-10 font-semibold bg-primary hover:bg-primary/90 shadow-md hover:shadow-lg transition-all"
                        disabled={resetLoading}
                      >
                        {resetLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                        Gönder
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-10 font-semibold border-2 hover:bg-muted transition-all"
                        onClick={() => {
                          setShowResetForm(false);
                          setResetEmail("");
                        }}
                      >
                        İptal
                      </Button>
                    </div>
                  </form>
                </div>
              )}
            </TabsContent>

            <TabsContent value="signup" className="space-y-6">
              <form onSubmit={handleSignup} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="signup-name" className="text-sm font-semibold text-foreground">
                    Ad Soyad
                  </Label>
                  <div className="relative group">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-primary/60 group-focus-within:text-primary transition-colors z-10" />
                    <Input
                      id="signup-name"
                      name="signup-name"
                      type="text"
                      placeholder="Ahmet Yılmaz"
                      value={signupName}
                      onChange={(e) => setSignupName(e.target.value)}
                      className="pl-12 h-12 border-2 border-primary/20 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-300 hover:border-primary/30 bg-background font-medium"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-email" className="text-sm font-semibold text-foreground">
                    E-posta
                  </Label>
                  <div className="relative group">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-primary/60 group-focus-within:text-primary transition-colors z-10" />
                    <Input
                      id="signup-email"
                      name="signup-email"
                      type="email"
                      placeholder="ornek@email.com"
                      value={signupEmail}
                      onChange={(e) => setSignupEmail(e.target.value)}
                      className="pl-12 h-12 border-2 border-primary/20 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-300 hover:border-primary/30 bg-background font-medium"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-password" className="text-sm font-semibold text-foreground">
                    Şifre
                  </Label>
                  <div className="relative group">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-primary/60 group-focus-within:text-primary transition-colors z-10" />
                    <Input
                      id="signup-password"
                      name="signup-password"
                      type="password"
                      placeholder="En az 6 karakter"
                      value={signupPassword}
                      onChange={(e) => setSignupPassword(e.target.value)}
                      className="pl-12 h-12 border-2 border-primary/20 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-300 hover:border-primary/30 bg-background font-medium"
                      minLength={6}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <Label id="signup-role-label" htmlFor="signup-role" className="text-sm font-semibold text-foreground">
                    Rol Seçin
                  </Label>
                  <RadioGroup 
                    id="signup-role"
                    name="signup-role"
                    value={signupRole} 
                    onValueChange={(value) => setSignupRole(value as AppRole)}
                    aria-labelledby="signup-role-label"
                    className="space-y-3 p-4 bg-muted/30 rounded-xl border-2 border-primary/10"
                  >
                    <div className="flex items-center space-x-3 p-3 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer">
                      <RadioGroupItem value="teacher" id="role-teacher" name="signup-role" className="border-2 border-primary/30 data-[state=checked]:border-primary" />
                      <Label htmlFor="role-teacher" className="font-semibold cursor-pointer text-foreground">
                        Öğretmen
                      </Label>
                    </div>
                    <div className="flex items-center space-x-3 p-3 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer">
                      <RadioGroupItem value="parent" id="role-parent" name="signup-role" className="border-2 border-primary/30 data-[state=checked]:border-primary" />
                      <Label htmlFor="role-parent" className="font-semibold cursor-pointer text-foreground">
                        Veli
                      </Label>
                    </div>
                  </RadioGroup>
                </div>

                <Button 
                  type="submit" 
                  className="w-full h-12 text-base font-bold bg-gradient-to-r from-primary via-purple-600 to-accent hover:from-primary/90 hover:via-purple-600/90 hover:to-accent/90 shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all duration-300" 
                  disabled={loading}
                >
                  {loading && <Loader2 className="w-5 h-5 mr-2 animate-spin" />}
                  Kayıt Ol
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
