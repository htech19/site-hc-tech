import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { Loader2, CheckCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function SistemaAuthCallback() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [type, setType] = useState<"success" | "error">("success");

  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        // Obtém o código da URL
        const urlParams = new URLSearchParams(window.location.search);
        const code = urlParams.get("code");
        const typeParam = urlParams.get("type"); // 'recovery' ou 'signup'

        if (code) {
<<<<<<< HEAD
          const { error } = await supabase.auth.exchangeCodeForSession(code);
=======
          const { error } = await supabase.auth.exchangeCodeForSession({ code });
>>>>>>> 61c41315ee635354b025f880b010a85d2d2d8d47
          if (error) throw error;

          if (typeParam === "recovery") {
            setType("success");
            setMessage("Sua senha foi redefinida com sucesso!");
            toast({ title: "Senha Redefinida", description: "Você já pode fazer login com a nova senha." });
          } else {
            setType("success");
            setMessage("Conta verificada com sucesso!");
            toast({ title: "Conta Verificada", description: "Seu e-mail foi confirmado. Faça login para continuar." });
          }
        } else {
          const error = urlParams.get("error");
          if (error) {
            setType("error");
            setMessage(`Erro: ${error}`);
            toast({ title: "Erro de Autenticação", description: error, variant: "destructive" });
          } else {
<<<<<<< HEAD
            setType("success");
=======
            setType("info");
>>>>>>> 61c41315ee635354b025f880b010a85d2d2d8d47
            setMessage("Processando autenticação...");
          }
        }
      } catch (err: any) {
        setType("error");
        setMessage(err.message || "Erro ao processar autenticação");
        toast({ title: "Erro", description: err.message || "Falha na autenticação", variant: "destructive" });
      } finally {
        setLoading(false);
        // Limpa os parâmetros da URL sem recarregar
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    };

    handleAuthCallback();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-muted-foreground">Processando autenticação...</p>
        </div>
      </div>
    );
  }

  const Icon = type === "success" ? CheckCircle : AlertCircle;

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="max-w-md w-full bg-card rounded-xl border border-border p-6 shadow-lg text-center">
        <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 ${
          type === "success" ? "bg-emerald-500/10 text-emerald-500" : "bg-rose-500/10 text-rose-500"
        }`}>
          <Icon className="h-8 w-8" />
        </div>
        <h2 className="text-2xl font-bold text-foreground mb-2">
          {type === "success" ? "Sucesso!" : "Erro"}
        </h2>
        <p className="text-muted-foreground mb-6">{message}</p>
        <Button
          onClick={() => navigate("/sistema/login", { replace: true })}
          className="w-full"
        >
          Ir para o Login
        </Button>
      </div>
    </div>
  );
}