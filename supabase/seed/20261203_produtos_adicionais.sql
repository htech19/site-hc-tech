-- =============================================================================
-- SEED — PRODUTOS ADICIONAIS HC TECH (2026-12-03)
-- =============================================================================
-- Produtos cadastrados pelo usuário via consulta direta ao estoque.
-- Idempotente: ON CONFLICT DO NOTHING por (user_id, sku).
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
produtos (
  user_id, aparelho, categoria, subcategoria, sku, marca, modelo,
  preco_venda, custo, quantidade, unidade, ativo
) as (
  values
    ((select user_id from dono), 'Cartão de Memória Altomex 8GB Class 10',           'Armazenamento',   null, 'AL-MO-8',    'Altomex', 'AL-MO-8',    50.00, null, 2, 'un', true),
    ((select user_id from dono), 'Cabo de Áudio KAIDI P2 para P2 1m',               'Cabos',           null, 'KD-29',      'Kaidi',   'KD-29',      20.00, null, 2, 'un', true),
    ((select user_id from dono), 'Película de Câmera Olyps iPhone 13 / 13 mini',     'Películas e Proteção', null, 'OLY-CAM-13', 'Olyps',  'OLY-CAM-13', 10.00, null, 2, 'un', true),
    ((select user_id from dono), 'Cabo Tipo-C para Tipo-C KAIDI Turbo PD 60W',       'Cabos',           null, 'KD-27',      'Kaidi',   'KD-27',      35.00, null, 2, 'un', true),
    ((select user_id from dono), 'Cabo Micro USB KAIDI Carregamento Rápido 1m',      'Cabos',           null, 'KD-39M',     'Kaidi',   'KD-39M',     25.00, null, 3, 'un', true),
    ((select user_id from dono), 'Cabo USB Tipo-C KAIDI Carregamento Rápido 1m',     'Cabos',           null, 'KD-39C',     'Kaidi',   'KD-39C',     25.00, null, 2, 'un', true),
    ((select user_id from dono), 'Cabo USB para Lightning KAIDI com Tela Digital',   'Cabos',           null, 'KD-104A',    'Kaidi',   'KD-104A',    30.00, null, 3, 'un', true),
    ((select user_id from dono), 'Carregador Portátil Universal LEHMOX 5V-3.1A',     'Carregadores',    null, 'LEY-235',    'Lehmox',  'LEY-235',    25.00, null, 3, 'un', true),
    ((select user_id from dono), 'Adaptador Lightning para P2 3.5mm LEHMOX',         'Acessórios',      null, 'LEY-234',    'Lehmox',  'LEY-234',    15.00, null, 2, 'un', true),
    ((select user_id from dono), 'Cabo USB para Lightning LOGIC Timão Corinthians',  'Cabos',           null, 'LOG-TIMAO',  'Logic',   'LOG-TIMAO',  25.00, null, 2, 'un', true),
    ((select user_id from dono), 'Capa Space Collection iPhone 15 Pro Max',          'Capas',           null, null,         null,      null,        null,  null, 2, 'un', true),
    ((select user_id from dono), 'Bateria de Lítio 3V LE-BT2025 Lehmox (cartela)',   'Baterias e Pilhas', null, 'LE-BT2025',  'Lehmox',  'LE-BT2025',  5.00,  null, 1, 'un', true),
    ((select user_id from dono), 'Cabo de Rede / Conexão Altomex Azul',              'Cabos',           null, null,         'Altomex', null,        25.00, null, 0, 'un', true),
    ((select user_id from dono), 'Adaptador Dual Lightning Audio & Charge J-008',    'Acessórios',      null, 'J-008',      null,      'J-008',      20.00, null, 3, 'un', true),
    ((select user_id from dono), 'Fone TWS Auricular KAIDI KD-7026',                 'Áudio / Acessórios', null, 'KD-7026',   'Kaidi',   'KD-7026',    60.00, null, 2, 'un', true),
    ((select user_id from dono), 'Suporte de Celular para Moto LEHMOX LEY-1602',     'Acessórios / Moto', null, 'LEY-1602',   'Lehmox',  'LEY-1602',   25.00, null, 2, 'un', true)
)
insert into public.estoque (user_id, aparelho, categoria, subcategoria, sku, marca, modelo, preco_venda, custo, quantidade, unidade, ativo)
select user_id, aparelho, categoria, subcategoria, sku, marca, modelo, preco_venda, custo, quantidade, unidade, ativo
from produtos
on conflict (user_id, sku) where sku is not null do nothing
on conflict (user_id, aparelho) where sku is null do nothing;
