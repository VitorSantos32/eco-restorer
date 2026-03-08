-- SCRIPT PARA POPULAR DADOS INICIAIS DO RANKING
-- Execute este script APÓS executar o supabase_setup.sql
-- Cole no SQL Editor do Supabase

-- Remover permanentemente a constraint de foreign key para tornar o ranking independente
ALTER TABLE public.global_ranking DROP CONSTRAINT IF EXISTS global_ranking_user_id_fkey;

-- Inserir dados de exemplo diretamente no ranking global
INSERT INTO public.global_ranking (user_id, username, avatar_url, score, level, missions_completed, last_updated) VALUES
('550e8400-e29b-41d4-a716-446655440000', 'Vitor Santos', 'eco', 15420, 45, 23, NOW()),
('550e8400-e29b-41d4-a716-446655440001', 'Pedro Nacimento', 'leaf', 14890, 42, 21, NOW()),
('550e8400-e29b-41d4-a716-446655440002', 'Nandara Thereza', 'globe', 14250, 38, 19, NOW()),
('550e8400-e29b-41d4-a716-446655440003', 'Lucas Andrade', 'ninja', 13890, 35, 18, NOW()),
('550e8400-e29b-41d4-a716-446655440004', 'João Santana', 'tree', 13560, 33, 17, NOW()),
('550e8400-e29b-41d4-a716-446655440005', 'João Gabriel', 'shield', 13210, 31, 16, NOW()),
('550e8400-e29b-41d4-a716-446655440006', 'Bianca Andrade', 'bolt', 12890, 29, 15, NOW()),
('550e8400-e29b-41d4-a716-446655440007', 'Vitória Cadide', 'trophy', 12540, 28, 14, NOW()),
('550e8400-e29b-41d4-a716-446655440008', 'Cynthia Cadide', 'green', 12200, 26, 13, NOW()),
('550e8400-e29b-41d4-a716-446655440009', 'Nicole Ferreira', 'hero', 11890, 25, 12, NOW()),
('550e8400-e29b-41d4-a716-446655440010', 'Alexandre Mendes', 'star', 11500, 24, 11, NOW()),
('550e8400-e29b-41d4-a716-446655440011', 'Bruna Silva', 'pine', 11100, 23, 10, NOW()),
('550e8400-e29b-41d4-a716-446655440012', 'Gean Carlos', 'water', 10800, 22, 9, NOW()),
('550e8400-e29b-41d4-a716-446655440013', 'Carlos Eduardo', 'earth', 10500, 21, 8, NOW()),
('550e8400-e29b-41d4-a716-446655440014', 'Guilherme Santos', 'temp', 10200, 20, 7, NOW())
ON CONFLICT (user_id) DO NOTHING;

-- Verificar se os dados foram inseridos
SELECT
  ROW_NUMBER() OVER (ORDER BY score DESC) as rank,
  username,
  score,
  level,
  missions_completed
FROM public.global_ranking
ORDER BY score DESC
LIMIT 15;