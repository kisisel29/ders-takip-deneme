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
    <div className="min-h-screen flex items-center justify-center p-4">
      <MathBackground />
      
      <Card className="w-full max-w-md glass-card animate-slide-up">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-primary via-purple-600 to-accent flex items-center justify-center mb-4 shadow-lg animate-pulse">
            <GraduationCap className="w-8 h-8 text-primary-foreground" />
          </div>
          <CardTitle className="text-2xl font-display bg-gradient-to-r from-primary via-purple-600 to-accent bg-clip-text text-transparent">
            Özel Ders Takip
          </CardTitle>
          <CardDescription className="text-base">
            Öğrencilerinizi ve derslerinizi kolayca yönetin
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="login">Giriş Yap</TabsTrigger>
              <TabsTrigger value="signup">Kayıt Ol</TabsTrigger>
            </TabsList>

            <TabsContent value="login">
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="login-email">E-posta</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="login-email"
                      name="login-email"
                      type="email"
                      placeholder="ornek@email.com"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="login-password">Şifre</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="login-password"
                      name="login-password"
                      type="password"
                      placeholder="••••••••"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end -mt-2 mb-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setShowResetForm(true);
                    }}
                    className="text-sm font-medium text-primary hover:text-accent transition-colors hover:underline"
                  >
                    Şifremi unuttum
                  </button>
                </div>

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Giriş Yap
                </Button>
              </form>

              {showResetForm && (
                <div className="mt-4 p-4 bg-muted/50 rounded-lg border border-border">
                  <h3 className="text-sm font-semibold mb-2">Şifre Sıfırlama</h3>
                  <form onSubmit={handleResetPassword} className="space-y-3">
                    <div className="space-y-2">
                      <Label htmlFor="reset-email" className="text-xs">E-posta</Label>
                      <Input
                        id="reset-email"
                        type="email"
                        placeholder="ornek@email.com"
                        value={resetEmail}
                        onChange={(e) => setResetEmail(e.target.value)}
                        required
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button
                        type="submit"
                        size="sm"
                        className="flex-1"
                        disabled={resetLoading}
                      >
                        {resetLoading && <Loader2 className="w-3 h-3 mr-2 animate-spin" />}
                        Gönder
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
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

            <TabsContent value="signup">
              <form onSubmit={handleSignup} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="signup-name">Ad Soyad</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="signup-name"
                      name="signup-name"
                      type="text"
                      placeholder="Ahmet Yılmaz"
                      value={signupName}
                      onChange={(e) => setSignupName(e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-email">E-posta</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="signup-email"
                      name="signup-email"
                      type="email"
                      placeholder="ornek@email.com"
                      value={signupEmail}
                      onChange={(e) => setSignupEmail(e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-password">Şifre</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="signup-password"
                      name="signup-password"
                      type="password"
                      placeholder="En az 6 karakter"
                      value={signupPassword}
                      onChange={(e) => setSignupPassword(e.target.value)}
                      className="pl-10"
                      minLength={6}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <Label id="signup-role-label" htmlFor="signup-role">Rol Seçin</Label>
                  <RadioGroup 
                    id="signup-role"
                    name="signup-role"
                    value={signupRole} 
                    onValueChange={(value) => setSignupRole(value as AppRole)}
                    aria-labelledby="signup-role-label"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="teacher" id="role-teacher" name="signup-role" />
                      <Label htmlFor="role-teacher" className="font-normal cursor-pointer">
                        Öğretmen
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="parent" id="role-parent" name="signup-role" />
                      <Label htmlFor="role-parent" className="font-normal cursor-pointer">
                        Veli
                      </Label>
                    </div>
                  </RadioGroup>
                </div>

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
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
