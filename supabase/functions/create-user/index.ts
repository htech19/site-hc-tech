import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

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

<<<<<<< HEAD
    const { nome, email, password, cpf_cnpj, telefone } = await req.json();

    // Novos usuários nascem automaticamente com perfil de usuário padrão.
    // O schema do banco aceita apenas "user" e "admin" para app_role.
    const role: "user" = "user";
=======
    const { nome, email, password, role, cpf_cnpj, telefone } = await req.json();
>>>>>>> 61c41315ee635354b025f880b010a85d2d2d8d47

    if (!email || !password) {
      return new Response(
        JSON.stringify({ error: "Email e senha são obrigatórios" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Criar usuário no Auth
    const { data: authData, error: authError } = await supabaseClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { nome, role },
    });

    if (authError) throw authError;

    // Salvar dados adicionais na tabela user_roles
    const { error: rolesError } = await supabaseClient
      .from("user_roles")
      .insert({
        user_id: authData.user.id,
        nome,
        email,
        role: role || "viewer",
        cpf_cnpj: cpf_cnpj || null,
        telefone: telefone || null,
      });

    if (rolesError) throw rolesError;

    return new Response(
      JSON.stringify({ success: true, user: authData.user }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});