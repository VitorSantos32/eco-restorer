-- SCRIPT SQL PARA CONFIGURAÇÃO DO SUPABASE - ECO-RESTORER
-- Copie e cole este script no SQL Editor do seu projeto Supabase.

-- 1. Habilitar extensões necessárias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Tabela de Perfis (Profiles)
-- Armazena os dados globais do jogador, recursos e progresso.
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE,
  avatar_url TEXT,
  level INTEGER DEFAULT 1,
  experience INTEGER DEFAULT 0,
  score INTEGER DEFAULT 0,
  resources JSONB DEFAULT '{"water": 150, "energy": 75, "happiness": 60, "ecoCredits": 100}'::JSONB,
  global_progress INTEGER DEFAULT 35,
  missions_completed INTEGER DEFAULT 0,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Tabela de Missões (Missions)
-- Armazena as definições das missões disponíveis no jogo.
CREATE TABLE IF NOT EXISTS public.missions (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  pollution_level INTEGER,
  lat DOUBLE PRECISION,
  lng DOUBLE PRECISION,
  total_debris INTEGER,
  total_trees INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Tabela de Progresso de Missões do Usuário (User Missions)
-- Rastreia o progresso individual de cada jogador em cada missão.
CREATE TABLE IF NOT EXISTS public.user_missions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  mission_id TEXT REFERENCES public.missions(id) ON DELETE CASCADE,
  current_debris INTEGER DEFAULT 0,
  current_trees INTEGER DEFAULT 0,
  completed BOOLEAN DEFAULT FALSE,
  debris_spots JSONB DEFAULT '[]'::JSONB,
  tree_spots JSONB DEFAULT '[]'::JSONB,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(user_id, mission_id)
);

-- 5. Tabela de Ranking Global (Global Ranking)
-- Armazena o ranking global dos jogadores baseado no score total
CREATE TABLE IF NOT EXISTS public.global_ranking (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  username TEXT NOT NULL,
  avatar_url TEXT,
  score INTEGER DEFAULT 0,
  level INTEGER DEFAULT 1,
  missions_completed INTEGER DEFAULT 0,
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(user_id)
);

-- 6. Políticas RLS (Row Level Security)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.missions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_missions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.global_ranking ENABLE ROW LEVEL SECURITY;

-- Políticas para profiles
CREATE POLICY "Users can view all profiles" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Políticas para missions (todos podem ver)
CREATE POLICY "Anyone can view missions" ON public.missions FOR SELECT USING (true);

-- Políticas para user_missions
CREATE POLICY "Users can view own missions" ON public.user_missions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own missions" ON public.user_missions FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own missions" ON public.user_missions FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Políticas para global_ranking
CREATE POLICY "Anyone can view global ranking" ON public.global_ranking FOR SELECT USING (true);
CREATE POLICY "Users can update own ranking" ON public.global_ranking FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own ranking" ON public.global_ranking FOR INSERT WITH CHECK (auth.uid() = user_id);

-- 7. Funções e Triggers

-- Função para atualizar o ranking global automaticamente
CREATE OR REPLACE FUNCTION update_global_ranking()
RETURNS TRIGGER AS $$
BEGIN
  -- Inserir ou atualizar o ranking do usuário
  INSERT INTO public.global_ranking (user_id, username, avatar_url, score, level, missions_completed, last_updated)
  VALUES (
    NEW.id,
    COALESCE(NEW.username, 'Eco-Guerreiro'),
    NEW.avatar_url,
    NEW.score,
    NEW.level,
    NEW.missions_completed,
    NOW()
  )
  ON CONFLICT (user_id)
  DO UPDATE SET
    username = EXCLUDED.username,
    avatar_url = EXCLUDED.avatar_url,
    score = EXCLUDED.score,
    level = EXCLUDED.level,
    missions_completed = EXCLUDED.missions_completed,
    last_updated = NOW();

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger para atualizar ranking quando profile é atualizado
CREATE OR REPLACE TRIGGER trigger_update_global_ranking
  AFTER INSERT OR UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION update_global_ranking();

-- 8. Índices para performance
CREATE INDEX IF NOT EXISTS idx_profiles_score ON public.profiles(score DESC);
CREATE INDEX IF NOT EXISTS idx_profiles_level ON public.profiles(level DESC);
CREATE INDEX IF NOT EXISTS idx_global_ranking_score ON public.global_ranking(score DESC);
CREATE INDEX IF NOT EXISTS idx_global_ranking_last_updated ON public.global_ranking(last_updated DESC);

-- 9. Dados iniciais de missões
INSERT INTO public.missions (id, name, description, image_url, pollution_level, lat, lng, total_debris, total_trees) VALUES
('rio-amazonas', 'Rio Amazonas', 'Restaure as margens do maior rio do mundo', '/images/amazon.jpg', 85, -3.4653, -62.2159, 150, 200),
('floresta-atlantica', 'Floresta Atlântica', 'Proteja a biodiversidade da Mata Atlântica', '/images/atlantic.jpg', 75, -23.5505, -46.6333, 120, 180),
('pantanal', 'Pantanal', 'Salve o maior bioma úmido do mundo', '/images/pantanal.jpg', 70, -17.8227, -57.2858, 100, 150),
('cerrado', 'Cerrado', 'Preserve o berço das águas brasileiras', '/images/cerrado.jpg', 65, -15.5989, -47.8822, 90, 130),
('caatinga', 'Caatinga', 'Restaure a vegetação do semiárido', '/images/caatinga.jpg', 60, -9.4099, -40.5033, 80, 110)
ON CONFLICT (id) DO NOTHING;

-- 5. Tabela de Tecnologias (Technologies)
-- Armazena a árvore de tecnologias do jogo.
CREATE TABLE IF NOT EXISTS public.technologies (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  cost INTEGER,
  icon TEXT,
  effect JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. Tabela de Tecnologias Desbloqueadas pelo Usuário (User Technologies)
CREATE TABLE IF NOT EXISTS public.user_technologies (
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  tech_id TEXT REFERENCES public.technologies(id) ON DELETE CASCADE,
  unlocked_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  PRIMARY KEY (user_id, tech_id)
);

-- 7. Configurar Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.missions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_missions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.technologies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_technologies ENABLE ROW LEVEL SECURITY;

-- 8. Políticas de Segurança (RLS Policies)

-- Perfis: Todos podem ver, apenas o dono pode editar
CREATE POLICY "Perfis públicos são visíveis por todos." ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Usuários podem inserir seu próprio perfil." ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Usuários podem atualizar seu próprio perfil." ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Missões: Todos podem ler
CREATE POLICY "Missões são visíveis por todos." ON public.missions FOR SELECT USING (true);

-- Progresso de Missões: Apenas o dono pode ver e editar
CREATE POLICY "Usuários veem seu próprio progresso." ON public.user_missions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Usuários inserem seu próprio progresso." ON public.user_missions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Usuários atualizam seu próprio progresso." ON public.user_missions FOR UPDATE USING (auth.uid() = user_id);

-- Tecnologias: Todos podem ler
CREATE POLICY "Tecnologias são visíveis por todos." ON public.technologies FOR SELECT USING (true);

-- Tecnologias Desbloqueadas: Apenas o dono pode ver e editar
CREATE POLICY "Usuários veem suas tecnologias." ON public.user_technologies FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Usuários desbloqueiam tecnologias." ON public.user_technologies FOR INSERT WITH CHECK (auth.uid() = user_id);

-- 9. Trigger para criar perfil automaticamente no Sign Up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, username, avatar_url)
  VALUES (
    new.id, 
    COALESCE(new.raw_user_meta_data->>'username', 'EcoPlayer_' || substr(new.id::text, 1, 5)), 
    COALESCE(new.raw_user_meta_data->>'avatar_url', 'https://picsum.photos/seed/eco/200/200')
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- 10. Inserir Dados Iniciais (Seed Data)

-- Missões Iniciais
INSERT INTO public.missions (id, name, description, pollution_level, lat, lng, total_debris, total_trees) VALUES
('smog_valley', 'Vale da Poluição (Brasil)', 'Área industrial abandonada coberta por fumaça tóxica.', 85, -23.5505, -46.6333, 10, 5),
('beijing_smog', 'Névoa de Pequim (China)', 'A capital enfrenta níveis críticos de poluição.', 95, 39.9042, 116.4074, 15, 10),
('amazon_deforestation', 'Reserva da Amazônia', 'Grandes áreas de floresta foram derrubadas.', 70, -3.4653, -62.2159, 5, 20),
('london_river', 'Rio Tâmisa (Reino Unido)', 'Resíduos plásticos estão sufocando a vida marinha.', 60, 51.5074, -0.1278, 20, 5),
('new_york_waste', 'Distrito de Resíduos (EUA)', 'Acúmulo massivo de lixo eletrônico.', 82, 40.7128, -74.0060, 18, 7)
ON CONFLICT (id) DO NOTHING;

-- Tecnologias Iniciais
INSERT INTO public.technologies (id, name, description, cost, icon, effect) VALUES
('solar_efficiency', 'Painéis Flexíveis', 'Reduz o custo de energia em 20%.', 150, 'solar_power', '{"type": "efficiency", "value": 0.2}'),
('drone_cleaning', 'Drones de Limpeza', 'Aumenta velocidade de coleta em 30%.', 300, 'precision_manufacturing', '{"type": "speed", "value": 0.3}'),
('nano_fertilizer', 'Nano-Fertilizante', 'Árvores crescem 50% mais rápido.', 500, 'science', '{"type": "speed", "value": 0.5}'),
('eco_scanner', 'Eco-Scanner Pro', 'Aumenta ganhos de Eco-Créditos em 25%.', 800, 'biotech', '{"type": "resource", "value": 0.25}')
ON CONFLICT (id) DO NOTHING;
