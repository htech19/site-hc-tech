import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const ALLOWED_ROLES = ["user", "admin", "viewer", "manager", "super_admin"] as const;
type AllowedRole = (typeof ALLOWED_ROLES)[number];

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    const { nome, email, password, role, cpf_cnpj, telefone } = await req.json();

    if (!email || !password) {
      return new Response(
        JSON.stringify({ error: "Email e senha são obrigatórios" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Validar role se fornecida (whitelist de roles permitidas)
    const userRole: AllowedRole = role && ALLOWED_ROLES.includes(role as AllowedRole) ? (role as AllowedRole) : "user";

    // Criar usuário no Auth
    const { data: authData, error: authError } = await supabaseClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { nome, role: userRole },
    });

    if (authError) throw authError;

    // Salvar dados adicionais na tabela user_roles
    const { error: rolesError } = await supabaseClient
      .from("user_roles")
      .insert({
        user_id: authData.user.id,
        nome,
        email,
        role: userRole,
        cpf_cnpj: cpf_cnpj || null,
        telefone: telefone || null,
      });

    if (rolesError) throw rolesError;

    return new Response(
      JSON.stringify({ success: true, user: authData.user }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Erro interno";
    return new Response(
      JSON.stringify({ error: message }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});