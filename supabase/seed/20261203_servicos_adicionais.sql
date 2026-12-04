-- =============================================================================
-- SEED — SERVIÇOS HC TECH (2026-12-03)
-- =============================================================================
-- Serviços de reparo cadastrados pelo usuário. Faixas de preço conforme lista.
-- Idempotente: ON CONFLICT DO NOTHING por (user_id, nome).
-- =============================================================================

with cfg as (
  select nullif('', '')::uuid as user_id  -- <<< OVERRIDE_DONO (UUID ou '')
),
dono as (
  select coalesce(
    (select user_id from cfg),
    case
      when (select count(*) from auth.users) = 1 then (select id from auth.users)
    end
  ) as user_id
),
servicos (
  user_id, categoria, nome, descricao, preco_min, preco_max
) as (
  values
    -- CELULAR / SMARTPHONE
    ((select user_id from dono), 'celulares', 'Troca de tela',             'Substituição de display/tela quebrada ou danificada.',              80.00, 220.00),
    ((select user_id from dono), 'celulares', 'Troca de bateria',          'Troca de bateria inchada, que não segura carga ou viciada.',         80.00, 220.00),
    ((select user_id from dono), 'celulares', 'Conector de carga',         'Troca de conector micro USB / USB-C / Lightning danificado.',        80.00, 180.00),
    ((select user_id from dono), 'celulares', 'Câmera',                    'Reparo ou troca de câmera traseira/frontal com defeito.',            80.00, 200.00),
    ((select user_id from dono), 'celulares', 'Áudio / microfone',         'Reparo de alto-falante, auricular ou microfone com som ruim/sem som.',60.00, 120.00),
    ((select user_id from dono), 'celulares', 'Software / formatação',     'Formatação, reinstalação de sistema, desbloqueio de software.',      80.00, 150.00),
    ((select user_id from dono), 'celulares', 'FRP / iCloud bypass',       'Remoção de conta Google FRP ou bloqueio iCloud (desde que legal).',  60.00, 120.00),
    ((select user_id from dono), 'celulares', 'Dano por líquido',          'Tratamento de aparelho que caiu em líquido — limpeza e avaliação.',  100.00, 250.00),
    ((select user_id from dono), 'celulares', 'Não liga / placa',          'Diagnóstico e reparo de placa mãe — aparelho que não liga.',         100.00, 350.00),
    -- NOTEBOOK / LAPTOP
    ((select user_id from dono), 'notebooks', 'Limpeza / pasta térmica',   'Limpeza interna completa e troca de pasta térmica do processador.',  80.00, 130.00),
    ((select user_id from dono), 'notebooks', 'Formatação / Windows',      'Formatação e instalação do Windows original ou licenciado.',         100.00, 180.00),
    ((select user_id from dono), 'notebooks', 'Bateria',                   'Troca de bateria do notebook com problemas de carga/duração.',       150.00, 350.00),
    ((select user_id from dono), 'notebooks', 'Teclado / touchpad',        'Troca de teclado ou touchpad com teclas/funções defeituosas.',       100.00, 250.00),
    ((select user_id from dono), 'notebooks', 'Cooler / thermal',          'Troca ou reparo do cooler/sistema de refrigeração superaquecendo.',  80.00, 150.00),
    ((select user_id from dono), 'notebooks', 'Conectores',                'Reparo/troca de conectores de carga, HDMI, USB danificados.',        80.00, 200.00)
)
insert into public.servicos (user_id, categoria, nome, descricao, preco_min, preco_max)
select user_id, categoria, nome, descricao, preco_min, preco_max
from servicos
on conflict (user_id, nome) do nothing;
