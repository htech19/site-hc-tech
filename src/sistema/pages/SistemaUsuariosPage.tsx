import React, { useEffect, useState, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useSistemaAuth } from "@/sistema/auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Shield,
  User,
  ShieldCheck,
  ShieldAlert,
  Trash2,
  Pencil,
  Share2,
  Plus,
  Search,
  X,
  Copy,
  Check,
  RefreshCw,
  Mail,
  Phone,
  IdCard,
  Calendar,
  Sparkles,
  Users,
  UserCheck,
  AlertTriangle,
  ExternalLink,
  Loader2,
<<<<<<< HEAD
  KeyRound,
  Send,
  Eye,
  EyeOff,
} from "lucide-react";

// O banco suporta apenas "user" e "admin" (app_role enum).
// A UI permite visualizar mais perfis para compatibilidade com dados legados,
// mas novos cadastros só podem ser "user" ou "admin".
=======
} from "lucide-react";

>>>>>>> 61c41315ee635354b025f880b010a85d2d2d8d47
export type Usuario = {
  id: string;
  email: string | null;
  nome: string;
  cpf_cnpj: string | null;
  telefone: string | null;
  avatar_url: string | null;
  role: "user" | "admin" | "manager" | "super_admin" | "viewer";
  created_at: string;
  updated_at: string;
};

/* ============================================================================
 * UTILITÁRIOS DE FORMATAÇÃO E MÁSCARAS
 * ============================================================================ */

function formatarDocumento(valor: string | null | undefined): string {
  if (!valor) return "Não informado";
  const limpo = valor.replace(/\D/g, "");
  if (limpo.length === 11) {
    return limpo.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
  }
  if (limpo.length === 14) {
    return limpo.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5");
  }
  return valor;
}

function formatarTelefone(valor: string | null | undefined): string {
  if (!valor) return "Não informado";
  const limpo = valor.replace(/\D/g, "");
  if (limpo.length === 11) {
    return limpo.replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3");
  }
  if (limpo.length === 10) {
    return limpo.replace(/(\d{2})(\d{4})(\d{4})/, "($1) $2-$3");
  }
  return valor;
}

function formatarData(dataIso: string | null | undefined): string {
  if (!dataIso) return "Data não disponível";
  try {
    return new Date(dataIso).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return dataIso;
  }
}

function obterIniciais(nome: string): string {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return "HC";
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
}

const roleConfig: Record<
  Usuario["role"],
  { rotulo: string; bg: string; text: string; borda: string; icone: typeof Shield; gradiente: string }
> = {
  super_admin: {
    rotulo: "Super Admin",
    bg: "bg-purple-500/10",
    text: "text-purple-400",
    borda: "border-purple-500/30",
    icone: ShieldCheck,
    gradiente: "from-purple-600 to-indigo-600",
  },
  admin: {
    rotulo: "Administrador",
    bg: "bg-red-500/10",
    text: "text-red-400",
    borda: "border-red-500/30",
    icone: ShieldAlert,
    gradiente: "from-red-600 to-rose-600",
  },
  manager: {
    rotulo: "Gerente",
    bg: "bg-blue-500/10",
    text: "text-blue-400",
    borda: "border-blue-500/30",
    icone: Shield,
    gradiente: "from-blue-600 to-cyan-600",
  },
  user: {
    rotulo: "Usuário",
    bg: "bg-emerald-500/10",
    text: "text-emerald-400",
    borda: "border-emerald-500/30",
    icone: User,
    gradiente: "from-emerald-600 to-teal-600",
  },
  viewer: {
    rotulo: "Visualizador",
    bg: "bg-zinc-500/10",
    text: "text-zinc-400",
    borda: "border-zinc-500/30",
    icone: User,
    gradiente: "from-zinc-600 to-slate-600",
  },
};

/* ============================================================================
 * MODAL DE CRIAÇÃO / EDIÇÃO DE USUÁRIO
 * ============================================================================ */

export type ModalUsuarioProps = {
  usuario: Usuario | null;
  onClose: () => void;
  onSalvo: () => void;
<<<<<<< HEAD
  /** Perfil padrão ao criar novo usuário (padrão: "viewer"). */
  defaultRole?: Usuario["role"];
};

export function ModalUsuario({ usuario, onClose, onSalvo, defaultRole = "viewer" }: ModalUsuarioProps) {
=======
};

export function ModalUsuario({ usuario, onClose, onSalvo }: ModalUsuarioProps) {
>>>>>>> 61c41315ee635354b025f880b010a85d2d2d8d47
  const [nome, setNome] = useState(usuario?.nome || "");
  const [email, setEmail] = useState(usuario?.email || "");
  const [emailConfirmar, setEmailConfirmar] = useState(usuario?.email || "");
  const [senha, setSenha] = useState("");
  const [senhaConfirmar, setSenhaConfirmar] = useState("");
  const [cpfCnpj, setCpfCnpj] = useState(usuario?.cpf_cnpj || "");
  const [telefone, setTelefone] = useState(usuario?.telefone || "");
<<<<<<< HEAD
  const [role, setRole] = useState<Usuario["role"]>(usuario?.role || defaultRole);
=======
  const [role, setRole] = useState<Usuario["role"]>(usuario?.role || "user");
>>>>>>> 61c41315ee635354b025f880b010a85d2d2d8d47
  const [saving, setSaving] = useState(false);

  const isValidEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

  const gerarSenhaAutomatica = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%";
    let gerada = "";
    for (let i = 0; i < 12; i++) {
      gerada += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setSenha(gerada);
    setSenhaConfirmar(gerada);
    navigator.clipboard.writeText(gerada);
    toast({
      title: "Senha segura gerada e copiada!",
      description: `Senha: ${gerada}`,
    });
  };

  const lidarComCpfCnpjChange = (v: string) => {
    const digitos = v.replace(/\D/g, "").slice(0, 14);
    if (digitos.length <= 11) {
      const formatado = digitos
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
      setCpfCnpj(formatado);
    } else {
      const formatado = digitos
        .replace(/(\d{2})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{4})(\d)/, "$1/$2")
        .replace(/(\d{4})(\d{1,2})$/, "$1-$2");
      setCpfCnpj(formatado);
    }
  };

  const lidarComTelefoneChange = (v: string) => {
    const digitos = v.replace(/\D/g, "").slice(0, 11);
    if (digitos.length <= 10) {
      const formatado = digitos
        .replace(/(\d{2})(\d)/, "($1) $2")
        .replace(/(\d{4})(\d)/, "$1-$2");
      setTelefone(formatado);
    } else {
      const formatado = digitos
        .replace(/(\d{2})(\d)/, "($1) $2")
        .replace(/(\d{5})(\d)/, "$1-$2");
      setTelefone(formatado);
    }
  };

  const salvar = async () => {
    if (!nome.trim() || !email.trim()) {
      toast({ title: "Preencha nome e e-mail", variant: "destructive" });
      return;
    }
    if (!isValidEmail(email.trim())) {
      toast({ title: "E-mail inválido", variant: "destructive" });
      return;
    }
    if (email.trim() !== emailConfirmar.trim()) {
      toast({ title: "E-mails não coincidem", variant: "destructive" });
      return;
    }
    if (!usuario && (!senha || senha.length < 8)) {
      toast({ title: "Senha deve ter pelo menos 8 caracteres", variant: "destructive" });
      return;
    }
    if (!usuario && senha !== senhaConfirmar) {
      toast({ title: "Senhas não coincidem", variant: "destructive" });
      return;
    }

    setSaving(true);
    try {
      const docLimpo = cpfCnpj.replace(/\D/g, "") || null;
      const telLimpo = telefone.replace(/\D/g, "") || null;

      if (usuario) {
<<<<<<< HEAD
        // Atualização dos dados do usuário na tabela user_roles
        const { error: rolesError } = await supabase
=======
        // Atualização dos dados do usuário
        const { error } = await supabase
>>>>>>> 61c41315ee635354b025f880b010a85d2d2d8d47
          .from("user_roles")
          .update({
            nome: nome.trim(),
            email: email.trim().toLowerCase(),
            cpf_cnpj: docLimpo,
            telefone: telLimpo,
            role,
          })
          .eq("user_id", usuario.id);
<<<<<<< HEAD
        if (rolesError) throw rolesError;

        // Atualizar senha no Auth (se fornecida)
        if (senha.length >= 8) {
          const session = await supabase.auth.getSession();
          const pwdResp = await fetch(
            `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/update-user-password`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${session.data.session?.access_token || ""}`,
              },
              body: JSON.stringify({ userId: usuario.id, newPassword: senha }),
            }
          );
          const pwdResult = await pwdResp.json();
          if (pwdResult.error) throw new Error(pwdResult.error);
        }

=======

        if (error) throw error;
>>>>>>> 61c41315ee635354b025f880b010a85d2d2d8d47
        toast({ title: "Usuário atualizado com sucesso!" });
      } else {
        // Criação via Edge Function administrativa
        const session = await supabase.auth.getSession();
        const response = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/create-user`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${session.data.session?.access_token || ""}`,
            },
            body: JSON.stringify({
              nome: nome.trim(),
              email: email.trim().toLowerCase(),
              password: senha,
              role,
              cpf_cnpj: docLimpo,
              telefone: telLimpo,
            }),
          }
        );

        const result = await response.json();
        if (result.error) throw new Error(result.error);

        toast({
          title: "Usuário criado com sucesso!",
          description: `Credenciais enviadas para ${email}`,
        });
      }

      onClose();
      onSalvo();
    } catch (error: any) {
      toast({
        title: "Erro ao salvar usuário",
        description: error.message || "Tente novamente mais tarde.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <DialogContent className="max-w-lg border-border bg-card">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2 text-xl font-bold text-foreground">
          {usuario ? <Pencil className="h-5 w-5 text-primary" /> : <Plus className="h-5 w-5 text-primary" />}
          {usuario ? "Editar Usuário" : "Novo Usuário"}
        </DialogTitle>
        <DialogDescription>
          {usuario
            ? "Modifique os dados e permissões do usuário cadastrado."
            : "Preencha as informações para conceder acesso ao sistema."}
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-4 py-2">
        {/* Nome */}
        <div>
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            Nome Completo *
          </label>
          <Input
            placeholder="Ex: Carlos Eduardo Silveira"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            className="mt-1"
          />
        </div>

        {/* E-mail e Confirmação */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              E-mail *
            </label>
            <Input
              placeholder="usuario@empresa.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              disabled={!!usuario}
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Confirmar E-mail *
            </label>
            <Input
              placeholder="usuario@empresa.com"
              value={emailConfirmar}
              onChange={(e) => setEmailConfirmar(e.target.value)}
              type="email"
              disabled={!!usuario}
              className="mt-1"
            />
          </div>
        </div>

        {/* Senha e Confirmação (apenas na criação) */}
        {!usuario && (
          <div className="space-y-2 rounded-lg border border-border/60 bg-secondary/20 p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-foreground">Definição de Senha Inicial</span>
              <button
                type="button"
                onClick={gerarSenhaAutomatica}
                className="inline-flex items-center gap-1 text-xs text-primary hover:underline font-medium"
              >
                <Sparkles className="h-3 w-3" /> Gerar senha forte
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Input
                  placeholder="Senha (mín. 8 caracteres) *"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  type="password"
                />
              </div>
              <div>
                <Input
                  placeholder="Confirmar senha *"
                  value={senhaConfirmar}
                  onChange={(e) => setSenhaConfirmar(e.target.value)}
                  type="password"
                />
              </div>
            </div>
          </div>
        )}

        {/* CPF/CNPJ e Telefone */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              CPF ou CNPJ
            </label>
            <Input
              placeholder="000.000.000-00"
              value={cpfCnpj}
              onChange={(e) => lidarComCpfCnpjChange(e.target.value)}
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Telefone / WhatsApp
            </label>
            <Input
              placeholder="(11) 98888-7777"
              value={telefone}
              onChange={(e) => lidarComTelefoneChange(e.target.value)}
              type="tel"
              className="mt-1"
            />
          </div>
        </div>

        {/* Perfil de Acesso */}
        <div>
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            Perfil de Permissão *
          </label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as Usuario["role"])}
            className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="super_admin">Super Admin (Acesso irrestrito a configurações e módulos)</option>
            <option value="admin">Administrador (Gestão de ordens, financeiro e usuários)</option>
            <option value="manager">Gerente (Gestão de equipe e aprovações)</option>
            <option value="user">Usuário Operacional (Criação e edição de OS e clientes)</option>
            <option value="viewer">Visualizador (Somente leitura)</option>
          </select>
        </div>
      </div>

      <DialogFooter className="gap-2 sm:gap-0">
        <Button variant="outline" onClick={onClose} disabled={saving}>
          Cancelar
        </Button>
        <Button onClick={salvar} disabled={saving} className="bg-primary text-primary-foreground font-semibold">
          {saving ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Salvando...
            </>
          ) : usuario ? (
            "Salvar Alterações"
          ) : (
            "Criar Usuário"
          )}
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}

/* ============================================================================
 * MODAL DE COMPARTILHAMENTO DE ACESSO
 * ============================================================================ */

function ModalCompartilhar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [copiado, setCopiado] = useState(false);
  const urlLogin = `${window.location.origin}/sistema/login`;
  const textoConvite = `Olá! Você recebeu acesso ao sistema de gestão da HC TECH.\n\nLink de login: ${urlLogin}\nUtilize seu e-mail cadastrado e sua senha inicial para acessar.\n\nEm caso de dúvidas, contate o administrador.`;

  const copiarTexto = () => {
    navigator.clipboard.writeText(textoConvite);
    setCopiado(true);
    toast({
      title: "Convite copiado!",
      description: "Cole no WhatsApp ou envie por e-mail para o colaborador.",
    });
    setTimeout(() => setCopiado(false), 2500);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md border-border bg-card">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg font-bold text-foreground">
            <Share2 className="h-5 w-5 text-primary" /> Compartilhar Acesso ao Sistema
          </DialogTitle>
          <DialogDescription>
            Envie as instruções de acesso direto aos novos integrantes da equipe.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-2">
          <div className="rounded-lg border border-border bg-secondary/30 p-3 text-xs font-mono text-muted-foreground whitespace-pre-line leading-relaxed">
            {textoConvite}
          </div>
          <p className="text-xs text-muted-foreground">
            O colaborador poderá redefinir a senha no primeiro login ou pela barra lateral do sistema.
          </p>
        </div>

        <DialogFooter className="flex-row gap-2 justify-end">
          <Button variant="outline" onClick={onClose}>
            Fechar
          </Button>
          <Button onClick={copiarTexto} className="gap-2 bg-primary text-primary-foreground font-semibold">
            {copiado ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copiado ? "Copiado!" : "Copiar Instruções"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ============================================================================
 * MODAL DE CONFIRMAÇÃO DE EXCLUSÃO
 * ============================================================================ */

function ModalExcluir({
  usuario,
  onClose,
  onConfirmar,
  excluindo,
}: {
  usuario: Usuario | null;
  onClose: () => void;
  onConfirmar: () => void;
  excluindo: boolean;
}) {
  if (!usuario) return null;

  return (
    <Dialog open={!!usuario} onOpenChange={onClose}>
      <DialogContent className="max-w-md border-border bg-card">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg font-bold text-destructive">
            <AlertTriangle className="h-5 w-5" /> Confirmar Exclusão de Usuário
          </DialogTitle>
          <DialogDescription className="pt-2 text-foreground">
            Deseja realmente remover o acesso de{" "}
            <strong className="text-foreground">{usuario.nome}</strong> ({usuario.email})?
          </DialogDescription>
        </DialogHeader>
        <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-xs text-destructive">
          Esta operação revoga permanentemente as credenciais e remove as permissões do usuário no banco de dados.
        </div>
        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={onClose} disabled={excluindo}>
            Cancelar
          </Button>
          <Button
            variant="destructive"
            onClick={onConfirmar}
            disabled={excluindo}
            className="font-semibold"
          >
            {excluindo ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Removendo...
              </>
            ) : (
              "Sim, Excluir Usuário"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ============================================================================
<<<<<<< HEAD
 * MODAL DE ALTERAÇÃO DE SENHA DO USUÁRIO (admin → outro usuário)
 * ============================================================================ */

function ModalEditarSenhaUsuario({
  open,
  onClose,
  usuario,
  onSalvo,
}: {
  open: boolean;
  onClose: () => void;
  usuario: Usuario | null;
  onSalvo: () => void;
}) {
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [mostrar, setMostrar] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setNovaSenha("");
      setConfirmarSenha("");
      setMostrar(false);
      setErro(null);
    }
  }, [open]);

  const enviar = async () => {
    if (!usuario) return;
    if (novaSenha.length < 8) {
      setErro("A nova senha deve ter pelo menos 8 caracteres.");
      return;
    }
    if (novaSenha !== confirmarSenha) {
      setErro("As senhas não coincidem.");
      return;
    }
    setEnviando(true);
    setErro(null);
    try {
      const session = await supabase.auth.getSession();
      const resp = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/update-user-password`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.data.session?.access_token || ""}`,
          },
          body: JSON.stringify({ userId: usuario.id, newPassword: novaSenha }),
        }
      );
      const result = await resp.json();
      if (result.error) throw new Error(result.error);
      toast({ title: "Senha atualizada com sucesso!" });
      onClose();
      onSalvo();
    } catch (e: any) {
      setErro(e.message || "Erro ao atualizar senha.");
    } finally {
      setEnviando(false);
    }
  };

  if (!usuario) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md border-border bg-card">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg font-bold text-foreground">
            <KeyRound className="h-5 w-5 text-primary" />
            Alterar Senha — {usuario.nome}
          </DialogTitle>
          <DialogDescription>
            Defina uma nova senha para o usuário selecionado. O acesso imediato passará a usar a nova credencial.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-2">
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Nova Senha
            </label>
            <div className="relative mt-1">
              <Input
                type={mostrar ? "text" : "password"}
                value={novaSenha}
                onChange={(e) => setNovaSenha(e.target.value)}
                placeholder="Mínimo 8 caracteres"
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setMostrar((v) => !v)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition"
                aria-label={mostrar ? "Ocultar senha" : "Mostrar senha"}
              >
                {mostrar ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Confirmar Nova Senha
            </label>
            <Input
              type={mostrar ? "text" : "password"}
              value={confirmarSenha}
              onChange={(e) => setConfirmarSenha(e.target.value)}
              placeholder="Repita a nova senha"
              className="mt-1"
            />
          </div>

          {erro && <p className="text-xs text-destructive">{erro}</p>}

          <div className="rounded-lg border border-amber-500/20 bg-amber-500/10 p-3 text-xs text-amber-700 dark:text-amber-400">
            O usuário perderá a sessão ativa assim que a senha for alterada.
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={onClose} disabled={enviando}>
            Cancelar
          </Button>
          <Button
            onClick={enviar}
            disabled={enviando}
            className="bg-primary text-primary-foreground font-semibold"
          >
            {enviando ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Atualizando…
              </>
            ) : (
              "Atualizar Senha"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ============================================================================
 * MODAL DE ENVIO DE LINK DE ACESSO / RECUPERAÇÃO
 * ============================================================================ */

function ModalEnviarLinkAcesso({
  open,
  onClose,
  usuario,
}: {
  open: boolean;
  onClose: () => void;
  usuario: Usuario | null;
}) {
  const [enviando, setEnviando] = useState(false);
  const [sucesso, setSucesso] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [linkGerado, setLinkGerado] = useState("");

  useEffect(() => {
    if (open) {
      setSucesso(false);
      setErro(null);
      setLinkGerado("");
    }
  }, [open]);

  const enviarLink = async () => {
    if (!usuario || !usuario.email) return;
    setEnviando(true);
    setErro(null);
    try {
      const session = await supabase.auth.getSession();
      const resp = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-auth-link`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.data.session?.access_token || ""}`,
          },
          body: JSON.stringify({ email: usuario.email.toLowerCase() }),
        }
      );
      const result = await resp.json();
      if (result.error) throw new Error(result.error);
      setSucesso(true);
      if (result.url) setLinkGerado(result.url);
    } catch (e: any) {
      setErro(e.message || "Erro ao enviar o link.");
    } finally {
      setEnviando(false);
    }
  };

  if (!usuario) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md border-border bg-card">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg font-bold text-foreground">
            <Send className="h-5 w-5 text-primary" />
            Enviar Link de Acesso
          </DialogTitle>
          <DialogDescription>
            Um e-mail de recuperação/definição de senha será enviado para{" "}
            <strong>{usuario.email}</strong>.
          </DialogDescription>
        </DialogHeader>

        <div className="py-2 space-y-3">
          {!sucesso && !erro && (
            <div className="rounded-lg border border-border bg-secondary/20 p-3 text-xs text-muted-foreground">
              O usuário receberá um e-mail com um link seguro para criar ou redefinir sua senha no sistema.
              O link expira após algumas horas.
            </div>
          )}

          {sucesso && !linkGerado && (
            <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-700 dark:text-emerald-400">
              ✓ Link de recuperação enviado com sucesso para {usuario.email}.
            </div>
          )}

          {sucesso && linkGerado && (
            <div className="space-y-2">
              <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-700 dark:text-emerald-400">
                ✓ Link de recuperação gerado. Se o e-mail não for recebido,
                copie o link abaixo e envie ao usuário manualmente:
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  readOnly
                  value={linkGerado}
                  className="flex-1 text-xs px-3 py-2 rounded-md border border-border bg-background text-foreground font-mono truncate"
                />
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    navigator.clipboard.writeText(linkGerado);
                  }}
                  className="shrink-0"
                >
                  Copiar
                </Button>
              </div>
            </div>
          )}

          {erro && <p className="text-xs text-destructive">{erro}</p>}
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={onClose} disabled={enviando}>
            Fechar
          </Button>
          {!sucesso && (
            <Button
              onClick={enviarLink}
              disabled={enviando}
              className="gap-2 bg-primary text-primary-foreground font-semibold"
            >
              {enviando ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Enviando…
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" /> Enviar Link
                </>
              )}
            </Button>
          )}
          {sucesso && (
            <Button onClick={onClose} className="gap-2 bg-emerald-600 text-white font-semibold">
              <Check className="h-4 w-4" /> Concluído
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ============================================================================
=======
>>>>>>> 61c41315ee635354b025f880b010a85d2d2d8d47
 * PÁGINA PRINCIPAL DE GESTÃO DE USUÁRIOS
 * ============================================================================ */

export default function SistemaUsuariosPage() {
  const { session } = useSistemaAuth();
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);
  const [mostrarModal, setMostrarModal] = useState(false);
  const [mostrarCompartilhar, setMostrarCompartilhar] = useState(false);
  const [usuarioEditando, setUsuarioEditando] = useState<Usuario | null>(null);
  const [usuarioParaExcluir, setUsuarioParaExcluir] = useState<Usuario | null>(null);
  const [excluindo, setExcluindo] = useState(false);
<<<<<<< HEAD
  // Modal de alteração de senha (admin → usuário)
  const [mostrarModalSenha, setMostrarModalSenha] = useState(false);
  const [usuarioEditandoSenha, setUsuarioEditandoSenha] = useState<Usuario | null>(null);
  // Modal de envio de link de acesso
  const [mostrarModalLink, setMostrarModalLink] = useState(false);
  const [usuarioParaEnviarLink, setUsuarioParaEnviarLink] = useState<Usuario | null>(null);
=======
>>>>>>> 61c41315ee635354b025f880b010a85d2d2d8d47

  const [busca, setBusca] = useState("");
  const [filtroRole, setFiltroRole] = useState<string>("todos");

  const carregarUsuarios = async () => {
    setLoading(true);
    try {
      const { data: userRoles, error } = await supabase
        .from("user_roles")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      const formatados: Usuario[] = (userRoles || []).map((ur) => ({
        id: ur.user_id,
        email: ur.email || "",
        nome: ur.nome || "Sem nome",
        cpf_cnpj: ur.cpf_cnpj || null,
        telefone: ur.telefone || null,
        avatar_url: ur.avatar_url || null,
        role: (ur.role || "user") as Usuario["role"],
        created_at: ur.created_at,
        updated_at: ur.updated_at,
      }));

      setUsuarios(formatados);
    } catch (error: any) {
      toast({
        title: "Erro ao carregar usuários",
        description: error.message || "Não foi possível sincronizar os dados.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregarUsuarios();
  }, []);

  // Métricas de usuários
  const metricas = useMemo(() => {
    const total = usuarios.length;
    const admins = usuarios.filter((u) => u.role === "admin" || u.role === "super_admin").length;
    const gerentes = usuarios.filter((u) => u.role === "manager").length;
    const operacionais = usuarios.filter((u) => u.role === "user" || u.role === "viewer").length;
    return { total, admins, gerentes, operacionais };
  }, [usuarios]);

  // Filtros combinados
  const usuariosFiltrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return usuarios.filter((u) => {
      const bateTermo =
        !termo ||
        u.nome.toLowerCase().includes(termo) ||
        (u.email && u.email.toLowerCase().includes(termo)) ||
        (u.cpf_cnpj && u.cpf_cnpj.includes(termo)) ||
        (u.telefone && u.telefone.includes(termo));

      const bateRole = filtroRole === "todos" || u.role === filtroRole;

      return bateTermo && bateRole;
    });
  }, [usuarios, busca, filtroRole]);

  const abrirNovo = () => {
    setUsuarioEditando(null);
    setMostrarModal(true);
  };

  const abrirEditar = (u: Usuario) => {
    setUsuarioEditando(u);
    setMostrarModal(true);
  };

  const confirmarExcluir = async () => {
    if (!usuarioParaExcluir) return;
    setExcluindo(true);
    try {
      const sess = await supabase.auth.getSession();
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/delete-user`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${sess.data.session?.access_token || ""}`,
          },
          body: JSON.stringify({ userId: usuarioParaExcluir.id }),
        }
      );
      const result = await response.json();
      if (result.error) throw new Error(result.error);

      toast({
        title: "Usuário removido",
        description: `${usuarioParaExcluir.nome} foi desativado do sistema.`,
      });
      setUsuarioParaExcluir(null);
      carregarUsuarios();
    } catch (error: any) {
      toast({
        title: "Erro ao excluir",
        description: error.message || "Tente novamente mais tarde.",
        variant: "destructive",
      });
    } finally {
      setExcluindo(false);
    }
  };

  const copiarAcesso = (u: Usuario) => {
    const dados = `Acesso HC TECH:\nNome: ${u.nome}\nE-mail: ${u.email}\nPerfil: ${roleConfig[u.role]?.rotulo || u.role}\nLink: ${window.location.origin}/sistema/login`;
    navigator.clipboard.writeText(dados);
    toast({
      title: "Dados de acesso copiados!",
      description: `E-mail de ${u.nome} copiado para a área de transferência.`,
    });
  };

<<<<<<< HEAD
  const abrirEditarSenha = (u: Usuario) => {
    setUsuarioEditandoSenha(u);
    setMostrarModalSenha(true);
  };

  const abrirEnviarLink = (u: Usuario) => {
    setUsuarioParaEnviarLink(u);
    setMostrarModalLink(true);
  };

=======
>>>>>>> 61c41315ee635354b025f880b010a85d2d2d8d47
  return (
    <div className="space-y-6">
      {/* Cabeçalho da página com botões principais */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
            Gestão de Usuários
          </h1>
          <p className="text-sm text-muted-foreground">
            Gerencie colaboradores, perfis de permissão e acessos ao sistema HC TECH.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="outline"
            onClick={() => setMostrarCompartilhar(true)}
            className="gap-2 border-border/80 bg-card hover:bg-secondary/60 text-foreground"
          >
            <Share2 className="h-4 w-4 text-primary" />
            <span>Compartilhar Acesso</span>
          </Button>

          <Button
            onClick={abrirNovo}
            className="gap-2 bg-primary font-bold text-primary-foreground shadow-sm transition hover:bg-primary/90"
          >
            <Plus className="h-4 w-4" />
            <span>Novo Usuário</span>
          </Button>
        </div>
      </div>

      {/* Cards de Métricas e Resumo */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:gap-4">
        <Card className="border-border bg-card/60 backdrop-blur-sm">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase">Total de Usuários</p>
              <p className="mt-1 text-2xl font-black text-foreground">{loading ? "—" : metricas.total}</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Users className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card/60 backdrop-blur-sm">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase">Administradores</p>
              <p className="mt-1 text-2xl font-black text-red-400">{loading ? "—" : metricas.admins}</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/10 text-red-400">
              <ShieldAlert className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card/60 backdrop-blur-sm">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase">Gerentes</p>
              <p className="mt-1 text-2xl font-black text-blue-400">{loading ? "—" : metricas.gerentes}</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card/60 backdrop-blur-sm">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase">Operacionais</p>
              <p className="mt-1 text-2xl font-black text-emerald-400">{loading ? "—" : metricas.operacionais}</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
              <UserCheck className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Barra de Filtros e Pesquisa */}
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between shadow-sm">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          <Input
            placeholder="Buscar por nome, e-mail, telefone ou CPF..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="pl-9 pr-8 bg-background/80"
          />
          {busca && (
            <button
              onClick={() => setBusca("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Pílulas de filtro por papel */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {[
            { id: "todos", label: "Todos" },
            { id: "super_admin", label: "Super Admin" },
            { id: "admin", label: "Admin" },
            { id: "manager", label: "Gerente" },
            { id: "user", label: "Usuário" },
            { id: "viewer", label: "Visualizador" },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setFiltroRole(item.id)}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition whitespace-nowrap ${
                filtroRole === item.id
                  ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                  : "bg-secondary/40 text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              {item.label}
            </button>
          ))}

          <Button
            variant="ghost"
            size="icon"
            onClick={carregarUsuarios}
            title="Atualizar lista"
            className="h-8 w-8 text-muted-foreground hover:text-foreground ml-1"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin text-primary" : ""}`} />
          </Button>
        </div>
      </div>

      {/* Grid de Cards de Usuários */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="border-border bg-card/40 p-5 space-y-4 animate-pulse">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-full bg-secondary/80" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-3/4 rounded bg-secondary/80" />
                  <div className="h-3 w-1/2 rounded bg-secondary/60" />
                </div>
              </div>
              <div className="space-y-2 pt-2">
                <div className="h-3 w-full rounded bg-secondary/50" />
                <div className="h-3 w-4/5 rounded bg-secondary/50" />
              </div>
            </Card>
          ))}
        </div>
      ) : usuariosFiltrados.length === 0 ? (
        <Card className="border-dashed border-border/80 bg-card/30 p-12 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary/50 text-muted-foreground mb-4">
            <Users className="h-7 w-7 opacity-60" />
          </div>
          <h3 className="text-base font-semibold text-foreground">Nenhum usuário encontrado</h3>
          <p className="mt-1 text-xs text-muted-foreground max-w-sm mx-auto">
            {busca || filtroRole !== "todos"
              ? "Nenhum resultado corresponde aos filtros aplicados. Tente limpar os termos de busca."
              : "Cadastre colaboradores para atribuir permissões e gerenciar acessos ao sistema."}
          </p>
          {(busca || filtroRole !== "todos") && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setBusca("");
                setFiltroRole("todos");
              }}
              className="mt-4"
            >
              Limpar Filtros
            </Button>
          )}
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {usuariosFiltrados.map((u) => {
            const conf = roleConfig[u.role] || roleConfig.user;
            const IconeRole = conf.icone;
            const isUsuarioAtual = session?.user.email?.toLowerCase() === u.email?.toLowerCase();

            return (
              <Card
                key={u.id}
                className={`group relative flex flex-col justify-between overflow-hidden border transition-all duration-200 hover:shadow-md hover:border-primary/40 bg-card ${
                  isUsuarioAtual ? "ring-1 ring-primary/40 border-primary/50 shadow-xs" : "border-border"
                }`}
              >
                {/* Faixa decorativa superior com gradiente da role */}
                <div className={`h-1.5 w-full bg-gradient-to-r ${conf.gradiente}`} />

                <CardContent className="p-5 space-y-4">
                  {/* Topo do card: Avatar + Nome + Badges */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {/* Avatar circular moderno com gradiente */}
                      <div
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${conf.gradiente} text-sm font-black text-white shadow-sm ring-2 ring-background`}
                      >
                        {obterIniciais(u.nome)}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h3 className="truncate text-base font-bold text-foreground group-hover:text-primary transition-colors">
                            {u.nome}
                          </h3>
                          {isUsuarioAtual && (
                            <Badge className="bg-primary/20 text-primary border-primary/40 text-[10px] px-1.5 py-0 font-semibold">
                              Você
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge
                            className={`${conf.bg} ${conf.text} ${conf.borda} border gap-1 text-[11px] font-medium px-2 py-0.5`}
                          >
                            <IconeRole className="h-3 w-3" />
                            {conf.rotulo}
                          </Badge>

                          <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400 font-medium">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            Ativo
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Informações de Contato e Documentos */}
                  <div className="space-y-2 rounded-lg border border-border/60 bg-secondary/20 p-3 text-xs">
                    {/* E-mail com botão rápido de copiar */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0 text-muted-foreground">
                        <Mail className="h-3.5 w-3.5 shrink-0 text-primary/70" />
                        <span className="truncate text-foreground font-medium select-all">
                          {u.email || "Sem e-mail cadastrado"}
                        </span>
                      </div>
                      {u.email && (
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(u.email || "");
                            toast({ title: "E-mail copiado!" });
                          }}
                          className="text-muted-foreground hover:text-primary p-1 rounded transition"
                          title="Copiar e-mail"
                        >
                          <Copy className="h-3 w-3" />
                        </button>
                      )}
                    </div>

                    {/* Telefone */}
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Phone className="h-3.5 w-3.5 shrink-0 text-primary/70" />
                      <span className="text-foreground">
                        {u.telefone ? formatarTelefone(u.telefone) : "Sem telefone"}
                      </span>
                    </div>

                    {/* CPF/CNPJ */}
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <IdCard className="h-3.5 w-3.5 shrink-0 text-primary/70" />
                      <span>{formatarDocumento(u.cpf_cnpj)}</span>
                    </div>

                    {/* Data de Cadastro */}
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Calendar className="h-3.5 w-3.5 shrink-0 text-primary/70" />
                      <span>Cadastrado em {formatarData(u.created_at)}</span>
                    </div>
                  </div>
                </CardContent>

                {/* Rodapé com Botões de Ação Totalmente Habilitados */}
                <div className="border-t border-border/80 bg-secondary/10 px-5 py-3 flex items-center justify-between gap-2">
<<<<<<< HEAD
                  <div className="flex items-center gap-1.5 flex-wrap">
=======
                  <div className="flex items-center gap-1.5">
>>>>>>> 61c41315ee635354b025f880b010a85d2d2d8d47
                    {/* Botão Copiar Acesso */}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copiarAcesso(u)}
                      className="h-8 gap-1.5 border-border text-xs text-muted-foreground hover:text-foreground hover:bg-secondary/70"
                      title="Copiar dados para enviar ao colaborador"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Copiar</span>
                    </Button>

<<<<<<< HEAD
                    {/* Botão Alterar Senha — disponível para usuários com perfil superior ao do alvo */}
                    {!isUsuarioAtual && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => abrirEditarSenha(u)}
                        className="h-8 gap-1.5 border-border text-xs text-foreground hover:bg-purple-500/10 hover:text-purple-400 hover:border-purple-500/30"
                        title="Alterar senha do usuário"
                      >
                        <KeyRound className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">Senha</span>
                      </Button>
                    )}

                    {/* Botão Enviar Link de Acesso / Recuperação */}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => abrirEnviarLink(u)}
                      className="h-8 gap-1.5 border-border text-xs text-foreground hover:bg-emerald-500/10 hover:text-emerald-400 hover:border-emerald-500/30"
                      title="Enviar link de recuperação de senha por e-mail"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Link de Acesso</span>
                    </Button>

=======
>>>>>>> 61c41315ee635354b025f880b010a85d2d2d8d47
                    {/* Botão Editar */}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => abrirEditar(u)}
                      className="h-8 gap-1.5 border-border text-xs text-foreground hover:bg-primary/10 hover:text-primary hover:border-primary/40"
                      title="Editar informações do usuário"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>Editar</span>
                    </Button>
                  </div>

                  {/* Botão Excluir */}
                  {isUsuarioAtual ? (
                    <span
                      className="text-[11px] text-muted-foreground italic px-2"
                      title="Você não pode excluir sua própria conta enquanto estiver logado nela"
                    >
                      Sessão ativa
                    </span>
                  ) : (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setUsuarioParaExcluir(u)}
                      className="h-8 gap-1 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
                      title="Excluir este usuário permanentemente"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Excluir</span>
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Modal de Criação / Edição */}
      <Dialog open={mostrarModal} onOpenChange={setMostrarModal}>
        {mostrarModal && (
          <ModalUsuario
            usuario={usuarioEditando}
            onClose={() => {
              setMostrarModal(false);
              setUsuarioEditando(null);
            }}
            onSalvo={carregarUsuarios}
          />
        )}
      </Dialog>

      {/* Modal de Compartilhamento de Acesso */}
      <ModalCompartilhar
        open={mostrarCompartilhar}
        onClose={() => setMostrarCompartilhar(false)}
      />

      {/* Modal de Confirmação de Exclusão */}
      <ModalExcluir
        usuario={usuarioParaExcluir}
        onClose={() => setUsuarioParaExcluir(null)}
        onConfirmar={confirmarExcluir}
        excluindo={excluindo}
      />
<<<<<<< HEAD

      {/* Modal de Alteração de Senha (admin → usuário) */}
      <ModalEditarSenhaUsuario
        open={mostrarModalSenha}
        onClose={() => {
          setMostrarModalSenha(false);
          setUsuarioEditandoSenha(null);
        }}
        usuario={usuarioEditandoSenha}
        onSalvo={carregarUsuarios}
      />

      {/* Modal de Envio de Link de Acesso / Recuperação */}
      <ModalEnviarLinkAcesso
        open={mostrarModalLink}
        onClose={() => {
          setMostrarModalLink(false);
          setUsuarioParaEnviarLink(null);
        }}
        usuario={usuarioParaEnviarLink}
      />
=======
>>>>>>> 61c41315ee635354b025f880b010a85d2d2d8d47
    </div>
  );
}
