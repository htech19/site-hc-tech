# Integração do Bot do Telegram com o Site e Dashboard HC Tech

Esta documentação explica como conectar o seu bot do Telegram (`@HCTECHINFOSELL_bot`) à Edge Function do Supabase para que todos os orçamentos gerados no chat do Telegram caiam automaticamente na tabela `orcamento_solicitacoes` e apareçam no **Dashboard de Solicitações** do sistema HC Tech.

---

## 1. Endpoint da Edge Function (Webhook)

Quando o bot finalizar a cotação (ex: após o cliente visualizar os valores no Telegram e clicar em "Falar no WhatsApp" ou confirmar), o backend do seu bot deve fazer um `POST` para a Edge Function do Supabase:

* **URL da Edge Function:** `https://<seu-projeto>.supabase.co/functions/v1/telegram-webhook`
* **Headers:**
  * `Content-Type: application/json`
  * `Authorization: Bearer <SUPABASE_ANON_KEY ou SERVICE_ROLE_KEY>`
  * `x-telegram-bot-secret: <SEGREDO_CONFIGURADO>` (Opcional, se configurado nas secrets do Supabase como `TELEGRAM_BOT_SECRET`)

---

## 2. Payload JSON Exemplo (Requisição)

```json
{
  "nome": "João da Silva",
  "telefone": "11999998888",
  "categoria": "iPhone",
  "marca": "APPLE",
  "modelo": "11 PRO MAX",
  "servico": "Troca de Tela (Vivid)",
  "descricao_defeito": "Tela quebrada após queda, touch funcionando.",
  "atendimento": "Entrega no balcão",
  "observacoes": "Orçamento originado via Telegram - Pix: R$ 189,00"
}
```

---

## 3. Exemplo de Código em Python (para o seu Bot do Telegram)

```python
import requests

SUPABASE_URL = "https://seu-projeto.supabase.co/functions/v1/telegram-webhook"
SUPABASE_KEY = "sua-supabase-anon-ou-service-key"

def enviar_orcamento_para_sistema(dados_cliente):
    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {SUPABASE_KEY}",
        "x-telegram-bot-secret": "seu_segredo_opcional"
    }
    
    response = requests.post(SUPABASE_URL, json=dados_cliente, headers=headers)
    if response.status_code == 200:
        resultado = response.json()
        print("Protocolo gerado:", resultado.get("protocolo"))
        return resultado.get("protocolo")
    else:
        print("Erro ao salvar orçamento:", response.text)
        return None
```

---

## 4. O que acontece após o envio?
1. O orçamento é salvo instantaneamente na tabela `orcamento_solicitacoes`.
2. Fica visível em tempo real na aba **Solicitações** do ERP HC Tech (`/sistema/solicitacoes` ou `SistemaSolicitacoesPage.tsx`).
3. A equipe pode consultar, aprovar ou converter o orçamento em Ordem de Serviço (OS) com 1 clique.
