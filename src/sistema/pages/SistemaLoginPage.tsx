import React from "react";
import { FormEvent, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useSistemaAuth } from "@/sistema/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Mail, Lock, Github, Chrome, Eye, EyeOff, AlertCircle, CheckCircle, Loader2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

/* ============================================================================
 * SCHEMAS DE VALIDAÇÃO (Zod)
 * ============================================================================ */

const emailSchema = z
  .string()
  .min(1, "E-mail é obrigatório")
  .email("Formato de e-mail inválido")
  .max(254, "E-mail muito longo")
  .refine(
    (email) => {
      // Validação extra: não aceita domínios temporários conhecidos
      const disposableDomains = [
        "tempmail.com", "throwaway.email", "10minutemail.com",
        "guerrillamail.com", "mailinator.com", "trashmail.com"
      ];
      const domain = email.split("@")[1]?.toLowerCase();
      return !disposableDomains.includes(domain);
    },
    { message: "E-mails temporários não são permitidos" }
  );

const passwordSchema = z
  .string()
  .min(8, "Senha deve ter no mínimo 8 caracteres")
  .max(128, "Senha muito longa")
  .regex(/[A-Z]/, "Deve conter pelo menos uma letra maiúscula")
  .regex(/[a-z]/, "Deve conter pelo menos uma letra minúscula")
  .regex(/[0-9]/, "Deve conter pelo menos um número")
  .regex(/[^A-Za-z0-9]/, "Deve conter pelo menos um caractere especial (!@#$%^&*)");

const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Senha é obrigatória"),
});

const registerSchema = loginSchema.extend({
  nome: z
    .string()
    .min(2, "Nome deve ter pelo menos 2 caracteres")
    .max(100, "Nome muito longo")
    .regex(/^[a-zA-ZÀ-ÿ\s'-]+$/, "Nome deve conter apenas letras, espaços e hífens"),
  confirmPassword: z.string().min(1, "Confirmação de senha é obrigatória"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Senhas não coincidem",
  path: ["confirmPassword"],
});

type LoginForm = z.infer<typeof loginSchema>;
type RegisterForm = z.infer<typeof registerSchema>;

/* ============================================================================
 * COMPONENTES AUXILIARES
 * ============================================================================ */

function PasswordStrength({ password }: { password?: string }) {
  const pwd = typeof password === 'string' ? password : '';
  const checks = [
    { label: "8+ caracteres", test: pwd.length >= 8 },
    { label: "Maiúscula", test: /[A-Z]/.test(pwd) },
    { label: "Minúscula", test: /[a-z]/.test(pwd) },
    { label: "Número", test: /[0-9]/.test(pwd) },
    { label: "Especial", test: /[^A-Za-z0-9]/.test(pwd) },
  ];
  
  const passed = checks.filter(c => c.test).length;
  const strength = passed <= 1 ? "weak" : passed <= 3 ? "fair" : passed === 4 ? "good" : "strong";
  
  const strengthConfig = {
    weak: { label: "Muito fraca", color: "text-destructive", bg: "bg-destructive/10" },
    fair: { label: "Fraca", color: "text-warning", bg: "bg-warning/10" },
    good: { label: "Boa", color: "text-info", bg: "bg-info/10" },
    strong: { label: "Forte", color: "text-success", bg: "bg-success/10" },
  };
  
  const config = strengthConfig[strength];
  
  if (!pwd) return null;
  
  return (
    <div className="space-y-2 animate-slide-down">
      <div className="flex items-center gap-2">
        <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
          <div 
            className="h-full rounded-full transition-all duration-300"
            style={{ 
              width: `${(passed / 5) * 100}%`,
              backgroundColor: `hsl(var(--${strength === "weak" ? "destructive" : strength === "fair" ? "warning" : strength === "good" ? "info" : "success"}))`
            }}
          />
        </div>
        <span className={`text-xs font-medium ${config.color}`}>{config.label}</span>
      </div>
      <div className="grid grid-cols-2 gap-1.5 text-xs">
        {checks.map((check, i) => (
          <div key={i} className={`flex items-center gap-1.5 ${check.test ? "text-success" : "text-muted-foreground"}`}>
            <CheckCircle className="h-3.5 w-3.5" />
            <span>{check.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const InputWithIcon = React.forwardRef<
  HTMLInputElement,
  React.ComponentProps<typeof Input> & {
    icon: React.ComponentType<{ className?: string }>;
    children?: React.ReactNode;
  }
>(({ icon: Icon, children, className = "", ...props }, ref) => {
  return (
    <div className="relative">
      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-muted-foreground">
        <Icon className="h-5 w-5" />
      </div>
      <Input 
        ref={ref}
        {...props}
        className={['pl-11 pr-10 ', className].filter(Boolean).join('')}
      />
      {children}
    </div>
  );
});
InputWithIcon.displayName = "InputWithIcon";

function ValidationMessage({ message, type = "error" }: { message: string; type?: "error" | "success" }) {
  if (!message) return null;
  const Icon = type === "error" ? AlertCircle : CheckCircle;
  return (
    <div className={`flex items-center gap-2 text-sm animate-slide-down ${type === "error" ? "text-destructive" : "text-success"}`}>
      <Icon className="h-4 w-4 flex-shrink-0" />
      <span>{message}</span>
    </div>
  );
}

/* ============================================================================
 * PÁGINA DE LOGIN/REGISTRO PRINCIPAL
 * ============================================================================ */

export default function SistemaLoginPage() {
  const { session, loading } = useSistemaAuth();
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<"google" | "github" | null>(null);
  
  // Formulário de Login
  const loginForm = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });
  
  // Formulário de Registro
  const registerForm = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: { nome: "", email: "", password: "", confirmPassword: "" },
  });
  
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Parâmetros de URL para identificar ação de logout ou troca de conta
  const searchParams = new URLSearchParams(window.location.search);
  const isTrocar = searchParams.get("trocar") === "1";
  const isLogout = searchParams.get("logout") === "1";

  // Erro retornado pelo provedor OAuth (redirect_uri_mismatch, etc.)
  const oauthError = searchParams.get("error");
  const oauthErrorDesc = searchParams.get("error_description");
  if (oauthError && !serverError) {
    setServerError(`${oauthError}: ${oauthErrorDesc || ""}`.trim());
    window.history.replaceState({}, document.title, window.location.pathname);
  }

  // Se o usuário solicitou sair ou trocar, não redireciona de volta mesmo com sessão residual
  if (!loading && session && !isTrocar && !isLogout) {
    return <Navigate to="/sistema" replace />;
  }

  const handleLoginSubmit = loginForm.handleSubmit(async (data) => {
    setIsSubmitting(true);
    setServerError(null);
    
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: data.email.trim().toLowerCase(),
        password: data.password,
      });
      
      if (error) {
        // Mapear erros do Supabase para mensagens amigáveis
        const errorMessages: Record<string, string> = {
          "Invalid login credentials": "E-mail ou senha inválidos",
          "Email not confirmed": "E-mail não confirmado. Verifique sua caixa de entrada.",
          "Too many requests": "Muitas tentativas. Aguarde alguns minutos.",
          "User not found": "Usuário não encontrado",
        };
        setServerError(errorMessages[error.message] || "Erro ao entrar. Tente novamente.");
        return;
      }
      
      toast({ title: "Bem-vindo!", description: "Login realizado com sucesso" });
      navigate("/sistema", { replace: true });
    } catch {
      setServerError("Erro de conexão. Verifique sua internet.");
    } finally {
      setIsSubmitting(false);
    }
  });

  const handleRegisterSubmit = registerForm.handleSubmit(async (data) => {
    setIsSubmitting(true);
    setServerError(null);
    
    try {
      const { error } = await supabase.auth.signUp({
        email: data.email.trim().toLowerCase(),
        password: data.password,
        options: {
          data: {
            full_name: data.nome.trim(),
          },
          emailRedirectTo: `${window.location.origin}/sistema/auth/callback`,
        },
      });
      
      if (error) {
        const errorMessages: Record<string, string> = {
          "User already registered": "Este e-mail já está cadastrado",
          "Invalid email": "E-mail inválido",
          "Password should be at least 6 characters": "Senha muito curta",
          "Signup requires a valid redirect URL": "Erro de configuração. Contate o suporte.",
        };
        setServerError(errorMessages[error.message] || "Erro ao criar conta. Tente novamente.");
        return;
      }
      
      toast({ 
        title: "Conta criada!", 
        description: "Verifique seu e-mail para confirmar a conta." 
      });
      setIsRegister(false);
      registerForm.reset();
    } catch {
      setServerError("Erro de conexão. Verifique sua internet.");
    } finally {
      setIsSubmitting(false);
    }
  });

  const handleOAuthLogin = async (provider: "google" | "github") => {
    setOauthLoading(provider);
    setServerError(null);

    try {
      // Garante que não haja estado antigo de sessão pendente antes de iniciar novo fluxo OAuth
      await supabase.auth.signOut({ scope: "global" }).catch(() => undefined);

      const redirectTo = `${window.location.origin}/sistema/auth/callback`;
      const startTime = Date.now();
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo,
          skipBrowserRedirect: false,
        },
      });

      // Se o Supabase retornou erro ANTES de redirecionar, exibe na tela.
      // Isso captura erros como "redirect_uri_mismatch" que vêm do próprio
      // servidor GoTrue sem precisar esperar o redirecionamento do navegador.
      if (error) {
        const ms = Date.now() - startTime;
        console.error(
          `[OAuth] ${provider} falhou direto no client (${ms}ms):`,
          error.code, error.message
        );
        setServerError(`Erro ao conectar com ${provider}: ${error.message}`);
        return;
      }

      // Se chegou aqui sem erro, o redirecionamento já está ocorrendo.
      // Mostramos apenas um spinner rápido até a página carregar.
      console.log(`[OAuth] ${provider} redirecionando...`);
    } catch (e: unknown) {
      console.error("[OAuth] exceção inesperada:", e);
      setServerError("Erro de conexão. Tente novamente.");
    } finally {
      setOauthLoading(null);
    }
  };

  const switchMode = () => {
    setIsRegister((prev) => !prev);
    setServerError(null);
    loginForm.reset();
    registerForm.reset();
  };

  const watchedPassword = registerForm.watch("password");

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-12">
      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-primary/5 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-accent/5 rounded-full blur-3xl -translate-x-1/2 translate-y-1/2" />
        <div className="absolute top-1/2 left-1/2 w-[500px] h-[500px] bg-primary/3 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 opacity-30" />
      </div>

      <div className="relative w-full max-w-md animate-fade-in">
        {/* Logo/Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent mb-4 shadow-lg shadow-primary/25">
            <span className="text-2xl font-black text-primary-foreground tracking-tight">HC</span>
          </div>
          <h1 className="text-3xl font-bold text-foreground tracking-tight">
            HC <span className="text-primary">TECH</span>
          </h1>
          <p className="text-muted-foreground mt-2">
            {isRegister ? "Crie sua conta para acessar o sistema" : "Acesse o painel de gestão"}
          </p>
        </div>

        {/* Card Principal */}
        <Card className="card-elevated glass-strong border-border/50 overflow-hidden">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-2xl font-bold text-foreground">
              {isRegister ? "Criar conta" : "Entrar no sistema"}
            </CardTitle>
            <CardDescription className="text-muted-foreground">
              {isRegister 
                ? "Preencha seus dados para começar" 
                : "Digite seu e-mail de acesso (ex: voce@gmail.com)"
              }
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Mensagem de Logout ou Troca de Usuário */}
            {isLogout && !serverError && (
              <div className="flex items-center gap-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-emerald-400 text-sm animate-slide-down">
                <CheckCircle className="h-5 w-5 flex-shrink-0" />
                <span>Você saiu do sistema com segurança.</span>
              </div>
            )}
            {isTrocar && !serverError && (
              <div className="flex items-center gap-3 rounded-lg border border-primary/30 bg-primary/10 p-3 text-primary text-sm animate-slide-down">
                <CheckCircle className="h-5 w-5 flex-shrink-0" />
                <span>Sessão anterior finalizada. Digite o e-mail e senha do novo usuário.</span>
              </div>
            )}

            {/* Server Error Alert */}
            {serverError && (
              <div className="alert-destructive animate-slide-down" role="alert">
                <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
                <p className="text-sm">{serverError}</p>
              </div>
            )}

            {/* Social Login Buttons */}
            <div className="space-y-2">
              <Button
                variant="outline"
                className="w-full gap-2 bg-card/50 hover:bg-secondary/50 border-border/50"
                onClick={() => handleOAuthLogin("google")}
                disabled={isSubmitting || oauthLoading === "google"}
              >
                <svg className="h-5 w-5" viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="currentColor"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                <span>{oauthLoading === "google" ? "Conectando..." : "Continuar com Google"}</span>
              </Button>
              
              <Button
                variant="outline"
                className="w-full gap-2 bg-card/50 hover:bg-secondary/50 border-border/50"
                onClick={() => handleOAuthLogin("github")}
                disabled={isSubmitting || oauthLoading === "github"}
              >
                <Github className="h-5 w-5" />
                <span>{oauthLoading === "github" ? "Conectando..." : "Continuar com GitHub"}</span>
              </Button>
            </div>

            {/* Divider */}
            <div className="divider">ou</div>

            {/* Formulário */}
            {isRegister ? (
              <form onSubmit={handleRegisterSubmit} className="space-y-5" noValidate>
                <div className="form-field">
                  <Label htmlFor="nome" className="label-base">
                    Nome completo
                  </Label>
                  <InputWithIcon
                    icon={Mail}
                    id="nome"
                    placeholder="João Silva"
                    autoComplete="name"
                    {...registerForm.register("nome")}
                    aria-invalid={!!registerForm.formState.errors.nome}
                    className={registerForm.formState.errors.nome ? "input-error" : ""}
                  />
                  <ValidationMessage message={registerForm.formState.errors.nome?.message} />
                </div>

                <div className="form-field">
                  <Label htmlFor="email" className="label-base">
                    E-mail
                  </Label>
                  <InputWithIcon
                    icon={Mail}
                    id="email"
                    type="email"
                    placeholder="voce@gmail.com"
                    autoComplete="email"
                    {...registerForm.register("email")}
                    aria-invalid={!!registerForm.formState.errors.email}
                    className={registerForm.formState.errors.email ? "input-error" : registerForm.formState.isValid ? "input-success" : ""}
                  />
                  <ValidationMessage 
                    message={registerForm.formState.errors.email?.message} 
                    type={registerForm.formState.isValid && registerForm.watch("email") ? "success" : "error"}
                  />
                </div>

                <div className="form-field">
                  <Label htmlFor="password" className="label-base">
                    Senha
                  </Label>
                  <InputWithIcon
                    icon={Lock}
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    autoComplete="new-password"
                    {...registerForm.register("password")}
                    aria-invalid={!!registerForm.formState.errors.password}
                    className={registerForm.formState.errors.password ? "input-error" : ""}
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-[38px] text-muted-foreground hover:text-foreground transition-colors"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                  <ValidationMessage message={registerForm.formState.errors.password?.message} />
                  <PasswordStrength password={watchedPassword} />
                </div>

                <div className="form-field">
                  <Label htmlFor="confirmPassword" className="label-base">
                    Confirmar senha
                  </Label>
                  <InputWithIcon
                    icon={Lock}
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="••••••••"
                    autoComplete="new-password"
                    {...registerForm.register("confirmPassword")}
                    aria-invalid={!!registerForm.formState.errors.confirmPassword}
                    className={registerForm.formState.errors.confirmPassword ? "input-error" : ""}
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-[38px] text-muted-foreground hover:text-foreground transition-colors"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label={showConfirmPassword ? "Ocultar senha" : "Mostrar senha"}
                  >
                    {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                  <ValidationMessage message={registerForm.formState.errors.confirmPassword?.message} />
                </div>

                {/* Termos */}
                <div className="form-field">
                  <div className="flex items-start gap-2">
                    <input
                      type="checkbox"
                      id="terms"
                      required
                      className="checkbox-base mt-0.5"
                    />
                    <Label htmlFor="terms" className="text-sm text-muted-foreground leading-relaxed mt-0.5">
                      Aceito os <a href="#" className="text-primary hover:underline">Termos de Uso</a> e a{" "}
                      <a href="#" className="text-primary hover:underline">Política de Privacidade</a>
                    </Label>
                  </div>
                </div>

                <Button
                  type="submit"
                  className="btn-primary w-full btn-lg"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Criando conta...
                    </>
                  ) : (
                    "Criar conta"
                  )}
                </Button>
              </form>
            ) : (
              <form onSubmit={handleLoginSubmit} className="space-y-5" noValidate>
                <div className="form-field">
                  <Label htmlFor="email" className="label-base">
                    E-mail
                  </Label>
                  <InputWithIcon
                    icon={Mail}
                    id="email"
                    type="email"
                    placeholder="voce@gmail.com"
                    autoComplete="email"
                    {...loginForm.register("email")}
                    aria-invalid={!!loginForm.formState.errors.email}
                    className={loginForm.formState.errors.email ? "input-error" : ""}
                  />
                  <ValidationMessage message={loginForm.formState.errors.email?.message} />
                </div>

                <div className="form-field">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password" className="label-base mb-0">
                      Senha
                    </Label>
                    <a 
                      href="#"
                      className="text-xs text-primary hover:underline"
                    >
                      Esqueci a senha
                    </a>
                  </div>
                  <InputWithIcon
                    icon={Lock}
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    {...loginForm.register("password")}
                    aria-invalid={!!loginForm.formState.errors.password}
                    className={loginForm.formState.errors.password ? "input-error" : ""}
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-[38px] text-muted-foreground hover:text-foreground transition-colors"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                  <ValidationMessage message={loginForm.formState.errors.password?.message} />
                </div>

                <Button
                  type="submit"
                  className="btn-primary w-full btn-lg"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Entrando...
                    </>
                  ) : (
                    "Entrar"
                  )}
                </Button>
              </form>
            )}

            {/* Switch Mode */}
            <p className="text-center text-sm text-muted-foreground">
              {isRegister ? "Já tem conta?" : "Não tem conta?"}{" "}
              <button
                type="button"
                onClick={switchMode}
                className="text-primary font-medium hover:underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
              >
                {isRegister ? "Faça login" : "Crie uma conta"}
              </button>
            </p>

            {/* Info Badge */}
            <div className="badge-info text-center w-full justify-center">
              <span className="text-xs">
                Acesso restrito a colaboradores HC TECH
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center mt-6 text-xs text-muted-foreground/60">
          <p>HC TECH - Sistema de Gestão de Assistência Técnica</p>
          <p className="mt-1">v2.0.0 · {new Date().getFullYear()}</p>
        </div>
      </div>
    </div>
  );
}