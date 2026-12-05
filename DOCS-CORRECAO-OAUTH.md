# Correção do Login Social (Google/GitHub) — registro do `redirect_uri_mismatch`

**Data:** 04/12/2026
**Projeto:** site-hc-tech (Supabase `chllhailtkuffciaanlx`)
**Problema:** Erro `400: redirect_uri_mismatch` ao tentar login com Google e GitHub tanto no navegador desktop quanto no celular Android.

## Causa raiz

O fluxo de OAuth do Supabase (GoTrue) **não redireciona o Google direto para a URL do site**. A cadeia é:

```
Site → Supabase /authorize → Google → callback DO SUPABASE → Supabase troca o código
     → redireciona para o site em /sistema/auth/callback
```

Na etapa Google → Supabase, o `redirect_uri` enviado ao Google é:

```
https://chllhailtkuffciaanlx.supabase.co/auth/v1/callback
```

Essa URL **não estava registrada** nos apps OAuth do Google e do GitHub — estava apenas `http://localhost:8080/sistema/auth/callback` e a URL de produção do site. O Google rejeita qualquer `redirect_uri` que não esteja na lista autorizada do app OAuth, gerando o `redirect_uri_mismatch`.

## O que foi feito

### 1. Configuração (Google Cloud Console e GitHub)

- **Google Cloud Console** → OAuth 2.0 Client → *URIs de redirecionamento autorizadas*: adicionada
  - `https://chllhailtkuffciaanlx.supabase.co/auth/v1/callback`
  - (mantidas: `http://localhost:8080/sistema/auth/callback` e `https://hctechinfocell.com.br/sistema/auth/callback`)
- **GitHub** → OAuth Apps → *Callback URL*: adicionada a mesma URL do Supabase.
- **Supabase Dashboard** → Authentication → URL Configuration: confirmado `Site URL` = `https://hctechinfocell.com.br` e as URLs de redirect do site cadastradas.

### 2. Código — `src/integrations/supabase/client.ts`

- Adicionado `detectSessionInUrl: false` no `auth` options.
- **Motivo:** com o padrão `true`, o cliente Supabase tentava capturar sessões/códigos da URL automaticamente em toda navegação, entrando em conflito com a página de callback própria (handshake duplicado). Agora o callback é tratado 100% manualmente.

### 3. Código — `src/sistema/pages/SistemaLoginPage.tsx`

- `handleOAuthLogin` simplificado:
  - Removedo `prompt: consent` (causava `redirect_uri_mismatch` em apps não revisados) e `access_type: offline`.
  - Chama `signOut({ scope: "global" })` antes de cada tentativa, limpando estado pendente de sessões anteriores.
  - Erros devolvidos pelo `signInWithOAuth` agora são exibidos na tela (`serverError`) com log no console, em vez de cair silenciosamente.
- Adicionada leitura dos parâmetros `error`/`error_description` da URL ao carregar a página — se o fluxo OAuth falhou e o navegador voltou ao login, o erro aparece como alerta na tela (antes sumia).

### 4. Código — `src/pages/AuthCallback.tsx` (reescrita)

- Trata os três cenários: `?code=...` (sucesso/erro de troca), `?error=...&error_description=...` (falha do provedor) e URL sem parâmetros.
- Sucesso → `exchangeCodeForSession` → redireciona para `/sistema`.
- Falha → tela de erro clara com botão "Voltar ao login" (antes: erro genérico).

### 5. Código — `src/sistema/pages/SistemaAuthCallback.tsx`

- Adicionado tratamento dos parâmetros `error`/`error_description` do provedor, com toast de erro e mensagem legível na tela.

## Validação

- `tsc --noEmit` passou sem erros em todos os passos.
- O erro exato foi confirmado na tela do Google: `redirect_uri=https://chllhailtkuffciaanlx.supabase.co/auth/v1/callback` — a URL adicionada é exatamente essa (sem sufixo `/google`).

## Restrições mantidas

- Nada desta correção envolve arquivos de `src/local/` ou `.env.local` — permanece tudo fora do versionamento.
- `client.ts` é arquivo gerado automaticamente ("Do not edit"), mas a alteração mínima de 1 linha é necessária e idempotente; caso o Lovable regenere o arquivo, re-aplicar o `detectSessionInUrl: false`.
