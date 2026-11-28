import { memo, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Download, LogOut, Menu, Moon, Plus, Search, Sun, Upload, UserRound } from "lucide-react";
import { useSistemaStore } from "@/sistema/store";
import { useSistemaAuth } from "@/sistema/auth";
import { useTheme } from "next-themes";

/** Títulos e subtítulos exibidos no topo de cada rota (espelha o HTML). */
const TITULOS: Record<string, { titulo: string; subtitulo: string }> = {
  "/sistema": { titulo: "Dashboard", subtitulo: "Visão geral do sistema" },
  "/sistema/os": { titulo: "Ordens de Serviço", subtitulo: "Gerenciar todas as OS" },
  "/sistema/clientes": { titulo: "Clientes", subtitulo: "Base de clientes cadastrados" },
  "/sistema/estoque": { titulo: "Estoque", subtitulo: "Aparelhos em estoque" },
  "/sistema/tipos-servico": { titulo: "Serviços", subtitulo: "Tipos de serviço realizados" },
  "/sistema/servicos": { titulo: "Tabela de Preços", subtitulo: "Valores por categoria" },
  "/sistema/solicitacoes": {
    titulo: "Solicitações de orçamento",
    subtitulo: "Pedidos enviados pelo site",
  },
  "/sistema/orcamentos": { titulo: "Orçamentos", subtitulo: "Orçamentos emitidos" },
  "/sistema/caixa": { titulo: "Caixa", subtitulo: "Controle financeiro" },
  "/sistema/devolucoes": { titulo: "Devoluções", subtitulo: "Aparelhos devolvidos" },
  "/sistema/relatorios": { titulo: "Relatórios", subtitulo: "Relatórios e exportações" },
  "/sistema/usuarios": { titulo: "Gestão de Usuários", subtitulo: "Controle de acessos, perfis e permissões" },
};

/** Debounce genérico (300ms) — usado na busca global e em filtros. */
function useDebounce<T>(valor: T, atraso = 300): T {
  const [valorDebounced, setValorDebounced] = useState(valor);
  useEffect(() => {
    const id = setTimeout(() => setValorDebounced(valor), atraso);
    return () => clearTimeout(id);
  }, [valor, atraso]);
  return valorDebounced;
}

interface Props {
  /** Abre/fecha a barra lateral no mobile. */
  aoAlternarMenu: () => void;
}

/**
 * Barra superior (topbar) do módulo /sistema.
 *
 * Contém: botão de menu (mobile), título/subtítulo da rota, busca global com
 * debounce de 300ms, botão de exportar/importar backup e atalho "Nova OS".
 */
export const SistemaHeader = memo(function SistemaHeader({ aoAlternarMenu }: Props) {
  const location = useLocation();
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const { session, signOut, trocarUsuario } = useSistemaAuth();

  const buscaGlobal = useSistemaStore((s) => s.buscaGlobal);
  const definirBuscaGlobal = useSistemaStore((s) => s.definirBuscaGlobal);
  const abrirModalOS = useSistemaStore((s) => s.abrirModalOS);
  const notificar = useSistemaStore((s) => s.notificar);

  const [buscaLocal, setBuscaLocal] = useState(buscaGlobal);
  const buscaDebounced = useDebounce(buscaLocal, 300);

  // Propaga a busca global já debounced para a store (evita re-render por tecla).
  useEffect(() => {
    if (buscaDebounced !== buscaGlobal) definirBuscaGlobal(buscaDebounced);
  }, [buscaDebounced, buscaGlobal, definirBuscaGlobal]);

  // A busca global leva o usuário para a tela de OS.
  useEffect(() => {
    if (buscaDebounced.trim().length >= 2 && location.pathname !== "/sistema/os") {
      navigate("/sistema/os");
    }
  }, [buscaDebounced, location.pathname, navigate]);

  const metadados = TITULOS[location.pathname] ?? { titulo: "Sistema", subtitulo: "HC TECH" };

  const handleSair = async () => {
    if (signOut) {
      await signOut();
    } else {
      window.location.href = "/sistema/login?logout=1";
    }
  };

  const handleTrocar = async () => {
    if (trocarUsuario) {
      await trocarUsuario();
    } else {
      window.location.href = "/sistema/login?trocar=1";
    }
  };

  const emailUsuario = session?.user.email ?? "admin";
  const inicialUsuario = (emailUsuario[0] || "U").toUpperCase();

  return (
    <header className="sticky top-0 z-20 flex items-center gap-2.5 border-b border-border bg-card px-3 py-2.5 shadow-sm md:gap-3 md:px-6 md:py-3">
      <button
        type="button"
        onClick={aoAlternarMenu}
        className="rounded-lg border border-input bg-background p-2 text-foreground transition hover:bg-accent hover:text-accent-foreground lg:hidden"
        aria-label="Abrir menu"
      >
        <Menu size={20} />
      </button>

      <div className="min-w-0 flex-1">
        <h2 className="truncate text-base font-semibold text-foreground md:text-xl">{metadados.titulo}</h2>
        <p className="hidden truncate text-xs text-muted-foreground md:block">{metadados.subtitulo}</p>
      </div>

      <div className="hidden items-center gap-2 rounded-lg border border-input bg-background px-3 py-2 md:flex">
        <Search size={15} className="shrink-0 text-muted-foreground" />
        <input
          type="search"
          value={buscaLocal}
          onChange={(e) => setBuscaLocal(e.target.value)}
          placeholder="Buscar OS, cliente, aparelho..."
          aria-label="Busca global"
          className="w-48 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground lg:w-64"
        />
      </div>

      <button
        type="button"
        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        className="rounded-lg border border-input bg-background p-2 text-foreground transition hover:bg-accent hover:text-accent-foreground"
        aria-label="Alternar tema"
        title="Alternar tema"
      >
        {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
      </button>

      <button
        type="button"
        onClick={() => {
          if (location.pathname !== "/sistema/os") navigate("/sistema/os");
          abrirModalOS();
        }}
        className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90 md:px-4 md:text-sm"
      >
        <Plus size={16} />
        <span className="hidden sm:inline">Nova OS</span>
      </button>

      {/* Divisor */}
      <div className="h-6 w-px bg-border/80 hidden sm:block" />

      {/* Usuário e Botões de Ação na barra superior */}
      <div className="flex items-center gap-1.5 md:gap-2">
        {/* Chip do Usuário */}
        <div
          className="hidden lg:flex items-center gap-2 rounded-lg border border-border/60 bg-secondary/30 px-2.5 py-1.5"
          title={`Logado como: ${emailUsuario}`}
        >
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/20 text-xs font-bold text-primary">
            {inicialUsuario}
          </div>
          <span className="max-w-[130px] truncate text-xs text-foreground font-medium">
            {emailUsuario}
          </span>
        </div>

        {/* Botão Trocar de Usuário */}
        <button
          type="button"
          onClick={handleTrocar}
          className="inline-flex items-center gap-1.5 rounded-lg border border-input bg-background px-2.5 py-1.5 text-xs text-muted-foreground transition hover:bg-amber-500/10 hover:text-amber-500 hover:border-amber-500/30"
          title="Trocar de Usuário (entrar com outra conta)"
          aria-label="Trocar de Usuário"
        >
          <UserRound size={15} />
          <span className="hidden xl:inline">Trocar</span>
        </button>

        {/* Botão Sair */}
        <button
          type="button"
          onClick={handleSair}
          className="inline-flex items-center gap-1.5 rounded-lg border border-destructive/20 bg-destructive/10 px-2.5 py-1.5 text-xs font-medium text-destructive transition hover:bg-destructive hover:text-destructive-foreground"
          title="Sair do sistema"
          aria-label="Sair do sistema"
        >
          <LogOut size={15} />
          <span className="hidden xl:inline">Sair</span>
        </button>
      </div>

    </header>
  );
});

export default SistemaHeader;
