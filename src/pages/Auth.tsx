import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { MathDoodles } from "@/components/ui/MathDoodles";
import { MathMascot } from "@/components/ui/MathMascot";
import { signIn, signUp, resetPassword, type AppRole } from "@/lib/auth";
import { toast } from "sonner";
import { Loader2, GraduationCap, Mail, Lock, User } from "lucide-react";
import { Link } from "react-router-dom";
import { TEACHER_APPROVAL_CODE } from "@/config/teacherApproval";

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
  const [teacherApprovalCode, setTeacherApprovalCode] = useState("");
  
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

    // Öğretmen rolü için onay kodu kontrolü
    if (signupRole === "teacher") {
      if (!teacherApprovalCode.trim()) {
        toast.error("Öğretmen kaydı için onay kodu gereklidir");
        return;
      }
      if (teacherApprovalCode.trim() !== TEACHER_APPROVAL_CODE) {
        toast.error("Geçersiz onay kodu. Lütfen doğru kodu girin.");
        return;
      }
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
        setTeacherApprovalCode("");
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
        setTeacherApprovalCode("");
      }
    } catch (err) {
      console.error("Unexpected signup error:", err);
      toast.error("Beklenmeyen bir hata oluştu. Lütfen tekrar deneyin.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-gradient-to-br from-teal-50 via-yellow-50 to-pink-50">
      <MathDoodles />
      
      <div className="w-full max-w-2xl mx-auto relative z-10">
        {/* Main card */}
        <Card className="w-full fun-card animate-slide-up mb-6">
        <CardHeader className="text-center pb-4 px-6 sm:px-8 pt-6 sm:pt-8">
          {/* Logo with fun math theme */}
          <div className="mx-auto w-24 h-24 rounded-3xl bg-gradient-to-br from-teal-400 via-yellow-400 to-pink-400 flex items-center justify-center mb-6 shadow-xl transform hover:scale-110 hover:rotate-3 transition-all duration-300 relative">
            <GraduationCap className="w-12 h-12 text-white drop-shadow-lg" />
            {/* Decorative stars */}
            <span className="absolute -top-2 -right-2 text-yellow-500 text-2xl animate-bounce" style={{ animationDuration: '2s' }}>⭐</span>
            <span className="absolute -bottom-1 -left-1 text-pink-500 text-xl animate-bounce" style={{ animationDuration: '2.5s', animationDelay: '0.5s' }}>✨</span>
          </div>
          
          {/* Brand name - chunky playful font */}
          <CardTitle className="text-4xl sm:text-5xl lg:text-6xl font-display font-extrabold mb-3 bg-gradient-to-r from-teal-600 via-yellow-500 to-pink-500 bg-clip-text text-transparent drop-shadow-sm">
            Özel Ders Takip
          </CardTitle>
          
          {/* Slogan */}
          <CardDescription className="text-base sm:text-lg text-teal-700 font-semibold mb-4">
            Öğrencilerinizi ve derslerinizi kolayca yönetin
          </CardDescription>
          
          {/* Fun math decorations */}
          <div className="flex items-center justify-center gap-3 mt-4">
            <span className="text-2xl font-bold text-teal-500">+</span>
            <span className="text-xl font-bold text-yellow-500">×</span>
            <span className="text-2xl font-bold text-pink-500">=</span>
            <span className="text-xl font-bold text-purple-500">÷</span>
          </div>
        </CardHeader>

        <CardContent className="px-6 sm:px-8 pb-6 sm:pb-8">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2 mb-6 sm:mb-8 bg-gradient-to-r from-teal-100 to-yellow-100 p-1.5 rounded-2xl border-3 border-teal-300 shadow-lg">
              <TabsTrigger 
                value="login" 
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-teal-500 data-[state=active]:to-teal-600 data-[state=active]:text-white data-[state=active]:shadow-xl font-bold text-base sm:text-lg transition-all duration-300 hover:scale-105 rounded-xl py-2.5"
              >
                Giriş Yap
              </TabsTrigger>
              <TabsTrigger 
                value="signup"
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-teal-500 data-[state=active]:to-teal-600 data-[state=active]:text-white data-[state=active]:shadow-xl font-bold text-base sm:text-lg transition-all duration-300 hover:scale-105 rounded-xl py-2.5"
              >
                Kayıt Ol
              </TabsTrigger>
            </TabsList>

            <TabsContent value="login" className="space-y-5 sm:space-y-6">
              <form onSubmit={handleLogin} className="space-y-4 sm:space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="login-email" className="text-sm sm:text-base font-bold text-teal-700 flex items-center gap-2">
                    <span>📧</span>
                    E-posta
                  </Label>
                  <div className="relative group">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-teal-500 group-focus-within:text-teal-600 transition-colors z-10" />
                    <Input
                      id="login-email"
                      name="login-email"
                      type="email"
                      placeholder="ornek@email.com"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      className="pl-12 h-12 sm:h-14 border-3 border-teal-300 focus:border-teal-500 focus:ring-4 focus:ring-teal-200 transition-all duration-300 hover:border-teal-400 bg-white font-medium text-base rounded-xl shadow-md hover:shadow-lg"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="login-password" className="text-sm sm:text-base font-bold text-teal-700 flex items-center gap-2">
                    <span>🔒</span>
                    Şifre
                  </Label>
                  <div className="relative group">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-teal-500 group-focus-within:text-teal-600 transition-colors z-10" />
                    <Input
                      id="login-password"
                      name="login-password"
                      type="password"
                      placeholder="••••••••"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="pl-12 h-12 sm:h-14 border-3 border-teal-300 focus:border-teal-500 focus:ring-4 focus:ring-teal-200 transition-all duration-300 hover:border-teal-400 bg-white font-medium text-base rounded-xl shadow-md hover:shadow-lg"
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
                    className="text-sm font-bold text-teal-600 hover:text-teal-700 transition-all duration-300 hover:underline hover:scale-105"
                  >
                    Şifremi unuttum
                  </button>
                </div>

                <Button 
                  type="submit" 
                  className="w-full h-12 sm:h-14 text-base sm:text-lg font-extrabold bg-gradient-to-r from-teal-500 via-teal-600 to-teal-500 hover:from-teal-600 hover:via-teal-700 hover:to-teal-600 shadow-xl hover:shadow-2xl transform hover:scale-[1.03] transition-all duration-300 rounded-xl border-3 border-teal-700/20" 
                  disabled={loading}
                >
                  {loading && <Loader2 className="w-5 h-5 mr-2 animate-spin" />}
                  Giriş Yap 🚀
                </Button>
              </form>

              {showResetForm && (
                <div className="mt-6 p-5 sm:p-6 bg-gradient-to-br from-yellow-50 to-pink-50 rounded-2xl border-3 border-yellow-300 shadow-xl">
                  <h3 className="text-base sm:text-lg font-extrabold text-teal-700 mb-3 flex items-center gap-2">
                    <Lock className="w-5 h-5 text-teal-600" />
                    Şifre Sıfırlama
                  </h3>
                  <form onSubmit={handleResetPassword} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="reset-email" className="text-sm font-bold text-teal-700">E-posta</Label>
                      <Input
                        id="reset-email"
                        type="email"
                        placeholder="ornek@email.com"
                        value={resetEmail}
                        onChange={(e) => setResetEmail(e.target.value)}
                        className="h-12 border-3 border-teal-300 focus:border-teal-500 focus:ring-4 focus:ring-teal-200 transition-all rounded-xl shadow-md"
                        required
                      />
                    </div>
                    <div className="flex gap-3">
                      <Button
                        type="submit"
                        size="sm"
                        className="flex-1 h-11 font-bold bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 shadow-lg hover:shadow-xl transition-all rounded-xl"
                        disabled={resetLoading}
                      >
                        {resetLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                        Gönder
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-11 font-bold border-3 border-teal-300 hover:bg-teal-50 transition-all rounded-xl"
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

            <TabsContent value="signup" className="space-y-5 sm:space-y-6">
              <form onSubmit={handleSignup} className="space-y-4 sm:space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="signup-name" className="text-sm sm:text-base font-bold text-teal-700 flex items-center gap-2">
                    <span>👤</span>
                    Ad Soyad
                  </Label>
                  <div className="relative group">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-teal-500 group-focus-within:text-teal-600 transition-colors z-10" />
                    <Input
                      id="signup-name"
                      name="signup-name"
                      type="text"
                      placeholder="Ahmet Yılmaz"
                      value={signupName}
                      onChange={(e) => setSignupName(e.target.value)}
                      className="pl-12 h-12 sm:h-14 border-3 border-teal-300 focus:border-teal-500 focus:ring-4 focus:ring-teal-200 transition-all duration-300 hover:border-teal-400 bg-white font-medium text-base rounded-xl shadow-md hover:shadow-lg"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-email" className="text-sm sm:text-base font-bold text-teal-700 flex items-center gap-2">
                    <span>📧</span>
                    E-posta
                  </Label>
                  <div className="relative group">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-teal-500 group-focus-within:text-teal-600 transition-colors z-10" />
                    <Input
                      id="signup-email"
                      name="signup-email"
                      type="email"
                      placeholder="ornek@email.com"
                      value={signupEmail}
                      onChange={(e) => setSignupEmail(e.target.value)}
                      className="pl-12 h-12 sm:h-14 border-3 border-teal-300 focus:border-teal-500 focus:ring-4 focus:ring-teal-200 transition-all duration-300 hover:border-teal-400 bg-white font-medium text-base rounded-xl shadow-md hover:shadow-lg"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-password" className="text-sm sm:text-base font-bold text-teal-700 flex items-center gap-2">
                    <span>🔒</span>
                    Şifre
                  </Label>
                  <div className="relative group">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-teal-500 group-focus-within:text-teal-600 transition-colors z-10" />
                    <Input
                      id="signup-password"
                      name="signup-password"
                      type="password"
                      placeholder="En az 6 karakter"
                      value={signupPassword}
                      onChange={(e) => setSignupPassword(e.target.value)}
                      className="pl-12 h-12 sm:h-14 border-3 border-teal-300 focus:border-teal-500 focus:ring-4 focus:ring-teal-200 transition-all duration-300 hover:border-teal-400 bg-white font-medium text-base rounded-xl shadow-md hover:shadow-lg"
                      minLength={6}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <Label id="signup-role-label" htmlFor="signup-role" className="text-sm sm:text-base font-bold text-teal-700 flex items-center gap-2">
                    <span>🎯</span>
                    Rol Seçin
                  </Label>
                  <RadioGroup 
                    id="signup-role"
                    name="signup-role"
                    value={signupRole} 
                    onValueChange={(value) => {
                      setSignupRole(value as AppRole);
                      // Rol değiştiğinde onay kodunu temizle
                      if (value !== "teacher") {
                        setTeacherApprovalCode("");
                      }
                    }}
                    aria-labelledby="signup-role-label"
                    className="space-y-3 p-4 sm:p-5 bg-gradient-to-br from-yellow-50 to-pink-50 rounded-2xl border-3 border-yellow-300 shadow-lg"
                  >
                    <div className="flex items-center space-x-3 p-3 rounded-xl hover:bg-white/60 transition-all cursor-pointer border-2 border-transparent hover:border-yellow-300">
                      <RadioGroupItem value="teacher" id="role-teacher" name="signup-role" className="border-3 border-teal-400 data-[state=checked]:border-teal-600 data-[state=checked]:bg-teal-500" />
                      <Label htmlFor="role-teacher" className="font-bold cursor-pointer text-teal-700 text-base">
                        👨‍🏫 Öğretmen
                      </Label>
                    </div>
                    <div className="flex items-center space-x-3 p-3 rounded-xl hover:bg-white/60 transition-all cursor-pointer border-2 border-transparent hover:border-yellow-300">
                      <RadioGroupItem value="parent" id="role-parent" name="signup-role" className="border-3 border-teal-400 data-[state=checked]:border-teal-600 data-[state=checked]:bg-teal-500" />
                      <Label htmlFor="role-parent" className="font-bold cursor-pointer text-teal-700 text-base">
                        👨‍👩‍👧 Veli
                      </Label>
                    </div>
                  </RadioGroup>
                </div>

                {/* Öğretmen onay kodu - sadece öğretmen seçildiğinde görünür */}
                {signupRole === "teacher" && (
                  <div className="space-y-2">
                    <Label htmlFor="teacher-approval-code" className="text-sm sm:text-base font-bold text-teal-700 flex items-center gap-2">
                      <span>🔐</span>
                      Öğretmen Onay Kodu <span className="text-red-500">*</span>
                    </Label>
                    <div className="relative group">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-teal-500 group-focus-within:text-teal-600 transition-colors z-10" />
                      <Input
                        id="teacher-approval-code"
                        name="teacher-approval-code"
                        type="password"
                        placeholder="Onay kodunu girin"
                        value={teacherApprovalCode}
                        onChange={(e) => setTeacherApprovalCode(e.target.value)}
                        className="pl-12 h-12 sm:h-14 border-3 border-teal-300 focus:border-teal-500 focus:ring-4 focus:ring-teal-200 transition-all duration-300 hover:border-teal-400 bg-white font-medium text-base rounded-xl shadow-md hover:shadow-lg"
                        required={signupRole === "teacher"}
                      />
                    </div>
                    <p className="text-xs text-teal-600 font-medium">
                      Öğretmen kaydı için özel onay kodu gereklidir.
                    </p>
                  </div>
                )}

                <Button 
                  type="submit" 
                  className="w-full h-12 sm:h-14 text-base sm:text-lg font-extrabold bg-gradient-to-r from-teal-500 via-teal-600 to-teal-500 hover:from-teal-600 hover:via-teal-700 hover:to-teal-600 shadow-xl hover:shadow-2xl transform hover:scale-[1.03] transition-all duration-300 rounded-xl border-3 border-teal-700/20" 
                  disabled={loading}
                >
                  {loading && <Loader2 className="w-5 h-5 mr-2 animate-spin" />}
                  Kayıt Ol 🎉
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
      
      {/* Mascot area */}
      <div className="mt-6 animate-slide-up" style={{ animationDelay: '0.2s' }}>
        <MathMascot />
      </div>
      </div>
    </div>
  );
}
