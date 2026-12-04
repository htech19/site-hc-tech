-- =============================================================================
-- SEED — SERVIÇOS HC TECH (2026-12-03)
-- =============================================================================
-- Serviços de reparo cadastrados pelo usuário. Faixas de preço conforme lista.
-- A tabela public.servicos NÃO tem coluna user_id — é catálogo global do sistema.
-- Idempotente: usa filtro de EXISTS para evitar duplicação.
-- Rodar no Supabase Dashboard > SQL Editor.
-- =============================================================================

INSERT INTO public.servicos (categoria, nome, descricao, preco_min, preco_max)
SELECT t.*
FROM (
  VALUES
    -- CELULAR / SMARTPHONE
    ('celulares', 'Troca de tela',             'Substituição de display/tela quebrada ou danificada.',              80.00, 220.00),
    ('celulares', 'Troca de bateria',          'Troca de bateria inchada, que não segura carga ou viciada.',         80.00, 220.00),
    ('celulares', 'Conector de carga',         'Troca de conector micro USB / USB-C / Lightning danificado.',        80.00, 180.00),
    ('celulares', 'Câmera',                    'Reparo ou troca de câmera traseira/frontal com defeito.',            80.00, 200.00),
    ('celulares', 'Áudio / microfone',         'Reparo de alto-falante, auricular ou microfone com som ruim/sem som.',60.00, 120.00),
    ('celulares', 'Software / formatação',     'Formatação, reinstalação de sistema, desbloqueio de software.',      80.00, 150.00),
    ('celulares', 'FRP / iCloud bypass',       'Remoção de conta Google FRP ou bloqueio iCloud (desde que legal).',  60.00, 120.00),
    ('celulares', 'Dano por líquido',          'Tratamento de aparelho que caiu em líquido — limpeza e avaliação.', 100.00, 250.00),
    ('celulares', 'Não liga / placa',          'Diagnóstico e reparo de placa mãe — aparelho que não liga.',        100.00, 350.00),
    -- NOTEBOOK / LAPTOP
    ('notebooks', 'Limpeza / pasta térmica',   'Limpeza interna completa e troca de pasta térmica do processador.',  80.00, 130.00),
    ('notebooks', 'Formatação / Windows',      'Formatação e instalação do Windows original ou licenciado.',        100.00, 180.00),
    ('notebooks', 'Bateria',                   'Troca de bateria do notebook com problemas de carga/duração.',       150.00, 350.00),
    ('notebooks', 'Teclado / touchpad',        'Troca de teclado ou touchpad com teclas/funções defeituosas.',       100.00, 250.00),
    ('notebooks', 'Cooler / thermal',          'Troca ou reparo do cooler/sistema de refrigeração superaquecendo.',  80.00, 150.00),
    ('notebooks', 'Conectores',                'Reparo/troca de conectores de carga, HDMI, USB danificados.',        80.00, 200.00)
) AS t(categoria, nome, descricao, preco_min, preco_max)
WHERE NOT EXISTS (
  SELECT 1 FROM public.servicos s
  WHERE s.categoria = t.categoria AND s.nome = t.nome
);
