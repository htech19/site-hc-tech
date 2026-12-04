-- =============================================================================
-- SEED — PRODUTOS ADICIONAIS HC TECH (2026-12-03)
-- =============================================================================
-- Produtos cadastrados pelo usuário via consulta direta ao estoque.
-- Idempotente: ON CONFLICT DO NOTHING por (user_id, sku).
-- =============================================================================

-- =============================================================================
-- SEED — PRODUTOS ADICIONAIS HC TECH (2026-12-03)
-- =============================================================================
-- Produtos cadastrados pelo usuário via consulta direta ao estoque.
-- Rodar no Supabase Dashboard > SQL Editor com serviço admin (service_role).
-- Idempotente: usa INSERT com filtro de EXISTS.
-- =============================================================================

-- Primeiro, obtenha o user_id do dono (primeiro usuário) e armazene em uma variável:
-- Variavel: :dono_uuid  ← substitua pelo UUID do primeiro usuario em auth.users

INSERT INTO public.estoque (user_id, aparelho, categoria, subcategoria, sku, marca, modelo, preco_venda, custo, quantidade, unidade, ativo)
SELECT u.id, t.*
FROM (
  VALUES
    ('Cartão de Memória Altomex 8GB Class 10',            'Armazenamento',       NULL, 'AL-MO-8',     'Altomex',  'AL-MO-8',  50.00, NULL, 2, 'un', TRUE),
    ('Cabo de Áudio KAIDI P2 para P2 1m',                 'Cabos',               NULL, 'KD-29',       'Kaidi',    'KD-29',    20.00, NULL, 2, 'un', TRUE),
    ('Película de Câmera Olyps iPhone 13 / 13 mini',      'Películas e Proteção',NULL, 'OLY-CAM-13',  'Olyps',    'OLY-CAM-13', 10.00, NULL, 2, 'un', TRUE),
    ('Cabo Tipo-C para Tipo-C KAIDI Turbo PD 60W',        'Cabos',               NULL, 'KD-27',       'Kaidi',    'KD-27',    35.00, NULL, 2, 'un', TRUE),
    ('Cabo Micro USB KAIDI Carregamento Rápido 1m',       'Cabos',               NULL, 'KD-39M',      'Kaidi',    'KD-39M',   25.00, NULL, 3, 'un', TRUE),
    ('Cabo USB Tipo-C KAIDI Carregamento Rápido 1m',      'Cabos',               NULL, 'KD-39C',      'Kaidi',    'KD-39C',   25.00, NULL, 2, 'un', TRUE),
    ('Cabo USB para Lightning KAIDI com Tela Digital',    'Cabos',               NULL, 'KD-104A',     'Kaidi',    'KD-104A',  30.00, NULL, 3, 'un', TRUE),
    ('Carregador Portátil Universal LEHMOX 5V-3.1A',      'Carregadores',        NULL, 'LEY-235',     'Lehmox',   'LEY-235',  25.00, NULL, 3, 'un', TRUE),
    ('Adaptador Lightning para P2 3.5mm LEHMOX',          'Acessórios',          NULL, 'LEY-234',     'Lehmox',   'LEY-234',  15.00, NULL, 2, 'un', TRUE),
    ('Cabo USB para Lightning LOGIC Timão Corinthians',   'Cabos',               NULL, 'LOG-TIMAO',   'Logic',    'LOG-TIMAO', 25.00, NULL, 2, 'un', TRUE),
    ('Capa Space Collection iPhone 15 Pro Max',           'Capas',               NULL, NULL,        NULL,       NULL,       NULL,   NULL, 2, 'un', TRUE),
    ('Bateria de Lítio 3V LE-BT2025 Lehmox (cartela)',    'Baterias e Pilhas',   NULL, 'LE-BT2025',   'Lehmox',   'LE-BT2025', 5.00,  NULL, 1, 'un', TRUE),
    ('Cabo de Rede / Conexão Altomex Azul',               'Cabos',               NULL, NULL,        'Altomex',  NULL,       25.00, NULL, 0, 'un', TRUE),
    ('Adaptador Dual Lightning Audio & Charge J-008',     'Acessórios',          NULL, 'J-008',       NULL,       'J-008',    20.00, NULL, 3, 'un', TRUE),
    ('Fone TWS Auricular KAIDI KD-7026',                  'Áudio / Acessórios',  NULL, 'KD-7026',     'Kaidi',    'KD-7026',  60.00, NULL, 2, 'un', TRUE),
    ('Suporte de Celular para Moto LEHMOX LEY-1602',      'Acessórios / Moto',   NULL, 'LEY-1602',    'Lehmox',   'LEY-1602', 25.00, NULL, 2, 'un', TRUE)
) AS t(aparelho, categoria, subcategoria, sku, marca, modelo, preco_venda, custo, quantidade, unidade, ativo)
CROSS JOIN (SELECT id FROM auth.users ORDER BY created_at ASC LIMIT 1) AS u
WHERE NOT EXISTS (
  SELECT 1 FROM public.estoque e
  WHERE e.user_id = u.id
    AND (
      (e.sku IS NOT NULL AND e.sku = t.sku)
      OR (e.sku IS NULL AND e.aparelho = t.aparelho)
    )
);
