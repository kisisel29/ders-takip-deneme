import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Loader2 } from "lucide-react";

export default function Index() {
  const navigate = useNavigate();
  const { user, role, loading } = useAuth();
  const [retryingRole, setRetryingRole] = React.useState(false);
  const [retryCount, setRetryCount] = React.useState(0);
  const { refreshProfile } = useAuth();

  useEffect(() => {
    if (loading) return;

    if (!user) {
      navigate("/auth");
      return;
    }

    // If role henüz gelmediyse tekrar profili yenilemeyi dene
    if (!role) {
      // Maximum 3 deneme yap, sonra auth'a yönlendir
      if (retryCount >= 3) {
        console.error("Role yüklenemedi, auth sayfasına yönlendiriliyor");
        navigate("/auth");
        return;
      }

      if (!retryingRole) {
        setRetryingRole(true);
        setRetryCount(prev => prev + 1);
        refreshProfile()
          .then(() => {
            // Role yüklendikten sonra kısa bir bekleme
            setTimeout(() => setRetryingRole(false), 500);
          })
          .catch(() => {
            setRetryingRole(false);
          });
      }
      return; // rol gelene kadar bekle
    }

    // Redirect based on role
    if (role === "teacher") {
      navigate("/teacher");
    } else if (role === "parent") {
      navigate("/parent");
    }
  }, [user, role, loading, navigate, retryingRole, refreshProfile, retryCount]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-4" />
        <p className="text-muted-foreground">Yükleniyor...</p>
      </div>
    </div>
  );
}
