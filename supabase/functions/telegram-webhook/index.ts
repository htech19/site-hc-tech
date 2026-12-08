import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-telegram-bot-secret",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const CATEGORIAS = ["Celular", "iPhone", "Tablet", "Notebook", "Computador"];
const ATENDIMENTOS = ["Entrega no balcão", "Retirada (leva e traz)", "Envio pelo correio", "Agendamento"];

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

function makeProtocol() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(5));
  const rand = Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
  const d = new Date(Date.now() - 3 * 3600 * 1000);
  const ymd = d.toISOString().slice(2, 10).replace(/-/g, "");
  return `HC-${ymd}-${rand}`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return json({ error: "Método não permitido" }, 405);

  let b: Record<string, unknown>;
  try {
    b = await req.json();
  } catch {
    return json({ error: "Requisição inválida (JSON malformado)" }, 400);
  }

  // Opcional: validação de token secreto do bot se configurado nas secrets do Supabase
  const secretHeader = req.headers.get("x-telegram-bot-secret");
  const expectedSecret = Deno.env.get("TELEGRAM_BOT_SECRET");
  if (expectedSecret && secretHeader !== expectedSecret) {
    return json({ error: "Acesso não autorizado" }, 401);
  }

  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  const nome = str(b.nome, 120) || "Cliente Telegram";
  const telefone = str(b.telefone, 20).replace(/\D/g, "");
  const categoria = str(b.categoria, 30) || "Celular";
  const marca = str(b.marca, 60) || "Outros";
  const modelo = str(b.modelo, 100) || "Não especificado";
  const servico = str(b.servico, 120) || "Orçamento via Bot Telegram";
  const descricao = str(b.descricao_defeito, 1500) || "Solicitação gerada através do Bot do Telegram.";
  const atendimento = str(b.atendimento, 40) || "Entrega no balcão";

  const errors: string[] = [];
  if (telefone.length < 10 || telefone.length > 11) errors.push("Informe o telefone com DDD válido.");
  if (errors.length) return json({ error: errors.join(" ") }, 400);

  const clientToken = crypto.randomUUID();

  for (let attempt = 0; attempt < 5; attempt++) {
    const protocolo = makeProtocol();
    const { error } = await supabase.from("orcamento_solicitacoes").insert({
      protocolo,
      client_token: clientToken,
      nome,
      telefone,
      categoria: CATEGORIAS.includes(categoria) ? categoria : "Celular",
      marca,
      modelo,
      servico,
      descricao_defeito: descricao,
      atendimento: ATENDIMENTOS.includes(atendimento) ? atendimento : "Entrega no balcão",
      observacoes: b.observacoes ? str(b.observacoes, 600) : "Origem: Bot Telegram (@HCTECHINFOSELL_bot)",
      consentimento_lgpd: true,
      whatsapp_status: "pendente",
    });

    if (!error) {
      return json({
        success: true,
        protocolo,
        mensagem: "Orçamento recebido e salvo com sucesso no dashboard HC Tech!",
      });
    }

    if (error.code === "23505") {
      continue;
    }

    console.error("Erro ao inserir orçamento do Telegram:", error.message);
    return json({ error: "Não foi possível salvar o orçamento no banco de dados." }, 500);
  }

  return json({ error: "Não foi possível gerar um protocolo único. Tente novamente." }, 500);
});
