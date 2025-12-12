import { supabase } from "@/integrations/supabase/client";
import type { User, Session } from "@supabase/supabase-js";

export type AppRole = "teacher" | "parent";

export interface Profile {
  id: string;
  full_name: string | null;
  phone: string | null;
  created_at: string;
}

export interface UserRole {
  id: string;
  user_id: string;
  role: AppRole;
}

export async function signIn(email: string, password: string) {
  // #region agent log
  fetch('http://127.0.0.1:7242/ingest/4eb69149-193e-46c9-93b6-1886faf0bd5f',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'auth.ts:19',message:'signIn called',data:{email,hasPassword:!!password,supabaseUrl:import.meta.env.VITE_SUPABASE_URL?.substring(0,30)},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
  // #endregion
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  // #region agent log
  fetch('http://127.0.0.1:7242/ingest/4eb69149-193e-46c9-93b6-1886faf0bd5f',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'auth.ts:25',message:'signIn result',data:{hasError:!!error,errorMessage:error?.message,errorCode:error?.status,hasUser:!!data?.user,hasSession:!!data?.session},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
  // #endregion
  return { data, error };
}

export async function signUp(email: string, password: string, fullName: string, role: AppRole) {
  console.log("signUp called with:", { email, fullName, role });
  
  // Check Supabase connection
  if (!supabase) {
    console.error("Supabase client is not initialized");
    return { 
      data: null, 
      error: new Error("Supabase bağlantısı kurulamadı. Lütfen .env dosyasını kontrol edin.") 
    };
  }

  const redirectUrl = `${window.location.origin}/`;
  
  console.log("Calling supabase.auth.signUp...");
  
  let data, error;
  try {
    const result = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirectUrl,
        data: {
          full_name: fullName,
          role: role, // Store role in metadata for trigger
        },
      },
    });
    data = result.data;
    error = result.error;
  } catch (err) {
    console.error("SignUp exception:", err);
    error = err instanceof Error ? err : new Error("Network hatası: Sunucuya bağlanılamadı");
    data = null;
  }

  console.log("SignUp response:", { 
    user: data?.user?.id, 
    session: !!data?.session, 
    error: error?.message 
  });

  // Ensure we have a session (some projects return null session if email confirmation is on)
  let session = data?.session ?? null;
  if (!session && email && password) {
    const sessionResult = await supabase.auth.signInWithPassword({ email, password });
    session = sessionResult.data.session ?? null;
  }

  if (!session || !session.user) {
    return { 
      data, 
      error: new Error("Oturum açılamadı. Lütfen e-posta doğrulamasının kapalı olduğundan emin olun ve tekrar deneyin.") 
    };
  }

  // If signup successful, add role to user_roles table
  if (session.user && !error) {
    console.log("Adding role to user_roles table...");
    try {
      const { data: roleData, error: roleError } = await supabase
        .from("user_roles")
        .insert({
          user_id: session.user.id,
          role: role,
        })
        .select();

      console.log("Role insert response:", { roleData, roleError });

      if (roleError) {
        console.error("Error adding user role:", roleError);
        console.error("Role error details:", {
          message: roleError.message,
          details: roleError.details,
          hint: roleError.hint,
          code: roleError.code
        });
        // Return original signup data but with role error
        return { 
          data, 
          error: roleError || new Error(`Rol eklenirken hata: ${roleError.message}`) 
        };
      }
      
      console.log("Role successfully added!");
    } catch (err) {
      console.error("Exception adding user role:", err);
      return { 
        data, 
        error: err instanceof Error ? err : new Error("Rol eklenirken beklenmeyen bir hata oluştu")
      };
    }
  } else if (error) {
    console.error("SignUp error:", error);
    console.error("SignUp error details:", {
      message: error.message,
      status: error.status,
      name: error.name
    });
  }

  return { data, error };
}

export async function resetPassword(email: string) {
  const redirectUrl = `${window.location.origin}/auth/reset-password`;
  const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: redirectUrl,
  });
  return { data, error };
}

export async function updatePassword(newPassword: string) {
  const { data, error } = await supabase.auth.updateUser({
    password: newPassword,
  });
  return { data, error };
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  return { error };
}

export async function getSession() {
  const { data, error } = await supabase.auth.getSession();
  return { session: data.session, error };
}

export async function getProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();
  
  if (error) {
    console.error("Error fetching profile:", error);
    return null;
  }
  return data;
}

export async function getUserRole(userId: string): Promise<AppRole | null> {
  const { data, error } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .maybeSingle();
  
  if (error) {
    console.error("Error fetching user role:", error);
    return null;
  }
  return data?.role as AppRole | null;
}

export async function updateProfile(userId: string, updates: Partial<Profile>) {
  const { data, error } = await supabase
    .from("profiles")
    .update(updates)
    .eq("id", userId)
    .select()
    .single();
  
  return { data, error };
}
