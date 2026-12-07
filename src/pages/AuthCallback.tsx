import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { LoadingSpinner } from "@/sistema/components/LoadingSpinner";
import { AlertCircle, CheckCircle } from "lucide-react";

/**
 * Callback para autenticação OAuth (Google/GitHub).
 * O Supabase redireciona para esta página após login social com ?code=… ou erro.
 * detectSessionInUrl está desligado no cliente para evitar conflito de handshake.
 */
export default function AuthCallback() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const run = async () => {
      // Erro direto do provedor OAuth (ex: redirect_uri_mismatch)
      const error = searchParams.get("error");
      const errorDesc = searchParams.get("error_description");
      if (error) {
        console.error("[OAuth callback] provider erro:", error, errorDesc);
        setStatus("error");
        setErrorMsg(errorDesc || error || "Falha na autenticação.");
        return;
      }

      const code = searchParams.get("code");
      if (!code) {
        console.error("[OAuth callback] nenhum code encontrado na URL");
        setStatus("error");
        setErrorMsg("Nenhum código de autorização recebido.");
        return;
      }

      try {
        const { error: exchangeErr } = await supabase.auth.exchangeCodeForSession(code);
        if (exchangeErr) {
          console.error("[OAuth callback] exchangeCodeForSession falhou:", exchangeErr);
          setStatus("error");
          setErrorMsg(exchangeErr.message || "Erro ao trocar código por sessão.");
          return;
        }
        setStatus("success");
      } catch (e: unknown) {
        console.error("[OAuth callback] exceção inesperada:", e);
        setStatus("error");
        setErrorMsg(e instanceof Error ? e.message : "Erro inesperado na autenticação.");
      }
    };

    run();
  }, [searchParams]);

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="text-center">
          <LoadingSpinner tamanho={32} rotulo="Finalizando autenticação..." />
          <p className="mt-4 text-muted-foreground">Verificando login…</p>
        </div>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-card rounded-xl border border-border p-6 shadow-lg text-center">
          <AlertCircle className="h-10 w-10 text-rose-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-foreground mb-2">Erro de Autenticação</h2>
          <p className="text-muted-foreground mb-6 text-sm">{errorMsg}</p>
          <button
            onClick={() => navigate("/sistema/login", { replace: true })}
            className="inline-flex items-center gap-2 rounded-lg bg-[#00A651] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#00A651]/90 transition-colors"
          >
            Voltar ao login
          </button>
        </div>
      </div>
    );
  }

  // success → redireciona para o painel
  navigate("/sistema", { replace: true });
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="text-center">
        <CheckCircle className="h-10 w-10 text-emerald-500 mx-auto mb-4" />
        <p className="text-muted-foreground">Autenticado com sucesso!</p>
      </div>
    </div>
  );
}
