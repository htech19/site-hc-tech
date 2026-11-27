import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Session, User } from "@supabase/supabase-js";

type AuthCtx = {
  session: Session | null;
  user: User | null;
  loading: boolean;
  signOut: () => Promise<void>;
  trocarUsuario: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ success: boolean }>;
};

const Ctx = createContext<AuthCtx>({
  session: null,
  user: null,
  loading: true,
  signOut: async () => {},
  trocarUsuario: async () => {},
  resetPassword: async () => ({ success: false }),
});

/** Remove todos os tokens e sessões locais do Supabase */
function limparArmazenamentoLocal() {
  try {
    const chavesParaRemover: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && (k.startsWith("sb-") || k.includes("supabase") || k.includes("auth"))) {
        chavesParaRemover.push(k);
      }
    }
    chavesParaRemover.forEach((k) => localStorage.removeItem(k));
    sessionStorage.clear();
  } catch (err) {
    console.error("Erro ao limpar armazenamento:", err);
  }
}

export function SistemaAuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s);
      setLoading(false);
    });

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signOut = async () => {
    try {
      await supabase.auth.signOut({ scope: "local" });
    } catch (e) {
      console.error("Erro ao deslogar:", e);
    } finally {
      limparArmazenamentoLocal();
      setSession(null);
      window.location.href = "/sistema/login?logout=1";
    }
  };

  const trocarUsuario = async () => {
    try {
      await supabase.auth.signOut({ scope: "local" });
    } catch (e) {
      console.error("Erro ao encerrar sessão para troca:", e);
    } finally {
      limparArmazenamentoLocal();
      setSession(null);
      window.location.href = "/sistema/login?trocar=1";
    }
  };

  const resetPassword = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/sistema/auth/callback`,
    });
    if (error) throw error;
    return { success: true };
  };

  return (
    <Ctx.Provider
      value={{
        session,
        user: session?.user ?? null,
        loading,
        signOut,
        trocarUsuario,
        resetPassword,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export const useSistemaAuth = () => useContext(Ctx);
