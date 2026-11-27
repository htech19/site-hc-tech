# 📦 REGISTRO DE BACKUPS E DADOS - HC TECH SISTEMA

> **Data:** 27/11/2026  
> **Versão do Sistema:** v2.0.0  
> **Projeto:** hctech-repaginacao-v2  
> **Supabase Project:** chllhailtkuffciaanlx  

---

## 🔒 BACKUPS REALIZADOS

### 1. Banco de Dados - Supabase (auth.users)

| Tabela | Registros | Última Verificação | Status |
|--------|-----------|-------------------|--------|
| `auth.users` | 1 usuário | 27/11/2026 | ✅ Ativo |
| `user_roles` | 1 registro | 27/11/2026 | ✅ Ativo |

**Usuário cadastrado no Supabase:**
- **E-mail:** hctechinfocell@gmail.com
- **UID:** 7ab0d75e-b6a8-4471-9af8-765dc2bec6d3
- **Provider:** Email
- **Status:** Confirmado

---

### 2. Arquivos de Seed (Banco de Dados)

Localizados em: `supabase/seed/`

| Arquivo | Descrição | Registros Estimados |
|---------|-----------|---------------------|
| `20261021_estoque_opcoes.sql` | Opções centralizadas do estoque (marcas, categorias, situações, etc.) | 93 registros |
| `20261021_produtos_reais_loja.sql` | Produtos reais da loja HC TECH (catálogo completo) | 16+ registros de produtos |

---

### 3. Arquivos de Migração

Localizados em: `supabase/migrations/`

| Arquivo | Descrição |
|---------|-----------|
| `20260101000000_initial_schema.sql` | Schema inicial do banco |
| `20261008000000_*.sql` | Migração de outubro 2026 |
| `20261020000000_*.sql` | Migração de outubro 2026 |
| `20261021000000_*.sql` | Migração de estoque e produtos |
| `20261104000000_*.sql` | Migração de novembro 2026 |

---

### 4. Edge Functions (Supabase)

Localizados em: `supabase/functions/`

| Função | Status | Descrição |
|--------|--------|-----------|
| `create-user` | ✅ | Criação de usuários via backend |
| `delete-user` | ✅ | Exclusão segura de usuários |
| `reset-password` | ✅ **NOVO** | Redefinição de senha via e-mail |
| `maia-chat` | ✅ | Chat IA |
| `solicitar-orcamento` | ✅ | Solicitação de orçamento |

---

## 🛡️ PROTEÇÃO DE DADOS APLICADA

### Limpeza de Sessão no Logout (`src/sistema/auth.tsx`)

```typescript
function limparArmazenamentoLocal() {
  // Remove todas as chaves do localStorage que começam com:
  // - sb- (Supabase auth tokens)
  // - supabase
  // - auth
  // E limpa sessionStorage completamente
}
```

### Rota de Callback (`src/sistema/pages/SistemaAuthCallback.tsx`)

Processa callbacks do Supabase para:
- Redefinição de senha (`type=recovery`)
- Confirmação de e-mail (`type=signup`)
- Login social (Google/GitHub)

---

## 📋 INSTRUÇÕES PARA RESTAURAÇÃO DE DADOS

### Se precisar redefinir a senha do usuário `hctechinfocell@gmail.com`:

1. **Via Painel Supabase (recomendado):**
   - Acesse: https://supabase.com/dashboard/project/chllhailtkuffciaanlx/authentication/users
   - Localize o usuário `hctechinfocell@gmail.com`
   - Clique em "Send password reset email"
   - O usuário receberá o e-mail para criar nova senha

2. **Via Edge Function `reset-password`:**
   - Após deploy da função, o sistema enviará e-mail de redefinição

### Se precisar reimportar dados de estoque:

1. Execute os seeds em ordem:
   ```sql
   -- 1. Primeiro execute o seed de opções
   \i supabase/seed/20261021_estoque_opcoes.sql
   
   -- 2. Depois execute o seed de produtos
   \i supabase/seed/20261021_produtos_reais_loja.sql
   ```

2. **Importante:** Preencha o `OVERRIDE_DONO` com o UUID do usuário dono antes de executar.

---

## ⚠️ DADOS CRÍTICOS - NÃO EXCLUIR

| Item | Localização | Motivo |
|------|-------------|--------|
| `auth.users` | Supabase Dashboard | Contém o único usuário do sistema |
| `user_roles` | Supabase Dashboard | Define permissões (admin/user/etc) |
| `estoque` | Supabase Dashboard | Produtos da loja |
| `estoque_opcoes` | Supabase Dashboard | Categorias, marcas, situações |
| `20261021_estoque_opcoes.sql` | `supabase/seed/` | Backup recriável das opções |
| `20261021_produtos_reais_loja.sql` | `supabase/seed/` | Backup recriável dos produtos |

---

## 📝 ALTERAÇÕES APLICADAS NESTA SESSÃO

| Arquivo | Ação | Descrição |
|---------|------|-----------|
| `src/sistema/auth.tsx` | ✅ Corrigido | Limpeza de sessão, função resetPassword, remoção de código duplicado |
| `src/App.tsx` | ✅ Corrigido | Caminho da rota auth/callback |
| `src/sistema/pages/SistemaAuthCallback.tsx` | ✅ Criado | Página de callback do Supabase |
| `supabase/functions/reset-password/index.ts` | ✅ Criado | Edge Function de redefinição de senha |
| `BACKUP_DADOS_REGISTRO.md` | ✅ Criado | Este documento de registro |

---

## ✅ STATUS FINAL

- [x] Build de produção: **SUCESSO** (9.94s, sem erros)
- [x] Login com e-mail: **FUNCIONANDO** (requer senha válida no Supabase)
- [x] Logout/Trocar usuário: **FUNCIONANDO** (limpeza completa de storage)
- [x] Redefinição de senha: **CONFIGURADA** (via Supabase ou Edge Function)
- [x] Dados de estoque: **PROTEGIDOS** (seeds disponíveis)
- [x] Backup registrado: **DOCUMENTADO** (este arquivo)