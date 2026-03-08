'use client';

import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'motion/react';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowRight } from 'lucide-react';
import { useRanking, type RankingUser } from '@/hooks/use-ranking';

type GameState = 'LOGIN' | 'MENU' | 'MAP' | 'GAMEPLAY' | 'TECH_TREE' | 'REWARDS' | 'SUCCESS' | 'RANKING';

const GuestWarningModal = ({ isOpen, onConfirm }: { isOpen: boolean; onConfirm: () => void }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onConfirm}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[200]"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[201] w-full max-w-md"
          >
            <div className="card-modern p-8 border-2 border-primary/50 shadow-2xl shadow-primary/30">
              <div className="flex items-start gap-4 mb-6">
                <span className="material-symbols-outlined text-5xl text-primary text-glow flex-shrink-0">
                  info
                </span>
                <div className="flex-1">
                  <h2 className="text-2xl font-black text-text-primary mb-2">
                    Modo Convidado
                  </h2>
                  <p className="text-text-secondary text-sm leading-relaxed">
                    Você está jogando no Modo Convidado. Seu progresso será salvo apenas localmente nesta sessão. Ao fechar o navegador, seus dados serão perdidos.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={onConfirm}
                  className="flex-1 px-6 py-3 rounded-xl btn-modern text-background-dark font-bold text-center transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-primary/50"
                >
                  Entendi! Começar a Jogar
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

const RewardsScreen = ({ onReward }: { onReward: (type: 'ENERGY' | 'WATER') => void }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeType, setActiveType] = useState<'ENERGY' | 'WATER' | null>(null);

  const handleAction = (type: 'ENERGY' | 'WATER') => {
    setIsProcessing(true);
    setActiveType(type);
    
    const url = type === 'ENERGY' 
      ? 'https://www.instagram.com/vitors.dev/' 
      : 'https://tramppo.com.br/conscientizacao-do-meio-ambiente-acoes-praticas-para-preservar-o-planeta/';
    
    window.open(url, '_blank');

    setTimeout(() => {
      onReward(type);
      setIsProcessing(false);
      setActiveType(null);
    }, 2000);
  };

  return (
    <div className="px-4 py-6 md:px-10 md:py-8 flex flex-col gap-6 md:gap-8 max-w-[1000px] mx-auto">
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl md:text-4xl font-black text-glow bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent">
            Ações de Conscientização
          </h1>
          <span className="badge-modern text-glow">Eco-Apoio</span>
        </div>
        <p className="text-text-secondary text-sm">Apoie nossa comunidade e aprenda sobre preservação para ganhar recursos vitais.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {[
          {
            type: 'ENERGY' as const,
            label: 'Energia da Comunidade',
            amount: '+50 kWh',
            icon: 'bolt',
            color: 'text-yellow-400',
            bg: 'bg-gradient-to-br from-yellow-500/20 to-yellow-600/10',
            description: 'Siga nosso desenvolvedor no Instagram para fortalecer a rede.',
            cta: 'VISITAR INSTAGRAM'
          },
          {
            type: 'WATER' as const,
            label: 'Conhecimento Vital',
            amount: '+100 L',
            icon: 'water_drop',
            color: 'text-blue-400',
            bg: 'bg-gradient-to-br from-blue-500/20 to-blue-600/10',
            description: 'Leia sobre ações práticas para preservar o nosso planeta.',
            cta: 'LER ARTIGO'
          },
        ].map((reward) => (
          <div key={reward.type} className="card-modern p-5 md:p-8 flex flex-col items-center gap-4 md:gap-6 relative overflow-hidden group">
            <div className={`size-16 md:size-24 rounded-full ${reward.bg} flex items-center justify-center mb-1 md:mb-2 group-hover:scale-110 transition-all duration-300 border border-white/10`}>
              <span className={`material-symbols-outlined text-4xl md:text-5xl ${reward.color} drop-shadow-lg`}>{reward.icon}</span>
            </div>
            <div className="text-center">
              <h3 className="text-2xl font-bold text-text-primary">{reward.label}</h3>
              <p className={`text-3xl font-black ${reward.color} mt-1 text-glow`}>{reward.amount}</p>
              <p className="text-text-muted text-xs mt-4 max-w-[200px] mx-auto">{reward.description}</p>
            </div>

            <button
              disabled={isProcessing}
              onClick={() => handleAction(reward.type)}
              className={`w-full py-5 btn-modern text-lg transition-all flex items-center justify-center gap-3 text-white font-bold ${
                isProcessing
                  ? 'bg-surface text-text-muted cursor-not-allowed'
                  : ''
              }`}
            >
              <span className="material-symbols-outlined">{reward.type === 'ENERGY' ? 'person_add' : 'menu_book'}</span>
              {isProcessing && activeType === reward.type ? 'PROCESSANDO...' : reward.cta}
            </button>

            {isProcessing && activeType === reward.type && (
              <div className="absolute inset-0 bg-gradient-to-br from-background-dark/95 to-surface/95 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-10 rounded-2xl">
                <div className="size-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin mb-4" />
                <p className="text-white font-bold mb-2 text-glow">Validando sua ação...</p>
                <p className="text-xs text-text-secondary">Obrigado por apoiar a causa ambiental!</p>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="card-modern p-6 flex items-center gap-4">
        <span className="material-symbols-outlined text-primary text-3xl text-glow">volunteer_activism</span>
        <p className="text-sm text-text-secondary">Ao realizar estas ações, você ajuda a manter o projeto vivo e se educa sobre o meio ambiente.</p>
      </div>
    </div>
  );
};

const MenuScreen = ({ onStartTestMode, onBack }: { onStartTestMode: () => void, onBack: () => void }) => (
  <div className="flex-1 flex flex-col items-center justify-center bg-gradient-to-br from-background-dark to-secondary p-6 md:p-10 gap-6 md:gap-8">
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="text-center mb-4"
    >
      <h2 className="text-4xl md:text-6xl font-black text-glow bg-gradient-to-r from-primary via-primary-glow to-primary bg-clip-text text-transparent mb-2">
        Menu Principal
      </h2>
      <p className="text-text-secondary text-lg">Configurações e Modos de Jogo</p>
    </motion.div>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 w-full max-w-2xl">
      <motion.button
        whileHover={{ scale: 1.05, y: -8 }}
        whileTap={{ scale: 0.98 }}
        onClick={onBack}
        className="card-modern p-8 flex flex-col items-center gap-4 group hover:border-primary/50"
      >
        <span className="material-symbols-outlined text-5xl md:text-7xl text-primary group-hover:scale-110 transition-all duration-300 text-glow">map</span>
        <div className="text-center">
          <span className="text-2xl font-bold block text-text-primary">Voltar ao Mapa</span>
          <span className="text-sm text-text-secondary">Continuar sua jornada de restauração</span>
        </div>
      </motion.button>

      <motion.button
        whileHover={{ scale: 1.05, y: -8 }}
        whileTap={{ scale: 0.98 }}
        onClick={onStartTestMode}
        className="card-modern p-8 flex flex-col items-center gap-4 group hover:border-yellow-500/50"
      >
        <span className="material-symbols-outlined text-5xl md:text-7xl text-yellow-400 group-hover:scale-110 transition-all duration-300 text-glow">bug_report</span>
        <div className="text-center">
          <span className="text-2xl font-bold block text-text-primary">Modo de Teste</span>
          <span className="text-sm text-text-secondary">Recursos Infinitos (999 Energia/Água)</span>
        </div>
      </motion.button>
    </div>

    <motion.button
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.5 }}
      onClick={onBack}
      className="mt-8 text-text-muted hover:text-text-secondary transition-colors flex items-center gap-2"
    >
      <span className="material-symbols-outlined">close</span> Fechar Menu
    </motion.button>
  </div>
);

interface Resources {
  water: number;
  energy: number;
  happiness: number;
  ecoCredits: number;
}

interface Technology {
  id: string;
  name: string;
  description: string;
  cost: number;
  icon: string;
  effect: {
    type: 'speed' | 'efficiency' | 'resource';
    value: number;
  };
  unlocked: boolean;
}

interface MissionSpot {
  id: string;
  lat: number;
  lng: number;
  completed: boolean;
}

interface Mission {
  id: string;
  name: string;
  description: string;
  image: string;
  pollutionLevel: number;
  objectives: {
    debris: { current: number; total: number };
    trees: { current: number; total: number };
  };
  lat: number;
  lng: number;
  debrisSpots: MissionSpot[];
  treeSpots: MissionSpot[];
}

const INITIAL_RESOURCES: Resources = {
  water: 150,
  energy: 75,
  happiness: 60,
  ecoCredits: 100,
};

const IMAGES = {
  LOGIN_BG: '/images/imagem-login.jpg', 
  LOGO: '/images/logo2.png',
  AVATAR: '/images/Avatar.png',
  MINI_MAP: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBEFp_ysjF-E-GIH_Nq3IVSJRa7ENM_d5I3vmino7fGfUuAzsCGglG9ebsil5CdoDUfQuIDBehNmhlhiruK13TeRu4cwqUmBCDrjHXWHVzadmCqgXGazG2c-deB23ENutfTa8zZ6BMc3958roYTL5SeVNjSQ4gJ9ryDwP83PP355PAdqt2RS6d1xxyqkyWxaAAbO5atXqivOHwbE_SJ_J9cxJG5lBvVfS0vnEuAaSCpH3m8ehIgP5F5Fdmr2o35I8Wfp7eYGliWFRdb',
  WORLD_MAP: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDxN5WsKOC1O9IMMnsvfgcOyxBvzojx_a8qg_K--5x7VUJjeQN9PS37bwQMiQRTMF55Td22mb_m1EfMq8kxVdKpW4ho3iwC7IcRg9HhtXwcpkEu3qRU2iBAHB8f53E4yry_p3T9z0xKGx7SfBhSW9v220ckenj4MlFwJtEgtIrU3pEIo8N3ceUntheazWfaiPS-J-wK-Bw-jI8SJP41FcLpy_nPtzAV0ETJ-BuwMihEP1Mz-_xg4HxAmenfzBv0Zy6coRL29FKHJGjY',
  SMOG_VALLEY: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDIF8S_Xnx-lluypYwqkwMEPvlM-nJJiJmo_zHKY7puYaThp-76EqT0lnS98vP1fQXWaZSFPDZFVappL8TE_t1sPhWmqwrHHeJ3zta4FqETkdmnmRqX8FwJFm_1apzFyM-Dq38qB3sGQt4xS3tT1E4q2CVX8PCfSWLkuB_pXI2xHwhANpf4J1Bawjda7sHy0AjbWupI2H7SQtTkFmjf0mZgP0ac-xDoun9DPaySWP4ez0eehz-dip24LlwP0AcSmUSuh8YCpG24841F',
  HEATWAVE: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA_RN520ERGaj_hAfAQ4E55LG_DLGdfzNS-AQZxopPwUZYq_Vjicb8ycGpW2KqLnphwnSjotm5YLIfLVn-u9CYn-frO-h6YOcFDlOX2rpFubJ3aJOIWJEo0EuxKa1pj--lmZkz1rtK1BSbzcxaHuKxjelD9YF7iuvg99dtffIjFNBSRwbOZtomg9idy1Mn7iOcYTtQ8AOLTYitVniKU8dPwNpEY-XL420fRkwb6GR-Z827l3LnyuFlTgmYXU9aKgv37zs8vsCh4MF3D',
  CHARACTER: '/images/CHARACTER.png',
  BACKPACK: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCLZArgZtdzOFC-2Q_qQtvewEDZgPg1Au8kNXDwyMlLqin4IJt1NiaAepwOatbpiz6Wij7E7XceGfr7IHFMcLVGyFJOClt2jPOCUfSUju8yZg6Ef-Jgz2bFhOYXiDFPyyKUHeNTfADmzH9UGc8oXtV1zEOKd-wRTzzQL44PUqLiq3Mqt58l33yCqQfuXpFKCYabqBfMKAiSY6KN_MJNAWh313F7OoQqeTbjMcxxmFwiMUiUT-AZkV72vLom4LGNgeT98zo7S8p5Orrt',
  SHOVEL: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDy8FjRZqvHaUFypT-oHbounWpbN8Fh6REElsU4KRgabZKOj3F70iLm1XgsoLesjm3a90EUurtMJiWTioIFKpJsQbVKlTIe69oh0zl9gSy6LwubXLcHNLpFb4qDdYEbsM5AiudJd2ku3pUx0BhvgInXtOj98kdZm-ZHNJNr8RRi41C3ChLUi3uq-vfyThuixgwi5PzBoXz2zwkOGVvnxNn6kF_hW7b-aVWM6E5TSy1smjAWvCAHNYwpAy8gr0kVHZR-tcBOWIom6gIC',
  BOOTS: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD10SzxEn8EOnnXGCWn83ijOCSgyNtSYK12e8n3jZQKK1_63--jr84ELtAffpksHHSaucobGBbmeNoZ5nuYITzQB2UUPTWmn9BG41hN571NXVYtyK_gJ_coVNsmiTqrVuuuYYAwvNGD3VxPbdqhLR69D-e3sjaXg4RGCebOSGDa2OsibRaUFidvv99mgYKGHrRfT_tuIJHJkURO84-1aHavPAhtx7PmSAGF08Y4htqbmoztrBcgw6cQVyAD7hO07w3-azGed0gvjsKI',
  COMPOST: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC7xDA6sc1iBb4ZV1zyINiJvKMZIxKTKwNn8zyO0-PNQnpvuq8mCUOglaLzVTDTmAPDP2MQnDJQrqjVmSzmKPLU7veCyN7u-Z5EXM9oSMQB4SBqQqgs0iky7wRQqqtQp-cI8KQeBXuOnIVmzNTmGvMGuHnZOxk4sYS9YmSvSYboMXYzDEZCyfUT_XBvf9MLvsN6XpVZFo5nN7p--okS1G02ViNUMx2NdXPa5ys31AaDDFoySAarZKNPDbJgXKR1OjcytXLUqQCqWmDH',
  SUCCESS_BEFORE: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBdaRjRlt7G9SwbpBUhDTo6CZkr7DRbDHqPl_OJRDYU9Rc-LdZrFoRI-_BePgFCgEo9RhmmvrjXfAxBcbOwc85PiCLFEMM528H2raZJGTDffHrzVNMp6n8I-Gokqv62q1cOv9qTu0ktKALCQE-A6opgOYMMaCoQHaY7fPlJgaPmjnqPVTKpXuks6In2z7qBnByjdGp-klZQv5AmHhLtxj9HDGLzOB2H6AGdk-BOBnPP-I8SvNLXZYlsa9raV1sleBZH9GNrGFxcxxFf',
  SUCCESS_AFTER: '/images/SUCCESS_AFTER.jpg',
  ECO_CITY: 'https://images.unsplash.com/photo-1518005020251-58296d80ca65?q=80&w=1920&auto=format&fit=crop',
};

const generateSpots = (count: number, prefix: string, centerLat: number, centerLng: number) => {
  return Array.from({ length: count }).map((_, i) => ({
    id: `${prefix}_${i}`,
    lat: centerLat + (Math.random() - 0.5) * 0.01,
    lng: centerLng + (Math.random() - 0.5) * 0.01,
    completed: false
  }));
};

const MISSIONS: Mission[] = [
  {
    id: 'smog_valley',
    name: 'Vale da Poluição (Brasil)',
    description: 'Uma área industrial abandonada coberta por fumaça tóxica. Limpe os resíduos e plante árvores para restaurar o ar.',
    image: IMAGES.SMOG_VALLEY,
    pollutionLevel: 85,
    objectives: {
      debris: { current: 0, total: 10 },
      trees: { current: 0, total: 5 },
    },
    lat: -23.5505,
    lng: -46.6333,
    debrisSpots: generateSpots(10, 'debris', -23.5505, -46.6333),
    treeSpots: generateSpots(5, 'tree', -23.5505, -46.6333)
  },
  {
    id: 'beijing_smog',
    name: 'Névoa de Pequim (China)',
    description: 'A capital enfrenta níveis críticos de poluição. Implemente filtros de ar e restaure parques urbanos.',
    image: IMAGES.SMOG_VALLEY,
    pollutionLevel: 95,
    objectives: {
      debris: { current: 0, total: 15 },
      trees: { current: 0, total: 10 },
    },
    lat: 39.9042,
    lng: 116.4074,
    debrisSpots: generateSpots(15, 'debris_bj', 39.9042, 116.4074),
    treeSpots: generateSpots(10, 'tree_bj', 39.9042, 116.4074)
  },
  {
    id: 'amazon_deforestation',
    name: 'Reserva da Amazônia',
    description: 'Grandes áreas de floresta foram derrubadas. Precisamos de reflorestamento em massa.',
    image: IMAGES.SUCCESS_AFTER,
    pollutionLevel: 70,
    objectives: {
      debris: { current: 0, total: 5 },
      trees: { current: 0, total: 20 },
    },
    lat: -3.4653,
    lng: -62.2159,
    debrisSpots: generateSpots(5, 'debris_amz', -3.4653, -62.2159),
    treeSpots: generateSpots(20, 'tree_amz', -3.4653, -62.2159)
  },
  {
    id: 'london_river',
    name: 'Rio Tâmisa (Reino Unido)',
    description: 'Resíduos plásticos estão sufocando a vida marinha no rio. Limpe as margens e instale barreiras.',
    image: IMAGES.SUCCESS_BEFORE,
    pollutionLevel: 60,
    objectives: {
      debris: { current: 0, total: 20 },
      trees: { current: 0, total: 5 },
    },
    lat: 51.5074,
    lng: -0.1278,
    debrisSpots: generateSpots(20, 'debris_ldn', 51.5074, -0.1278),
    treeSpots: generateSpots(5, 'tree_ldn', 51.5074, -0.1278)
  },
  {
    id: 'new_york_waste',
    name: 'Distrito de Resíduos (EUA)',
    description: 'Acúmulo massivo de lixo eletrônico. Recupere materiais e crie espaços verdes verticais.',
    image: IMAGES.SMOG_VALLEY,
    pollutionLevel: 82,
    objectives: {
      debris: { current: 0, total: 18 },
      trees: { current: 0, total: 7 },
    },
    lat: 40.7128,
    lng: -74.0060,
    debrisSpots: generateSpots(18, 'debris_ny', 40.7128, -74.0060),
    treeSpots: generateSpots(7, 'tree_ny', 40.7128, -74.0060)
  }
];

const INITIAL_TECHS: Technology[] = [
  { id: 'solar_efficiency', name: 'Painéis Flexíveis', description: 'Reduz o custo de energia de todas as ações em 20%.', cost: 150, icon: 'solar_power', unlocked: false, effect: { type: 'efficiency', value: 0.2 } },
  { id: 'drone_cleaning', name: 'Drones de Limpeza', description: 'Aumenta a velocidade de coleta de destroços em 30%.', cost: 300, icon: 'precision_manufacturing', unlocked: false, effect: { type: 'speed', value: 0.3 } },
  { id: 'nano_fertilizer', name: 'Nano-Fertilizante', description: 'Árvores crescem instantaneamente e dão mais pontos.', cost: 500, icon: 'science', unlocked: false, effect: { type: 'speed', value: 0.5 } },
  { id: 'eco_scanner', name: 'Eco-Scanner Pro', description: 'Revela recursos raros e aumenta ganhos de Eco-Créditos em 25%.', cost: 800, icon: 'biotech', unlocked: false, effect: { type: 'resource', value: 0.25 } },
  { id: 'quantum_recycler', name: 'Reciclador Quântico', description: 'Transforma destroços em energia pura. Ganhos massivos de score.', cost: 1500, icon: 'cyclone', unlocked: false, effect: { type: 'resource', value: 0.4 } },
  { id: 'atmospheric_condenser', name: 'Condensador Atmosférico', description: 'Gera água automaticamente a cada ciclo. Reduz custos em 40%.', cost: 2500, icon: 'cloud_download', unlocked: false, effect: { type: 'efficiency', value: 0.4 } },
  { id: 'global_satellite', name: 'Satélite de Restauração', description: 'Aumenta o raio de ação no mapa e reduz custos em 60%.', cost: 5000, icon: 'satellite_alt', unlocked: false, effect: { type: 'efficiency', value: 0.6 } },
  { id: 'terraforming_core', name: 'Núcleo de Terraformação', description: 'A tecnologia definitiva. Dobra todos os ganhos de score e créditos.', cost: 10000, icon: 'public', unlocked: false, effect: { type: 'resource', value: 1.0 } },
];

const LoginScreen = ({ onGuest, setGameState }: { onGuest: () => void, setGameState: (state: GameState) => void }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleToggleForm = () => {
    setIsLogin(!isLogin);
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    if (isLogin) {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setError(error.message);
    } else {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) {
        setError(error.message);
      } else {
        alert('Verifique seu e-mail para confirmar o cadastro!');
        setIsLogin(true);
      }
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex flex-col lg:flex-row overflow-hidden">
      
      {/* Mobile: top image banner with animated overlay */}
      <div className="lg:hidden relative h-52 w-full shrink-0 overflow-hidden">
        <Image
          src={IMAGES.LOGIN_BG}
          alt="Fundo de Login"
          fill
          className="object-cover"
          priority
        />
        {/* Animated color overlay that shifts between login/signup — mirrors the desktop feel */}
        <motion.div
          key={isLogin ? 'login-overlay' : 'signup-overlay'}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="absolute inset-0"
          style={{
            background: isLogin
              ? 'linear-gradient(135deg, rgba(0,0,0,0.55) 0%, rgba(19,236,19,0.08) 100%)'
              : 'linear-gradient(135deg, rgba(19,236,19,0.12) 0%, rgba(0,0,0,0.4) 100%)'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#0a0a0a]" />
        <motion.div
          key={isLogin ? 'login-text' : 'signup-text'}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="absolute bottom-4 left-6"
        >
          <p className="text-white font-black text-2xl tracking-tight drop-shadow-lg">Eco-Restorer</p>
          <p className="text-[#22c55e] text-sm font-medium drop-shadow">
            {isLogin ? 'Bem-vindo de volta, Eco-Guerreiro!' : 'Junte-se à missão de restauração global.'}
          </p>
        </motion.div>
      </div>

      {/* Form panel */}
      <div
        className={`w-full lg:w-1/2 flex flex-col items-center justify-center p-6 lg:p-8 relative z-10 transition-all duration-700 ease-in-out ${
          isLogin ? "lg:translate-x-full" : "lg:translate-x-0"
        }`}
      >
        <div className="w-full max-w-md space-y-6 lg:space-y-8">
          
          <div className="text-center space-y-2">
            <h1 className="text-2xl lg:text-3xl font-semibold tracking-tight">{isLogin ? "Bem-vindo de volta" : "Criar uma conta"}</h1>
            <p className="text-sm text-gray-400">
              {isLogin ? (
                <>
                  Não tem uma conta?{" "}
                  <button
                    onClick={handleToggleForm}
                    className="text-[#16a34a] underline underline-offset-4 hover:text-[#22c55e] transition-colors"
                  >
                    Cadastre-se
                  </button>
                </>
              ) : (
                <>
                  Já tem uma conta?{" "}
                  <button
                    onClick={handleToggleForm}
                    className="text-[#16a34a] underline underline-offset-4 hover:text-[#22c55e] transition-colors"
                  >
                    Entrar
                  </button>
                </>
              )}
            </p>
          </div>

          <form onSubmit={handleEmailAuth} className="space-y-5">
            
            <div className="space-y-2">
              <Label htmlFor="email" className="text-xs font-medium uppercase tracking-wider text-gray-400">
                Digite seu e-mail
              </Label>
              <Input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu@email.com"
                className="h-12 bg-[#1a1a1a] border-[#2a2a2a] text-white placeholder:text-gray-500 focus-visible:ring-[#16a34a] focus-visible:border-[#16a34a]"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-xs font-medium uppercase tracking-wider text-gray-400">
                Digite sua senha
              </Label>
              <Input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="h-12 bg-[#1a1a1a] border-[#2a2a2a] text-white placeholder:text-gray-500 focus-visible:ring-[#16a34a] focus-visible:border-[#16a34a]"
              />
            </div>

            {error && (
              <div className="p-4 bg-red-500/20 border border-red-500/30 rounded-2xl text-red-200 text-sm font-medium">
                {error}
              </div>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-[#16a34a] hover:bg-[#15803d] text-white font-medium uppercase text-sm tracking-wider disabled:opacity-50"
            >
              {loading ? 'CARREGANDO...' : (isLogin ? "ENTRAR" : "COMEÇAR GRÁTIS")}
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </form>

          <div className="text-center">
            <button 
              onClick={onGuest}
              className="text-gray-400 hover:text-white text-sm underline underline-offset-4 transition-colors"
            >
              Jogar como Convidado
            </button>
          </div>
        </div>
      </div>

      {/* Desktop: right image panel */}
      <div
        className={`hidden lg:block lg:w-1/2 relative overflow-hidden transition-all duration-700 ease-in-out ${
          isLogin ? "lg:-translate-x-full" : "lg:translate-x-0"
        }`}
      >
        <Image
          src={IMAGES.LOGIN_BG}
          alt="Fundo de Login"
          fill
          className="object-cover"
          priority
        />
      </div>
    </div>
  );
};

const Navbar = ({ state, setState, resources, onLogout }: { state: GameState, setState: (s: GameState) => void, resources: Resources, onLogout: () => void }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const navItems = [
    { id: 'MAP' as GameState, icon: 'map', label: 'Mapa' },
    { id: 'REWARDS' as GameState, icon: 'redeem', label: 'Recompensas' },
    { id: 'TECH_TREE' as GameState, icon: 'account_tree', label: 'Tech' },
    { id: 'RANKING' as GameState, icon: 'leaderboard', label: 'Rank' },
  ];
  const handleNav = (s: GameState) => { setState(s); setMenuOpen(false); };
  return (
    <>
      <header className="flex items-center justify-between border-b border-border bg-gradient-to-r from-background-dark/95 to-secondary/95 backdrop-blur-md px-4 md:px-10 py-3 md:py-4 relative z-50 shadow-lg shadow-black/50">
        <div className="relative w-32 h-10 md:w-56 md:h-16 shrink-0">
          <Image src={IMAGES.LOGO} alt="Eco-Restaurador Logo" fill className="object-contain brightness-110 contrast-105" referrerPolicy="no-referrer" />
        </div>
        <div className="hidden sm:flex flex-1 justify-center gap-2 md:gap-4 px-2">
          {[
            { icon: 'water_drop', color: 'text-blue-400', val: resources.water, unit: 'L' },
            { icon: 'bolt', color: 'text-yellow-400', val: resources.energy, unit: 'kWh' },
            { icon: 'favorite', color: 'text-pink-400', val: resources.happiness, unit: '%' },
            { icon: 'payments', color: 'text-primary', val: resources.ecoCredits, unit: 'EC' },
          ].map((r) => (
            <div key={r.icon} className="flex items-center gap-1.5 bg-gradient-to-r from-surface to-surface-hover rounded-xl px-2 md:px-3 py-1.5 border border-border shadow-md">
              <span className={`material-symbols-outlined ${r.color} text-base text-glow`}>{r.icon}</span>
              <span className="text-text-primary text-xs font-bold">{r.val} <span className="hidden md:inline">{r.unit}</span></span>
            </div>
          ))}
        </div>
        <nav className="hidden lg:flex items-center gap-3">
          {navItems.map(item => (
            <button key={item.id} onClick={() => setState(item.id)} className={`text-sm font-bold flex items-center gap-2 transition-all duration-300 px-3 py-2 rounded-xl ${
              state === item.id ? 'bg-primary/20 text-primary border border-primary/50' : 'text-text-secondary hover:text-primary hover:bg-primary/10'
            }`}>
              <span className="material-symbols-outlined text-lg">{item.icon}</span>
              <span className="hidden xl:inline">{item.label}</span>
            </button>
          ))}
          <button onClick={onLogout} className="text-sm font-bold flex items-center gap-2 text-red-400 hover:text-red-300 transition-all px-3 py-2 rounded-xl hover:bg-red-500/10 ml-2">
            <span className="material-symbols-outlined text-lg">logout</span>
          </button>
          <div className="relative size-9 rounded-xl border-2 border-primary overflow-hidden shadow-lg shadow-primary/20 ml-1">
            <Image src={IMAGES.AVATAR} alt="Avatar" fill className="object-cover" referrerPolicy="no-referrer" />
          </div>
        </nav>
        <button onClick={() => setMenuOpen(o => !o)} className="lg:hidden flex items-center justify-center size-10 rounded-xl border border-border bg-surface text-text-primary ml-2 shrink-0">
          <span className="material-symbols-outlined text-xl">{menuOpen ? 'close' : 'menu'}</span>
        </button>
      </header>
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="lg:hidden fixed top-[57px] left-0 right-0 z-40 bg-background-dark/97 backdrop-blur-xl border-b border-border shadow-2xl"
          >
            <div className="sm:hidden flex gap-2 px-4 pt-3 pb-2 overflow-x-auto">
              {[
                { icon: 'water_drop', color: 'text-blue-400', val: `${resources.water} L` },
                { icon: 'bolt', color: 'text-yellow-400', val: `${resources.energy} kWh` },
                { icon: 'favorite', color: 'text-pink-400', val: `${resources.happiness}%` },
                { icon: 'payments', color: 'text-primary', val: `${resources.ecoCredits} EC` },
              ].map(r => (
                <div key={r.icon} className="flex items-center gap-1.5 bg-surface rounded-xl px-3 py-2 border border-border shrink-0">
                  <span className={`material-symbols-outlined ${r.color} text-base`}>{r.icon}</span>
                  <span className="text-xs font-bold text-text-primary">{r.val}</span>
                </div>
              ))}
            </div>
            <div className="flex flex-col p-4 gap-1">
              {navItems.map(item => (
                <button key={item.id} onClick={() => handleNav(item.id)} className={`flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all text-left ${
                  state === item.id ? 'bg-primary/20 text-primary border border-primary/50' : 'text-text-secondary hover:bg-surface'
                }`}>
                  <span className="material-symbols-outlined">{item.icon}</span>
                  {item.label}
                </button>
              ))}
              <button onClick={() => { onLogout(); setMenuOpen(false); }} className="flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-red-400 hover:bg-red-500/10 transition-all mt-1 border-t border-border pt-3">
                <span className="material-symbols-outlined">logout</span> Sair
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

import dynamic from 'next/dynamic';
import 'leaflet/dist/leaflet.css';

const MapContainer = dynamic(() => import('react-leaflet').then(mod => mod.MapContainer), { ssr: false });
const TileLayer = dynamic(() => import('react-leaflet').then(mod => mod.TileLayer), { ssr: false });
const Marker = dynamic(() => import('react-leaflet').then(mod => mod.Marker), { ssr: false });
const Popup = dynamic(() => import('react-leaflet').then(mod => mod.Popup), { ssr: false });
const CircleMarker = dynamic(() => import('react-leaflet').then(mod => mod.CircleMarker), { ssr: false });

const WorldMapScreen = ({ onSelectMission, globalProgress, missions }: { onSelectMission: (m: Mission) => void, globalProgress: number, missions: Mission[] }) => {
  const [localMissions, setLocalMissions] = useState<Mission[]>(missions);
  const [selectedId, setSelectedId] = useState(missions[0].id);
  const selectedMission = localMissions.find(m => m.id === selectedId) || localMissions[0];
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [isMapLoaded, setIsMapLoaded] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          setUserLocation([lat, lng]);
          
          const nearby: Mission[] = [
            {
              id: 'local_hotspot_1',
              name: 'Zona Crítica Local A',
              description: 'Detectamos altos níveis de resíduos nesta área próxima a você. Precisamos de uma equipe de limpeza imediata.',
              image: IMAGES.SMOG_VALLEY,
              pollutionLevel: 88,
              objectives: { debris: { current: 0, total: 15 }, trees: { current: 0, total: 5 } },
              lat: lat + 0.02,
              lng: lng + 0.02,
              debrisSpots: generateSpots(15, 'debris_local_1', lat + 0.02, lng + 0.02),
              treeSpots: generateSpots(5, 'tree_local_1', lat + 0.02, lng + 0.02)
            },
            {
              id: 'local_hotspot_2',
              name: 'Reserva em Degradação',
              description: 'Uma área verde próxima está perdendo biodiversidade. Plante árvores nativas para restaurar o ecossistema.',
              image: IMAGES.SUCCESS_BEFORE,
              pollutionLevel: 65,
              objectives: { debris: { current: 0, total: 5 }, trees: { current: 0, total: 12 } },
              lat: lat - 0.015,
              lng: lng + 0.03,
              debrisSpots: generateSpots(5, 'debris_local_2', lat - 0.015, lng + 0.03),
              treeSpots: generateSpots(12, 'tree_local_2', lat - 0.015, lng + 0.03)
            }
          ];
          setLocalMissions([...missions, ...nearby]);
          setIsMapLoaded(true);
        },
        (error) => {
          console.warn("Aviso: Não foi possível obter localização precisa. Usando padrão (São Paulo).", {
            code: error.code,
            message: error.message
          });
          setUserLocation([-23.5505, -46.6333]);
          setIsMapLoaded(true);
        },
        { timeout: 10000, enableHighAccuracy: false }
      );
    } else {
      setTimeout(() => setIsMapLoaded(true), 0);
    }
  }, [missions]);

  if (!isMapLoaded) return <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-background-dark via-secondary to-background-dark">
    <div className="text-center">
      <div className="size-20 border-4 border-primary/20 border-t-primary rounded-full animate-spin mx-auto mb-6 shadow-lg shadow-primary/20"></div>
      <p className="text-primary text-2xl font-black text-glow mb-2">Inicializando Sistema de Navegação</p>
      <p className="text-text-secondary text-sm">Carregando dados geoespaciais...</p>
      <div className="mt-4 flex justify-center gap-1">
        <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
        <div className="w-2 h-2 bg-primary rounded-full animate-pulse" style={{animationDelay: '0.2s'}}></div>
        <div className="w-2 h-2 bg-primary rounded-full animate-pulse" style={{animationDelay: '0.4s'}}></div>
      </div>
    </div>
  </div>;

  return (
    <div className="flex flex-col p-4 md:p-10 gap-5 md:gap-8 bg-gradient-to-br from-background-dark via-secondary/50 to-background-dark">
      <div className="flex flex-col gap-4">
        <div className="flex justify-between items-end">
          <div>
            <h2 className="text-2xl md:text-4xl font-black tracking-tight bg-gradient-to-r from-primary via-primary-glow to-primary bg-clip-text text-transparent text-glow">
              Mapa de Restauração Global
            </h2>
            <p className="text-text-secondary text-sm md:text-lg mt-1 md:mt-2 hidden sm:block">Selecione uma zona crítica para iniciar operação de limpeza</p>
          </div>
          <div className="text-right">
            <p className="text-primary text-3xl md:text-5xl font-black text-glow">{globalProgress}%</p>
            <p className="text-[11px] uppercase tracking-[0.3em] text-text-muted font-bold">Terra Recuperada</p>
          </div>
        </div>
        <div className="rounded-full bg-gradient-to-r from-surface to-surface-hover h-4 overflow-hidden border border-primary/30 shadow-lg shadow-primary/10">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${globalProgress}%` }}
            className="h-full bg-gradient-to-r from-primary to-primary-glow shadow-[0_0_20px_#13ec13]"
            transition={{ duration: 1, ease: "easeOut" }}
          />
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-5 md:gap-8 lg:flex-1 lg:min-h-0">
        <div className="relative rounded-3xl overflow-hidden border border-primary/30 bg-gradient-to-br from-black/60 to-surface/40 backdrop-blur-xl h-[240px] md:h-[380px] lg:flex-1 lg:h-auto shadow-2xl shadow-primary/10">
          {userLocation && (
            <MapContainer
              center={userLocation}
              zoom={4}
              style={{ height: '100%', width: '100%', background: 'linear-gradient(135deg, #0a0a0a 0%, #000000 100%)' }}
              zoomControl={false}
              className="rounded-3xl"
            >
              <TileLayer
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
              />

              <CircleMarker
                center={userLocation}
                radius={12}
                pathOptions={{
                  color: '#13ec13',
                  fillColor: '#13ec13',
                  fillOpacity: 0.9,
                  weight: 2
                }}
              >
                <Popup className="custom-popup">
                  <div className="bg-surface border border-primary/30 rounded-lg p-3 text-text-primary">
                    <p className="font-bold text-primary">Sua Localização</p>
                    <p className="text-xs text-text-secondary mt-1">Base de operações ativa</p>
                  </div>
                </Popup>
              </CircleMarker>

              {localMissions.map((mission) => (
                <CircleMarker
                  key={mission.id}
                  center={[mission.lat, mission.lng]}
                  radius={selectedId === mission.id ? 18 : 14}
                  pathOptions={{
                    color: selectedId === mission.id ? '#fff' : '#13ec13',
                    fillColor: '#13ec13',
                    fillOpacity: selectedId === mission.id ? 0.9 : 0.7,
                    weight: selectedId === mission.id ? 4 : 2,
                    className: selectedId === mission.id ? 'animate-pulse' : ''
                  }}
                  eventHandlers={{
                    click: () => setSelectedId(mission.id),
                  }}
                >
                  <Popup className="custom-popup">
                    <div className="bg-surface border border-primary/30 rounded-lg p-3 text-text-primary">
                      <p className="font-bold text-primary">{mission.name}</p>
                      <p className="text-xs text-red-400 mt-1">{mission.pollutionLevel}% Poluição</p>
                      <p className="text-xs text-text-secondary mt-1">{mission.description.slice(0, 60)}...</p>
                    </div>
                  </Popup>
                </CircleMarker>
              ))}
            </MapContainer>
          )}

          <div className="absolute top-6 right-6 flex flex-col gap-3 z-[1000]">
            <button
              onClick={() => setUserLocation(prev => prev ? [...prev] : null)}
              className="size-14 flex items-center justify-center rounded-2xl bg-gradient-to-br from-surface to-surface-hover backdrop-blur-md border border-primary/30 hover:border-primary/60 hover:bg-primary/10 transition-all duration-300 shadow-xl shadow-black/50 hover:shadow-primary/20"
              title="Centralizar em mim"
            >
              <span className="material-symbols-outlined text-primary text-glow">my_location</span>
            </button>
            <button
              onClick={() => {}}
              className="size-14 flex items-center justify-center rounded-2xl bg-gradient-to-br from-surface to-surface-hover backdrop-blur-md border border-primary/30 hover:border-primary/60 hover:bg-primary/10 transition-all duration-300 shadow-xl shadow-black/50 hover:shadow-primary/20"
              title="Atualizar dados"
            >
              <span className="material-symbols-outlined text-primary text-glow">refresh</span>
            </button>
          </div>

          <div className="absolute bottom-6 left-6 bg-gradient-to-r from-surface/90 to-surface-hover/90 backdrop-blur-xl border border-primary/30 rounded-2xl px-6 py-3 text-xs text-text-primary font-mono uppercase tracking-widest z-[1000] shadow-xl">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-primary rounded-full animate-pulse"></span>
              {userLocation ? `COORD: ${userLocation[0].toFixed(4)} | ${userLocation[1].toFixed(4)}` : 'SINCRONIZANDO GPS...'}
            </div>
          </div>
        </div>

        <div className="w-full lg:w-96 flex flex-col gap-4 md:gap-6 shrink-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedMission.id}
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -20 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="card-modern p-4 md:p-8 shadow-2xl flex flex-col gap-3 md:gap-6 lg:h-full border-primary/30"
            >
              <div className="flex items-center justify-between">
                <p className="text-primary text-xs font-black uppercase tracking-[0.3em] flex items-center gap-3">
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-primary shadow-lg shadow-primary/50"></span>
                  </span>
                  MISSÃO ATIVA
                </p>
                <div className="px-3 py-1 rounded-full bg-gradient-to-r from-red-500/20 to-red-600/20 text-red-400 text-xs font-bold border border-red-500/40 shadow-lg">
                  CRÍTICO
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-xl md:text-3xl font-black tracking-tight leading-tight text-text-primary">{selectedMission.name}</h3>
                <p className="text-sm text-text-secondary leading-relaxed font-medium">{selectedMission.description}</p>
              </div>

              <div className="relative h-32 md:h-48 rounded-2xl overflow-hidden border border-primary/30 group shadow-xl">
                <Image src={selectedMission.image} alt={selectedMission.name} fill className="object-cover transition-all duration-700 group-hover:scale-110" referrerPolicy="no-referrer" />
                <div className="absolute inset-0 bg-gradient-to-t from-background-dark/80 via-transparent to-primary/10" />
                <div className="absolute bottom-4 left-4 right-4">
                  <div className="bg-gradient-to-r from-surface/90 to-surface-hover/90 backdrop-blur-md border border-primary/30 rounded-xl px-4 py-2">
                    <p className="text-xs text-primary font-bold uppercase tracking-widest">Zona de Combate Ativa</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gradient-to-br from-red-500/10 to-red-600/5 p-3 md:p-5 rounded-2xl border border-red-500/20 shadow-lg">
                  <p className="text-xs text-red-400 font-black uppercase tracking-widest mb-2">NÍVEL DE POLUIÇÃO</p>
                  <p className="text-3xl font-black text-red-400 text-glow">{selectedMission.pollutionLevel}%</p>
                  <div className="mt-2 h-1 bg-red-500/20 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-red-500 to-red-600 rounded-full" style={{width: `${selectedMission.pollutionLevel}%`}}></div>
                  </div>
                </div>
                <div className="bg-gradient-to-br from-yellow-500/10 to-orange-500/5 p-3 md:p-5 rounded-2xl border border-yellow-500/20 shadow-lg">
                  <p className="text-xs text-yellow-400 font-black uppercase tracking-widest mb-2">PRIORIDADE</p>
                  <p className="text-2xl font-black text-yellow-400 text-glow">CRÍTICA</p>
                  <div className="flex gap-1 mt-2">
                    {[1, 2, 3, 4, 5].map(i => (
                      <div key={i} className={`h-2 flex-1 rounded-full shadow-lg ${i <= 4 ? 'bg-gradient-to-r from-yellow-400 to-orange-400 animate-pulse' : 'bg-surface'}`} />
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="text-lg font-bold text-text-primary uppercase tracking-wider">Objetivos da Missão</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-gradient-to-br from-surface to-surface-hover p-4 rounded-xl border border-border">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="material-symbols-outlined text-blue-400">delete</span>
                      <span className="text-xs font-bold text-blue-400 uppercase">Resíduos</span>
                    </div>
                    <p className="text-xl font-black text-text-primary">{selectedMission.objectives.debris.current}/{selectedMission.objectives.debris.total}</p>
                  </div>
                  <div className="bg-gradient-to-br from-surface to-surface-hover p-4 rounded-xl border border-border">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="material-symbols-outlined text-green-400">nature</span>
                      <span className="text-xs font-bold text-green-400 uppercase">Árvores</span>
                    </div>
                    <p className="text-xl font-black text-text-primary">{selectedMission.objectives.trees.current}/{selectedMission.objectives.trees.total}</p>
                  </div>
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onSelectMission(selectedMission)}
                className="w-full py-6 btn-modern text-background-dark font-black text-xl rounded-2xl flex items-center justify-center gap-3 shadow-2xl shadow-primary/30 transition-all group"
              >
                <span className="material-symbols-outlined text-2xl group-hover:rotate-12 transition-transform">rocket_launch</span>
                INICIAR OPERAÇÃO
                <span className="material-symbols-outlined group-hover:translate-x-2 transition-transform">arrow_forward</span>
              </motion.button>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

const GameplayScreen = ({ mission, onAction, onFinish, resources, energyCost, waterCost, onGoToRewards }: {
  mission: Mission;
  onAction: (type: 'DEBRIS' | 'TREE', spotId?: string) => void;
  onFinish: () => void;
  resources: { energy: number; water: number };
  energyCost: number;
  waterCost: number;
  onGoToRewards: () => void;
}) => {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const animFrameRef = React.useRef<number>(0);
  const [selectedTool, setSelectedTool] = useState<'DEBRIS' | 'TREE'>('DEBRIS');
  const [feedback, setFeedback] = useState<{ text: string; type: 'debris' | 'tree' } | null>(null);
  const [resourceAlert, setResourceAlert] = useState<{ missing: 'energy' | 'water' | 'both' } | null>(null);
  const [actionCount, setActionCount] = useState(0);

  // ── Isometric grid constants ──────────────────────────────────────────────
  const GS   = 22;          // grid cells per axis (GS×GS city)
  const TW   = 96;          // iso tile width  (pixels)
  const TH   = 48;          // iso tile height (pixels, TW/2)
  const FLOOR_H = 28;       // pixels per building floor (iso z-height)
  // Canvas covers the full isometric extent + margins
  const W = GS * TW + 200;
  const H = 80 + GS * TH + 320;  // tight fit: city bottom + margin (80 = ISO_OY)
  // Iso origin: top-center of the diamond grid
  const ISO_OX = W / 2;
  const ISO_OY = 80;
  // World→screen for iso grid cell (gx,gy) at floor z
  const isoX = (gx: number, gy: number) => ISO_OX + (gx - gy) * (TW / 2);
  const isoY = (gx: number, gy: number, z = 0) => ISO_OY + (gx + gy) * (TH / 2) - z;

  const theme = React.useMemo(() => {
    type Pal = {
      sky1:string; sky2:string;
      road:string; roadEdge:string; roadLine:string; roadMark:string;
      sidewalk:string; sidewalkEdge:string;
      // Building faces: top=roof, left=left-face, right=right-face
      bTopLight:string; bTopDark:string;
      bLeft:string; bLeftDark:string;
      bRight:string; bRightDark:string;
      bAccent:string;        // window frames / ledges
      winLit:string; winDark:string; winBroken:string;
      rubble:string; rubbleDark:string; rubbleLight:string;
      crater:string; craterDark:string;
      shadow:string; fog:string; light:string;
    };
    const p: Record<string,Pal> = {
      new_york_waste: {
        sky1:'#0e0c0a', sky2:'#16140e',
        road:'#1c1c1c', roadEdge:'#141414', roadLine:'#2a2a28', roadMark:'#383830',
        sidewalk:'#242018', sidewalkEdge:'#1a1814',
        bTopLight:'#4a4438', bTopDark:'#322e26',
        bLeft:'#282420', bLeftDark:'#1c1a16',
        bRight:'#333028', bRightDark:'#1e1c18',
        bAccent:'#3c382c',
        winLit:'#e8c050', winDark:'#0e0c08', winBroken:'#1a1610',
        rubble:'#3a3428', rubbleDark:'#221e16', rubbleLight:'#4e4838',
        crater:'#141210', craterDark:'#0a0806',
        shadow:'rgba(0,0,0,0.55)', fog:'rgba(140,120,60,0.07)', light:'rgba(200,170,80,0.06)'
      },
      smog_valley: {
        sky1:'#0c0a06', sky2:'#181408',
        road:'#1a1806', roadEdge:'#120e04', roadLine:'#2c280a', roadMark:'#3a3410',
        sidewalk:'#221c08', sidewalkEdge:'#181406',
        bTopLight:'#4e4416', bTopDark:'#342e0c',
        bLeft:'#2a2408', bLeftDark:'#1c1804',
        bRight:'#38300e', bRightDark:'#221c06',
        bAccent:'#423c12',
        winLit:'#d4a830', winDark:'#0c0a04', winBroken:'#181404',
        rubble:'#3c3410', rubbleDark:'#201c08', rubbleLight:'#504618',
        crater:'#120e04', craterDark:'#0a0802',
        shadow:'rgba(0,0,0,0.55)', fog:'rgba(160,130,20,0.08)', light:'rgba(220,170,30,0.06)'
      },
      beijing_smog: {
        sky1:'#080614', sky2:'#100c20',
        road:'#12101e', roadEdge:'#0c0a16', roadLine:'#1e1a30', roadMark:'#2a2440',
        sidewalk:'#181428', sidewalkEdge:'#100e1e',
        bTopLight:'#3a3062', bTopDark:'#261e44',
        bLeft:'#1e1838', bLeftDark:'#141028',
        bRight:'#28204c', bRightDark:'#1a1434',
        bAccent:'#302858',
        winLit:'#9060f0', winDark:'#080614', winBroken:'#14102a',
        rubble:'#2a2448', rubbleDark:'#18142e', rubbleLight:'#38305e',
        crater:'#100c1e', craterDark:'#080614',
        shadow:'rgba(0,0,0,0.60)', fog:'rgba(80,50,200,0.08)', light:'rgba(120,80,255,0.06)'
      },
      amazon_deforestation: {
        sky1:'#060a04', sky2:'#0c1008',
        road:'#101808', roadEdge:'#0a1006', roadLine:'#1c2c0c', roadMark:'#283e10',
        sidewalk:'#141e06', sidewalkEdge:'#0e1604',
        bTopLight:'#3a4e10', bTopDark:'#26360a',
        bLeft:'#1c2808', bLeftDark:'#141c04',
        bRight:'#26340c', bRightDark:'#1a2206',
        bAccent:'#30420e',
        winLit:'#50e050', winDark:'#060a04', winBroken:'#101808',
        rubble:'#283a0c', rubbleDark:'#162206', rubbleLight:'#364e12',
        crater:'#0e1406', craterDark:'#080c04',
        shadow:'rgba(0,0,0,0.55)', fog:'rgba(30,120,20,0.08)', light:'rgba(50,180,40,0.05)'
      },
      london_river: {
        sky1:'#060810', sky2:'#0c1020',
        road:'#0e1018', roadEdge:'#080c12', roadLine:'#18202e', roadMark:'#222c3e',
        sidewalk:'#101420', sidewalkEdge:'#0c1018',
        bTopLight:'#2a3c58', bTopDark:'#1c2840',
        bLeft:'#14203a', bLeftDark:'#0e1828',
        bRight:'#1e2e4a', bRightDark:'#141e34',
        bAccent:'#243450',
        winLit:'#4090f0', winDark:'#060810', winBroken:'#10182a',
        rubble:'#182438', rubbleDark:'#0e1828', rubbleLight:'#223050',
        crater:'#0c1020', craterDark:'#060810',
        shadow:'rgba(0,0,0,0.60)', fog:'rgba(20,70,180,0.08)', light:'rgba(40,110,240,0.05)'
      },
    };
    return p[mission.id] || p['new_york_waste'];
  }, [mission.id]);

  const seed = React.useMemo(() => {
    let h = 0;
    for (let i = 0; i < mission.id.length; i++) h = (Math.imul(31, h) + mission.id.charCodeAt(i)) | 0;
    return Math.abs(h);
  }, [mission.id]);

  const rng = (s: number) => {
    s = (s ^ 61) ^ (s >>> 16); s += (s << 3); s ^= (s >>> 4);
    s = Math.imul(s, 0x27d4eb2d); return ((s ^ (s >>> 15)) >>> 0) / 0xffffffff;
  };

  // ── Isometric city data ───────────────────────────────────────────────────
  const map = React.useMemo(() => {
    type Cell = { type: 'road'|'building'|'rubble'|'crater'; height: number; variant: number; collapsed: boolean; collapseDir: number; windows: boolean[][] };
    const grid: Cell[][] = [];

    // Build a block pattern: road every 4 cells
    for (let gy = 0; gy < GS; gy++) {
      grid[gy] = [];
      for (let gx = 0; gx < GS; gx++) {
        const isRoadX = gx % 5 === 0;
        const isRoadY = gy % 5 === 0;
        if (isRoadX || isRoadY) {
          grid[gy][gx] = { type:'road', height:0, variant:0, collapsed:false, collapseDir:0, windows:[] };
        } else {
          const v = rng(seed + gx*100 + gy*7);
          const collapsed = v > 0.62;
          const isCrater = !collapsed && v < 0.06;
          const isRubble = !collapsed && !isCrater && v < 0.12;
          const floors = collapsed ? 1+Math.floor(rng(seed+gx*77+gy)*3) : 2+Math.floor(rng(seed+gx*77+gy)*7);
          // Window grid
          const wCols = 2 + Math.floor(rng(seed+gx*13+gy)*3);
          const wRows = Math.min(floors, 3+Math.floor(rng(seed+gx+gy*13)*3));
          const wins: boolean[][] = Array.from({length:wRows},(_,r)=>Array.from({length:wCols},(_,c)=>rng(seed+gx*17+gy*11+r*100+c)>0.4));
          grid[gy][gx] = {
            type: isCrater?'crater':isRubble?'rubble':'building',
            height: floors,
            variant: Math.floor(rng(seed+gx*31+gy*13)*4),
            collapsed,
            collapseDir: Math.floor(rng(seed+gx+gy)*4),
            windows: wins
          };
        }
      }
    }
    return { grid };
  }, [seed]);


  // Place spots on road cells in the iso grid
  const roadCells = React.useMemo(() => {
    const cells: Array<{gx:number;gy:number}> = [];
    for (let gy=0;gy<GS;gy++) for (let gx=0;gx<GS;gx++) if (map.grid[gy][gx].type==='road') cells.push({gx,gy});
    return cells;
  }, [map]);

  const debrisGrid = React.useMemo(() => mission.debrisSpots.map((spot, i) => {
    const cell = roadCells[Math.floor(rng(seed+i*37+1)*roadCells.length)] || {gx:1,gy:1};
    const ox = (rng(seed+i*37+2)-0.5)*TW*0.6, oy = (rng(seed+i*37+3)-0.5)*TH*0.6;
    return { id: spot.id, completed: spot.completed,
      x: isoX(cell.gx,cell.gy) + ox, y: isoY(cell.gx,cell.gy) + oy,
      gx:cell.gx, gy:cell.gy, variant: Math.floor(rng(seed+i*37+4)*3) };
  }), [mission.debrisSpots, seed, roadCells]);

  const treeGrid = React.useMemo(() => mission.treeSpots.map((spot, i) => {
    const cell = roadCells[Math.floor(rng(seed+i*53+1)*roadCells.length)] || {gx:2,gy:2};
    const ox = (rng(seed+i*53+2)-0.5)*TW*0.5, oy = (rng(seed+i*53+3)-0.5)*TH*0.5;
    return { id: spot.id, completed: spot.completed,
      x: isoX(cell.gx,cell.gy) + ox, y: isoY(cell.gx,cell.gy) + oy,
      gx:cell.gx, gy:cell.gy, variant: Math.floor(rng(seed+i*53+5)*3),
      growProgress: spot.completed ? 1 : 0 };
  }), [mission.treeSpots, seed, roadCells]);

  const playerRef = React.useRef({ x: isoX(GS/2,GS/2), y: isoY(GS/2,GS/2), tx: isoX(GS/2,GS/2), ty: isoY(GS/2,GS/2), dir: 0, moving: false, speed: 0 });
  const particlesRef = React.useRef<Array<{ x: number; y: number; vx: number; vy: number; life: number; maxLife: number; color: string; size: number; type: string }>>([]);
  const floatersRef = React.useRef<Array<{ x: number; y: number; vy: number; text: string; life: number; color: string; size: number }>>([]);
  const initCX = Math.max(0, isoX(GS/2, GS/2) - 500);
  const initCY = Math.max(0, isoY(GS/2, GS/2) - 280);
  const cameraRef = React.useRef({ x: initCX, y: initCY, tx: initCX, ty: initCY });
  const debrisRef = React.useRef(debrisGrid);
  const treeRef = React.useRef(treeGrid);
  const selectedToolRef = React.useRef(selectedTool);
  const resourcesRef = React.useRef(resources);
  const energyCostRef = React.useRef(energyCost);
  const waterCostRef = React.useRef(waterCost);
  const tickRef = React.useRef(0);
  const growTimersRef = React.useRef<Record<string, number>>({});

  // Update refs synchronously on every render — avoids stale closure problem
  resourcesRef.current = resources;
  energyCostRef.current = energyCost;
  waterCostRef.current = waterCost;

  React.useEffect(() => { debrisRef.current = debrisGrid; }, [debrisGrid]);
  React.useEffect(() => { treeRef.current = treeGrid; }, [treeGrid]);
  React.useEffect(() => { selectedToolRef.current = selectedTool; }, [selectedTool]);

  const spawnDebrisParticles = (x: number, y: number) => {
    const colors = ['#ef4444','#f97316','#fbbf24','#dc2626','#b45309'];
    for (let i = 0; i < 20; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1 + Math.random() * 4;
      particlesRef.current.push({
        x, y, vx: Math.cos(angle)*speed, vy: Math.sin(angle)*speed - 1,
        life: 1, maxLife: 1, color: colors[Math.floor(Math.random()*colors.length)],
        size: 2 + Math.random() * 5, type: 'debris'
      });
    }
    for (let i = 0; i < 6; i++) {
      const angle = Math.random() * Math.PI * 2;
      particlesRef.current.push({
        x, y, vx: Math.cos(angle)*0.5, vy: -2 - Math.random()*2,
        life: 1, maxLife: 1, color: 'rgba(180,120,40,0.8)', size: 8 + Math.random()*8, type: 'smoke'
      });
    }
  };

  const spawnTreeParticles = (x: number, y: number) => {
    const colors = ['#22c55e','#4ade80','#86efac','#16a34a','#bbf7d0','#13ec13'];
    for (let i = 0; i < 24; i++) {
      const angle = -Math.PI/2 + (Math.random()-0.5)*Math.PI*1.5;
      const speed = 1.5 + Math.random() * 3.5;
      particlesRef.current.push({
        x, y, vx: Math.cos(angle)*speed, vy: Math.sin(angle)*speed,
        life: 1, maxLife: 1, color: colors[Math.floor(Math.random()*colors.length)],
        size: 3 + Math.random() * 6, type: 'leaf'
      });
    }
    for (let i = 0; i < 8; i++) {
      const angle = Math.random() * Math.PI * 2;
      const r = Math.random() * 30;
      particlesRef.current.push({
        x: x + Math.cos(angle)*r, y: y + Math.sin(angle)*r,
        vx: 0, vy: -0.3 - Math.random()*0.5,
        life: 1, maxLife: 1, color: 'rgba(100,255,100,0.4)', size: 12 + Math.random()*12, type: 'glow'
      });
    }
  };

  const spawnFloater = (x: number, y: number, text: string, color: string) => {
    floatersRef.current.push({ x, y: y - 20, vy: -1.4, text, life: 1, color, size: 14 });
  };

  const handleCanvasClick = React.useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const cam = cameraRef.current;
    const wx = (e.clientX - rect.left) / rect.width * W + cam.x;
    const wy = (e.clientY - rect.top) / rect.height * H + cam.y;
    const tool = selectedToolRef.current;
    const RADIUS = 44;

    if (tool === 'DEBRIS') {
      for (const d of debrisRef.current) {
        if (!d.completed && Math.hypot(d.x - wx, d.y - wy) < RADIUS) {
          if (resourcesRef.current.energy < energyCostRef.current) {
            setResourceAlert({ missing: 'energy' });
            setTimeout(() => setResourceAlert(null), 5000);
            return;
          }
          const dist = Math.hypot(d.x - playerRef.current.x, d.y - playerRef.current.y);
          playerRef.current.tx = d.x; playerRef.current.ty = d.y; playerRef.current.moving = true;
          setTimeout(() => {
            spawnDebrisParticles(d.x, d.y);
            spawnFloater(d.x, d.y, '+ Limpo', '#f97316');
            onAction('DEBRIS', d.id);
            setActionCount(c => c + 1);
            setFeedback({ text: 'Destroço removido', type: 'debris' });
            setTimeout(() => setFeedback(null), 1600);
          }, Math.min(dist / 3.5, 700));
          return;
        }
      }
    } else {
      for (const t of treeRef.current) {
        if (!t.completed && Math.hypot(t.x - wx, t.y - wy) < RADIUS) {
          const noEnergy = resourcesRef.current.energy < energyCostRef.current;
          const noWater = resourcesRef.current.water < waterCostRef.current;
          if (noEnergy || noWater) {
            setResourceAlert({ missing: noEnergy && noWater ? 'both' : noEnergy ? 'energy' : 'water' });
            setTimeout(() => setResourceAlert(null), 5000);
            return;
          }
          const dist = Math.hypot(t.x - playerRef.current.x, t.y - playerRef.current.y);
          playerRef.current.tx = t.x; playerRef.current.ty = t.y; playerRef.current.moving = true;
          setTimeout(() => {
            spawnTreeParticles(t.x, t.y);
            spawnFloater(t.x, t.y, '+ Plantado', '#13ec13');
            growTimersRef.current[t.id] = 0;
            onAction('TREE', t.id);
            setActionCount(c => c + 1);
            setFeedback({ text: 'Árvore plantada', type: 'tree' });
            setTimeout(() => setFeedback(null), 1600);
          }, Math.min(dist / 3.5, 700));
          return;
        }
      }
    }
    playerRef.current.tx = wx; playerRef.current.ty = wy; playerRef.current.moving = true;
  }, [onAction]);

  const handleCanvasTouch = React.useCallback((e: React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const touch = e.changedTouches[0];
    if (!touch) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const cam = cameraRef.current;
    const wx = (touch.clientX - rect.left) / rect.width * W + cam.x;
    const wy = (touch.clientY - rect.top) / rect.height * H + cam.y;
    const tool = selectedToolRef.current;
    const RADIUS = 60; // larger tap target on mobile

    if (tool === 'DEBRIS') {
      for (const d of debrisRef.current) {
        if (!d.completed && Math.hypot(d.x - wx, d.y - wy) < RADIUS) {
          if (resourcesRef.current.energy < energyCostRef.current) {
            setResourceAlert({ missing: 'energy' });
            setTimeout(() => setResourceAlert(null), 5000);
            return;
          }
          spawnDebrisParticles(d.x, d.y);
          spawnFloater(d.x, d.y, '+ Limpo', '#f97316');
          onAction('DEBRIS', d.id);
          setActionCount(c => c + 1);
          setFeedback({ text: 'Destroço removido', type: 'debris' });
          setTimeout(() => setFeedback(null), 1600);
          return;
        }
      }
    } else {
      for (const t of treeRef.current) {
        if (!t.completed && Math.hypot(t.x - wx, t.y - wy) < RADIUS) {
          const noEnergy = resourcesRef.current.energy < energyCostRef.current;
          const noWater = resourcesRef.current.water < waterCostRef.current;
          if (noEnergy || noWater) {
            setResourceAlert({ missing: noEnergy && noWater ? 'both' : noEnergy ? 'energy' : 'water' });
            setTimeout(() => setResourceAlert(null), 5000);
            return;
          }
          spawnTreeParticles(t.x, t.y);
          spawnFloater(t.x, t.y, '+ Plantado', '#13ec13');
          growTimersRef.current[t.id] = 0;
          onAction('TREE', t.id);
          setActionCount(c => c + 1);
          setFeedback({ text: 'Árvore plantada', type: 'tree' });
          setTimeout(() => setFeedback(null), 1600);
          return;
        }
      }
    }
    playerRef.current.tx = wx; playerRef.current.ty = wy; playerRef.current.moving = true;
  }, [onAction]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;

    // ─── ISOMETRIC CITY RENDERER ──────────────────────────────────────────────
    const pal = theme;
    const { grid } = map;

    // ── Isometric drawing helpers ──────────────────────────────────────────────
    function isoTile(ctx2: CanvasRenderingContext2D, gx2: number, gy2: number, z: number,
                     colorTop: string, colorLeft: string, colorRight: string, floors = 1) {
      const sx = isoX(gx2, gy2);
      const sy = isoY(gx2, gy2, z);
      const tw = TW, th = TH;
      const fh = FLOOR_H * floors;

      // Top face (roof / ground)
      ctx2.fillStyle = colorTop;
      ctx2.beginPath();
      ctx2.moveTo(sx, sy - th/2);
      ctx2.lineTo(sx + tw/2, sy);
      ctx2.lineTo(sx, sy + th/2);
      ctx2.lineTo(sx - tw/2, sy);
      ctx2.closePath(); ctx2.fill();

      // Left face
      ctx2.fillStyle = colorLeft;
      ctx2.beginPath();
      ctx2.moveTo(sx - tw/2, sy);
      ctx2.lineTo(sx, sy + th/2);
      ctx2.lineTo(sx, sy + th/2 + fh);
      ctx2.lineTo(sx - tw/2, sy + fh);
      ctx2.closePath(); ctx2.fill();

      // Right face
      ctx2.fillStyle = colorRight;
      ctx2.beginPath();
      ctx2.moveTo(sx, sy + th/2);
      ctx2.lineTo(sx + tw/2, sy);
      ctx2.lineTo(sx + tw/2, sy + fh);
      ctx2.lineTo(sx, sy + th/2 + fh);
      ctx2.closePath(); ctx2.fill();
    }

    function isoTopEdge(ctx2: CanvasRenderingContext2D, gx2: number, gy2: number, z: number) {
      const sx = isoX(gx2, gy2); const sy = isoY(gx2, gy2, z);
      ctx2.strokeStyle = 'rgba(255,255,255,0.07)'; ctx2.lineWidth = 0.7;
      ctx2.beginPath();
      ctx2.moveTo(sx, sy - TH/2);
      ctx2.lineTo(sx + TW/2, sy);
      ctx2.lineTo(sx, sy + TH/2);
      ctx2.lineTo(sx - TW/2, sy);
      ctx2.closePath(); ctx2.stroke();
    }

    // ── Bake static scene ──────────────────────────────────────────────────────
    const cityCanvas = document.createElement('canvas');
    cityCanvas.width = W; cityCanvas.height = H;
    const cCtx = cityCanvas.getContext('2d')!;

    // Sky gradient
    const skyG = cCtx.createLinearGradient(0, 0, 0, H);
    skyG.addColorStop(0, pal.sky2); skyG.addColorStop(1, pal.sky1);
    cCtx.fillStyle = skyG; cCtx.fillRect(0, 0, W, H);

    // Subtle noise on sky
    for (let si = 0; si < 1200; si++) {
      const sx2 = rng(seed+si*3)*W, sy2 = rng(seed+si*3+1)*H;
      const sa = rng(seed+si*3+2)*0.04;
      cCtx.fillStyle = `rgba(255,255,255,${sa})`;
      cCtx.fillRect(sx2, sy2, 1, 1);
    }

    // Render back-to-front (painter's algorithm): sort by gx+gy
    const drawOrder: Array<{gx:number;gy:number}> = [];
    for (let gy = 0; gy < GS; gy++) for (let gx = 0; gx < GS; gx++) drawOrder.push({gx,gy});
    drawOrder.sort((a,b) => (a.gx+a.gy) - (b.gx+b.gy));

    for (const {gx, gy} of drawOrder) {
      const cell = grid[gy][gx];
      const sx = isoX(gx, gy); const sy = isoY(gx, gy);
      const v = rng(seed + gx*100 + gy*7);

      if (cell.type === 'road') {
        // ── Road tile ────────────────────────────────────────────────────────
        // Ground diamond
        const roadG = cCtx.createLinearGradient(sx-TW/2, sy, sx+TW/2, sy+TH);
        roadG.addColorStop(0, pal.road); roadG.addColorStop(1, pal.roadEdge);
        cCtx.fillStyle = roadG;
        cCtx.beginPath();
        cCtx.moveTo(sx, sy-TH/2); cCtx.lineTo(sx+TW/2,sy);
        cCtx.lineTo(sx,sy+TH/2); cCtx.lineTo(sx-TW/2,sy);
        cCtx.closePath(); cCtx.fill();

        // Road markings (only on major roads)
        const isMajorX = gx % 5 === 0, isMajorY = gy % 5 === 0;
        if (isMajorX || isMajorY) {
          cCtx.strokeStyle = pal.roadMark; cCtx.lineWidth = 1.2;
          cCtx.setLineDash([5, 7]);
          cCtx.beginPath();
          if (isMajorX) {
            cCtx.moveTo(sx-TW/2, sy); cCtx.lineTo(sx, sy+TH/2);
          } else {
            cCtx.moveTo(sx, sy-TH/2); cCtx.lineTo(sx+TW/2, sy);
          }
          cCtx.stroke(); cCtx.setLineDash([]);
        }

        // Subtle road crack
        if (v > 0.7) {
          cCtx.strokeStyle = pal.roadEdge; cCtx.lineWidth = 0.7;
          cCtx.beginPath();
          const cx2 = sx + (v-0.5)*TW*0.5, cy2 = sy + (rng(seed+gx+gy*300)-0.5)*TH*0.5;
          cCtx.moveTo(cx2-8, cy2-4); cCtx.lineTo(cx2, cy2); cCtx.lineTo(cx2+6,cy2+5);
          cCtx.stroke();
        }

        // Sidewalk edge highlight
        cCtx.strokeStyle = pal.sidewalk; cCtx.lineWidth = 1;
        cCtx.beginPath();
        cCtx.moveTo(sx, sy-TH/2); cCtx.lineTo(sx+TW/2,sy);
        cCtx.lineTo(sx,sy+TH/2); cCtx.lineTo(sx-TW/2,sy);
        cCtx.closePath(); cCtx.stroke();

      } else if (cell.type === 'crater') {
        // ── Crater ──────────────────────────────────────────────────────────
        const rdG = cCtx.createLinearGradient(sx-TW/2,sy,sx+TW/2,sy+TH);
        rdG.addColorStop(0,pal.road); rdG.addColorStop(1,pal.roadEdge);
        cCtx.fillStyle = rdG;
        cCtx.beginPath();
        cCtx.moveTo(sx, sy-TH/2); cCtx.lineTo(sx+TW/2,sy);
        cCtx.lineTo(sx,sy+TH/2); cCtx.lineTo(sx-TW/2,sy); cCtx.closePath(); cCtx.fill();
        // Dark hole
        const cg2 = cCtx.createRadialGradient(sx,sy+TH/4,2,sx,sy+TH/4,TW/3);
        cg2.addColorStop(0,pal.craterDark); cg2.addColorStop(0.6,pal.crater); cg2.addColorStop(1,'transparent');
        cCtx.fillStyle = cg2;
        cCtx.beginPath(); cCtx.ellipse(sx, sy+TH/4, TW/3, TH/3, 0, 0, Math.PI*2); cCtx.fill();
        // Rim
        cCtx.strokeStyle = pal.rubbleDark; cCtx.lineWidth = 1.5;
        cCtx.beginPath(); cCtx.ellipse(sx, sy+TH/4, TW/3, TH/3, 0, 0, Math.PI*2); cCtx.stroke();

      } else if (cell.type === 'rubble') {
        // ── Rubble pile ─────────────────────────────────────────────────────
        const rdG2 = cCtx.createLinearGradient(sx-TW/2,sy,sx+TW/2,sy+TH);
        rdG2.addColorStop(0,pal.road); rdG2.addColorStop(1,pal.roadEdge);
        cCtx.fillStyle = rdG2;
        cCtx.beginPath();
        cCtx.moveTo(sx, sy-TH/2); cCtx.lineTo(sx+TW/2,sy);
        cCtx.lineTo(sx,sy+TH/2); cCtx.lineTo(sx-TW/2,sy); cCtx.closePath(); cCtx.fill();
        for (let ri = 0; ri < 6; ri++) {
          const rx2 = sx + (rng(seed+gx*17+gy+ri)-0.5)*TW*0.7;
          const ry2 = sy + TH/4 + (rng(seed+gx+gy*17+ri)-0.5)*TH*0.4;
          const rr = 4 + rng(seed+gx*7+gy+ri*3)*10;
          cCtx.fillStyle = ri%2===0?pal.rubble:pal.rubbleDark;
          cCtx.beginPath();
          const pts = 4+Math.floor(rng(seed+ri*99+gx)*4);
          for (let p2=0;p2<pts;p2++) {
            const ang = (p2/pts)*Math.PI*2+rng(seed+ri+p2)*0.8;
            const rad = rr*(0.5+rng(seed+ri*7+p2)*0.7);
            if(p2===0) cCtx.moveTo(rx2+Math.cos(ang)*rad, ry2+Math.sin(ang)*rad*0.5);
            else cCtx.lineTo(rx2+Math.cos(ang)*rad, ry2+Math.sin(ang)*rad*0.5);
          }
          cCtx.closePath(); cCtx.fill();
          cCtx.fillStyle='rgba(255,255,255,0.05)';
          cCtx.beginPath(); cCtx.ellipse(rx2-rr*0.2,ry2-rr*0.15,rr*0.3,rr*0.15,-0.3,0,Math.PI*2); cCtx.fill();
        }

      } else if (cell.type === 'building') {
        // ── Building ────────────────────────────────────────────────────────
        const h = cell.height;
        const fh = FLOOR_H * h;
        const bx = sx, by2 = sy;

        if (cell.collapsed) {
          // Collapsed building: draw as low rubble mound with structural elements
          const colH = Math.max(1, Math.round(h * 0.3));
          const cfh = FLOOR_H * colH;

          // Ground shadow
          const shG = cCtx.createRadialGradient(bx+TW*0.3, by2+TH*0.5+cfh, 0, bx+TW*0.3, by2+TH*0.5+cfh, TW*0.7);
          shG.addColorStop(0,'rgba(0,0,0,0.40)'); shG.addColorStop(1,'transparent');
          cCtx.fillStyle=shG; cCtx.beginPath(); cCtx.ellipse(bx+TW*0.3,by2+TH*0.5+cfh,TW*0.7,TH*0.4,0,0,Math.PI*2); cCtx.fill();

          // Collapsed mass: skewed/tilted faces
          const tiltX = cell.collapseDir < 2 ? TW*0.18 : -TW*0.18;
          const tiltY = cell.collapseDir % 2 === 0 ? TH*0.08 : -TH*0.08;

          // Rubble top face
          const rtG = cCtx.createLinearGradient(bx-TW/2,by2,bx+TW/2,by2+TH);
          rtG.addColorStop(0,pal.rubbleLight); rtG.addColorStop(1,pal.rubble);
          cCtx.fillStyle=rtG;
          cCtx.beginPath();
          cCtx.moveTo(bx+tiltX, by2-TH/2+tiltY-cfh);
          cCtx.lineTo(bx+TW/2+tiltX, by2+tiltY-cfh);
          cCtx.lineTo(bx+tiltX, by2+TH/2+tiltY-cfh);
          cCtx.lineTo(bx-TW/2+tiltX, by2+tiltY-cfh);
          cCtx.closePath(); cCtx.fill();

          // Left collapsed face
          cCtx.fillStyle=pal.rubbleDark;
          cCtx.beginPath();
          cCtx.moveTo(bx-TW/2+tiltX,by2+tiltY-cfh); cCtx.lineTo(bx+tiltX,by2+TH/2+tiltY-cfh);
          cCtx.lineTo(bx,by2+TH/2); cCtx.lineTo(bx-TW/2,by2); cCtx.closePath(); cCtx.fill();
          // Right collapsed face
          cCtx.fillStyle=pal.rubble;
          cCtx.beginPath();
          cCtx.moveTo(bx+tiltX,by2+TH/2+tiltY-cfh); cCtx.lineTo(bx+TW/2+tiltX,by2+tiltY-cfh);
          cCtx.lineTo(bx+TW/2,by2); cCtx.lineTo(bx,by2+TH/2); cCtx.closePath(); cCtx.fill();

          // Scattered concrete fragments
          for (let fi=0;fi<8;fi++) {
            const fax=bx+(rng(seed+gx*7+fi)-0.5)*TW*1.2;
            const fay=by2+TH/3+(rng(seed+gy*7+fi)-0.5)*TH*0.8;
            const far=3+rng(seed+gx+fi*3)*7;
            cCtx.fillStyle=fi%3===0?pal.rubbleLight:pal.rubble;
            cCtx.beginPath();
            for(let fp=0;fp<5;fp++){
              const fa=fp/5*Math.PI*2+rng(seed+fi*11+fp)*0.6;
              const fr2=far*(0.5+rng(seed+fi*7+fp)*0.7);
              fp===0?cCtx.moveTo(fax+Math.cos(fa)*fr2,fay+Math.sin(fa)*fr2*0.5):cCtx.lineTo(fax+Math.cos(fa)*fr2,fay+Math.sin(fa)*fr2*0.5);
            }
            cCtx.closePath(); cCtx.fill();
          }

          // Exposed rebar / structural rods
          cCtx.strokeStyle='rgba(100,90,80,0.5)'; cCtx.lineWidth=1;
          for(let ri=0;ri<3;ri++){
            const rx3=bx+(rng(seed+gx*13+ri)-0.5)*TW*0.6;
            const ry3=by2-cfh+(rng(seed+gy*13+ri))*cfh*0.5;
            cCtx.beginPath(); cCtx.moveTo(rx3,ry3); cCtx.lineTo(rx3+(rng(seed+ri*99)-0.5)*8,ry3-10-rng(seed+ri*77)*14); cCtx.stroke();
          }

        } else {
          // ── Standing building ────────────────────────────────────────────
          // Ground shadow
          const shG2 = cCtx.createRadialGradient(bx+TW*0.35,by2+TH*0.6+fh,0,bx+TW*0.35,by2+TH*0.6+fh,TW*0.8);
          shG2.addColorStop(0,'rgba(0,0,0,0.45)'); shG2.addColorStop(1,'transparent');
          cCtx.fillStyle=shG2; cCtx.beginPath(); cCtx.ellipse(bx+TW*0.35,by2+TH*0.6+fh,TW*0.8,TH*0.5,0,0,Math.PI*2); cCtx.fill();

          // Choose colours by variant
          const topCols  = [[pal.bTopLight,pal.bTopDark],[pal.bTopDark,pal.bAccent],[pal.bAccent,pal.bTopLight],[pal.bTopLight,pal.bAccent]];
          const leftCols = [[pal.bLeft,pal.bLeftDark],[pal.bLeftDark,pal.bLeft],[pal.bLeft,pal.bAccent],[pal.bLeftDark,pal.bAccent]];
          const rightCols= [[pal.bRight,pal.bRightDark],[pal.bRightDark,pal.bRight],[pal.bRight,pal.bAccent],[pal.bRightDark,pal.bAccent]];
          const [tc1,tc2]=topCols[cell.variant]; const [lc1,lc2]=leftCols[cell.variant]; const [rc1,rc2]=rightCols[cell.variant];

          // ── Draw floors ─────────────────────────────────────────────────
          for (let fl=0; fl<h; fl++) {
            const fz = fl * FLOOR_H;
            const isTop = fl === h-1;
            const floorFrac = fl / Math.max(1,h-1);

            // Top face (only on top floor)
            if (isTop) {
              const tG = cCtx.createLinearGradient(bx-TW/2,by2-fh,bx+TW/2,by2-fh+TH);
              tG.addColorStop(0,tc1); tG.addColorStop(1,tc2);
              cCtx.fillStyle=tG;
              cCtx.beginPath();
              cCtx.moveTo(bx,by2-fh-TH/2); cCtx.lineTo(bx+TW/2,by2-fh);
              cCtx.lineTo(bx,by2-fh+TH/2); cCtx.lineTo(bx-TW/2,by2-fh);
              cCtx.closePath(); cCtx.fill();
              // Roof edge highlight
              cCtx.strokeStyle='rgba(255,255,255,0.10)'; cCtx.lineWidth=0.8;
              cCtx.beginPath();
              cCtx.moveTo(bx,by2-fh-TH/2); cCtx.lineTo(bx+TW/2,by2-fh);
              cCtx.lineTo(bx,by2-fh+TH/2); cCtx.lineTo(bx-TW/2,by2-fh);
              cCtx.closePath(); cCtx.stroke();

              // Rooftop details
              if (h > 4) { // Water tower or antenna
                const rtx=bx-TW*0.15, rty=by2-fh-TH/2-8;
                cCtx.fillStyle=pal.bAccent;
                cCtx.fillRect(rtx-4,rty,8,12);
                cCtx.fillStyle=pal.bTopDark;
                cCtx.beginPath(); cCtx.ellipse(rtx,rty,7,3.5,0,0,Math.PI*2); cCtx.fill();
                // Red blinking light position (animated later)
              }
              if (h > 3 && v > 0.5) { // Antenna
                cCtx.strokeStyle=pal.bAccent; cCtx.lineWidth=1;
                cCtx.beginPath(); cCtx.moveTo(bx+TW*0.15,by2-fh-TH/2); cCtx.lineTo(bx+TW*0.15,by2-fh-TH/2-14); cCtx.stroke();
              }
            }

            // Left face (one floor)
            const lfG = cCtx.createLinearGradient(bx-TW/2,by2-fz,bx,by2-fz+TH/2);
            lfG.addColorStop(0,lc1); lfG.addColorStop(1,lc2);
            cCtx.fillStyle=lfG;
            cCtx.beginPath();
            cCtx.moveTo(bx-TW/2,by2-fz); cCtx.lineTo(bx,by2-fz+TH/2);
            cCtx.lineTo(bx,by2-fz+TH/2+FLOOR_H); cCtx.lineTo(bx-TW/2,by2-fz+FLOOR_H);
            cCtx.closePath(); cCtx.fill();

            // Right face (one floor)
            const rfG = cCtx.createLinearGradient(bx,by2-fz+TH/2,bx+TW/2,by2-fz);
            rfG.addColorStop(0,rc1); rfG.addColorStop(1,rc2);
            cCtx.fillStyle=rfG;
            cCtx.beginPath();
            cCtx.moveTo(bx,by2-fz+TH/2); cCtx.lineTo(bx+TW/2,by2-fz);
            cCtx.lineTo(bx+TW/2,by2-fz+FLOOR_H); cCtx.lineTo(bx,by2-fz+TH/2+FLOOR_H);
            cCtx.closePath(); cCtx.fill();

            // Floor ledge line
            if (!isTop) {
              cCtx.strokeStyle='rgba(0,0,0,0.22)'; cCtx.lineWidth=1;
              cCtx.beginPath();
              cCtx.moveTo(bx-TW/2,by2-fz+FLOOR_H); cCtx.lineTo(bx,by2-fz+TH/2+FLOOR_H); cCtx.lineTo(bx+TW/2,by2-fz+FLOOR_H);
              cCtx.stroke();
            }

            // ── Windows on this floor ──────────────────────────────────
            if (fl < cell.windows.length) {
              const wRow = cell.windows[fl] || [];
              const wCount = wRow.length;
              for (let wc=0; wc<wCount; wc++) {
                const lit = wRow[wc];
                const wFracX = (wc+1)/(wCount+1);
                // Left face windows
                if (wc < Math.ceil(wCount/2)) {
                  const wfx2 = wFracX * 2;
                  const wx4 = bx - TW/2 + wfx2*TW/2;
                  const wy4 = by2 - fz + wfx2*TH/4 + FLOOR_H*0.2;
                  const ww4=8, wh4=10;
                  cCtx.fillStyle = lit ? pal.winLit : pal.winDark;
                  cCtx.beginPath();
                  cCtx.moveTo(wx4, wy4); cCtx.lineTo(wx4+ww4,wy4-wh4*0.1);
                  cCtx.lineTo(wx4+ww4,wy4+wh4-wh4*0.1); cCtx.lineTo(wx4,wy4+wh4);
                  cCtx.closePath(); cCtx.fill();
                  if (lit) {
                    const wgL = cCtx.createRadialGradient(wx4+ww4/2,wy4+wh4/2,0,wx4+ww4/2,wy4+wh4/2,ww4*1.8);
                    wgL.addColorStop(0,pal.winLit+'aa'); wgL.addColorStop(1,'transparent');
                    cCtx.fillStyle=wgL; cCtx.fillRect(wx4-ww4,wy4-wh4,ww4*3,wh4*3);
                  }
                  // Frame
                  cCtx.strokeStyle='rgba(0,0,0,0.30)'; cCtx.lineWidth=0.5;
                  cCtx.beginPath(); cCtx.moveTo(wx4,wy4); cCtx.lineTo(wx4+ww4,wy4-wh4*0.1); cCtx.lineTo(wx4+ww4,wy4+wh4-wh4*0.1); cCtx.lineTo(wx4,wy4+wh4); cCtx.closePath(); cCtx.stroke();
                }
                // Right face windows
                if (wc >= Math.floor(wCount/2)) {
                  const wfx3 = ((wc-Math.floor(wCount/2))+1) / (Math.ceil(wCount/2)+1);
                  const wx5 = bx + wfx3*TW/2;
                  const wy5 = by2 - fz + TH/2 - wfx3*TH/4 + FLOOR_H*0.2;
                  const ww5=8, wh5=10;
                  cCtx.fillStyle = lit ? pal.winLit : pal.winDark;
                  cCtx.beginPath();
                  cCtx.moveTo(wx5, wy5); cCtx.lineTo(wx5+ww5,wy5+wh5*0.1);
                  cCtx.lineTo(wx5+ww5,wy5+wh5+wh5*0.1); cCtx.lineTo(wx5,wy5+wh5);
                  cCtx.closePath(); cCtx.fill();
                  if (lit) {
                    const wgR = cCtx.createRadialGradient(wx5+ww5/2,wy5+wh5/2,0,wx5+ww5/2,wy5+wh5/2,ww5*1.8);
                    wgR.addColorStop(0,pal.winLit+'aa'); wgR.addColorStop(1,'transparent');
                    cCtx.fillStyle=wgR; cCtx.fillRect(wx5-ww5,wy5-wh5,ww5*3,wh5*3);
                  }
                  cCtx.strokeStyle='rgba(0,0,0,0.30)'; cCtx.lineWidth=0.5;
                  cCtx.beginPath(); cCtx.moveTo(wx5,wy5); cCtx.lineTo(wx5+ww5,wy5+wh5*0.1); cCtx.lineTo(wx5+ww5,wy5+wh5+wh5*0.1); cCtx.lineTo(wx5,wy5+wh5); cCtx.closePath(); cCtx.stroke();
                }
              }
            }
          } // end floors loop

          // Building base shadow at bottom left edge
          cCtx.strokeStyle='rgba(0,0,0,0.35)'; cCtx.lineWidth=2;
          cCtx.beginPath(); cCtx.moveTo(bx-TW/2,by2+fh); cCtx.lineTo(bx,by2+TH/2+fh); cCtx.stroke();
          cCtx.strokeStyle='rgba(0,0,0,0.20)'; cCtx.lineWidth=1.5;
          cCtx.beginPath(); cCtx.moveTo(bx,by2+TH/2+fh); cCtx.lineTo(bx+TW/2,by2+fh); cCtx.stroke();
        }
      }
    }

    // ── Global vignette ──────────────────────────────────────────────────────
    const vigG = cCtx.createRadialGradient(W/2,H*0.45,H*0.2,W/2,H*0.45,H*0.85);
    vigG.addColorStop(0,'transparent'); vigG.addColorStop(1,'rgba(0,0,0,0.65)');
    cCtx.fillStyle=vigG; cCtx.fillRect(0,0,W,H);

    // ── drawGround ─────────────────────────────────────────────────────────
    // Track rooftop light positions for animation
    const roofLights: Array<{x:number;y:number}> = [];
    for (const {gx,gy} of drawOrder) {
      const cell = grid[gy][gx];
      if (cell.type==='building' && !cell.collapsed && cell.height>4) {
        roofLights.push({ x: isoX(gx,gy), y: isoY(gx,gy,cell.height*FLOOR_H+TH/2+8) });
      }
    }

    const drawGround = (ctx: CanvasRenderingContext2D, tick: number) => {
      ctx.drawImage(cityCanvas, 0, 0);

      // Blinking rooftop lights
      for (let ri=0;ri<roofLights.length;ri++) {
        const blink = Math.sin(tick*0.08 + ri*2.3) > 0.6;
        if (!blink) continue;
        const {x:lx, y:ly} = roofLights[ri];
        const lg = ctx.createRadialGradient(lx,ly,0,lx,ly,8);
        lg.addColorStop(0,'rgba(255,60,60,0.9)'); lg.addColorStop(1,'transparent');
        ctx.fillStyle=lg; ctx.beginPath(); ctx.arc(lx,ly,8,0,Math.PI*2); ctx.fill();
      }

      // Smoke plumes from collapsed buildings (animated)
      for (const {gx,gy} of drawOrder) {
        const cell = grid[gy][gx];
        if (cell.type!=='building'||!cell.collapsed) continue;
        const sx3=isoX(gx,gy), sy3=isoY(gx,gy,FLOOR_H);
        for (let si2=0;si2<2;si2++) {
          const phase=(tick*0.012+si2*1.8)%1;
          const smokeY=sy3-phase*55;
          const smokeR=5+phase*18;
          const smokeA=Math.max(0,0.10*(1-phase));
          if(smokeA<0.01) continue;
          const sG=ctx.createRadialGradient(sx3+(si2-0.5)*20,smokeY,0,sx3+(si2-0.5)*20,smokeY,smokeR);
          sG.addColorStop(0,`rgba(${parseInt(pal.rubble.slice(1,3),16)},${parseInt(pal.rubble.slice(3,5),16)},${parseInt(pal.rubble.slice(5,7),16)},${smokeA})`);
          sG.addColorStop(1,'transparent');
          ctx.fillStyle=sG; ctx.beginPath(); ctx.arc(sx3+(si2-0.5)*20,smokeY,smokeR,0,Math.PI*2); ctx.fill();
        }
      }

      // Atmospheric haze glow
      const hazePulse = 0.5+Math.sin(tick*0.008)*0.5;
      const hG=ctx.createRadialGradient(W*0.4,H*0.3,0,W*0.4,H*0.3,W*0.7);
      hG.addColorStop(0,pal.light); hG.addColorStop(1,'transparent');
      ctx.fillStyle=hG; ctx.fillRect(0,0,W,H);
    };

    const drawAtmosphere = (ctx: CanvasRenderingContext2D, tick: number) => {
      ctx.save();
      // Drifting fog wisps between buildings
      const [fr2,fg2,fb2] = pal.fog.match(/\d+/g)!.map(Number);
      for (let fi2=0;fi2<6;fi2++) {
        const dir=(fi2%2===0?1:-1);
        const fx2=((rng(seed+fi2*77)*W + tick*0.25*dir + fi2*400)%(W+500))-250;
        const fy2=H*0.3+rng(seed+fi2*77+1)*H*0.5+Math.sin(tick*0.003+fi2)*30;
        const fr3=120+rng(seed+fi2*77+2)*200;
        const fG=ctx.createRadialGradient(fx2,fy2,0,fx2,fy2,fr3);
        fG.addColorStop(0,`rgba(${fr2},${fg2},${fb2},0.09)`);
        fG.addColorStop(0.5,`rgba(${fr2},${fg2},${fb2},0.04)`);
        fG.addColorStop(1,'transparent');
        ctx.fillStyle=fG;
        ctx.beginPath(); ctx.ellipse(fx2,fy2,fr3*2.5,fr3*0.38,rng(seed+fi2)*Math.PI,0,Math.PI*2); ctx.fill();
      }
      ctx.restore();
    };

    function interpolateColor(c1: string, c2: string, t: number): string {
      t=Math.max(0,Math.min(1,t));
      const p3=(h3:string):[number,number,number]=>[parseInt(h3.slice(1,3),16),parseInt(h3.slice(3,5),16),parseInt(h3.slice(5,7),16)];
      const [r1,g1,b1]=p3(c1),[r2,g2,b2]=p3(c2);
      return `rgb(${Math.round(r1+(r2-r1)*t)},${Math.round(g1+(g2-g1)*t)},${Math.round(b1+(b2-b1)*t)})`;
    }
    const drawDebrisIcon = (ctx: CanvasRenderingContext2D, d: typeof debrisGrid[0], tick: number) => {
      if (d.completed) return;
      ctx.save();
      ctx.translate(d.x, d.y);

      const pulse = 0.95 + Math.sin(tick * 0.05 + d.x) * 0.05;
      const outerR = 26 * pulse;

      // Outer glow ring
      const glowG = ctx.createRadialGradient(0, 0, outerR*0.5, 0, 0, outerR + 8);
      glowG.addColorStop(0, 'rgba(239,68,68,0.15)');
      glowG.addColorStop(1, 'transparent');
      ctx.fillStyle = glowG;
      ctx.beginPath(); ctx.arc(0, 0, outerR + 8, 0, Math.PI*2); ctx.fill();

      // Dashed orbit ring
      ctx.setLineDash([4, 4]);
      ctx.lineDashOffset = -tick * 0.3;
      ctx.strokeStyle = 'rgba(239,68,68,0.5)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(0, 0, outerR, 0, Math.PI*2); ctx.stroke();
      ctx.setLineDash([]);

      // Background circle
      ctx.fillStyle = 'rgba(30,10,10,0.85)';
      ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI*2); ctx.fill();
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI*2); ctx.stroke();

      // Trash can icon (drawn with lines)
      ctx.strokeStyle = '#f87171';
      ctx.fillStyle = '#f87171';
      ctx.lineWidth = 1.8;
      ctx.lineCap = 'round';
      // Can body
      ctx.beginPath();
      ctx.moveTo(-7, -4); ctx.lineTo(-8, 9);
      ctx.lineTo(8, 9); ctx.lineTo(7, -4); ctx.closePath();
      ctx.stroke();
      // Lid
      ctx.beginPath(); ctx.moveTo(-9, -4); ctx.lineTo(9, -4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-3, -4); ctx.lineTo(-3, -8); ctx.lineTo(3, -8); ctx.lineTo(3, -4); ctx.stroke();
      // Lines on can
      ctx.globalAlpha = 0.5;
      ctx.beginPath(); ctx.moveTo(-3, -1); ctx.lineTo(-4, 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -1); ctx.lineTo(0, 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(3, -1); ctx.lineTo(4, 7); ctx.stroke();
      ctx.globalAlpha = 1;

      ctx.restore();
    };

    const drawTreeIcon = (ctx: CanvasRenderingContext2D, t: typeof treeGrid[0], tick: number) => {
      ctx.save();
      ctx.translate(t.x, t.y);

      if (t.completed) {
        const gt = growTimersRef.current[t.id] ?? 1;
        if (gt < 1) growTimersRef.current[t.id] = Math.min(1, gt + 0.025);
        const g = growTimersRef.current[t.id] ?? 1;
        const sway = Math.sin(tick * 0.018 + t.x * 0.01) * 3 * g;
        ctx.rotate((sway * Math.PI) / 180);
        ctx.scale(g, g);

        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.beginPath(); ctx.ellipse(2, 16, 14, 5, 0, 0, Math.PI*2); ctx.fill();

        // Trunk
        const trunkG = ctx.createLinearGradient(-4, 4, 4, 16);
        trunkG.addColorStop(0, '#7c4a1e'); trunkG.addColorStop(1, '#4a2d0e');
        ctx.fillStyle = trunkG;
        ctx.beginPath();
        ctx.moveTo(-4, 16); ctx.lineTo(-3, 4); ctx.lineTo(3, 4); ctx.lineTo(4, 16);
        ctx.closePath(); ctx.fill();

        // Foliage layers (bottom to top)
        const layers = [
          { r: 16, y: 4, c1: '#14532d', c2: '#166534' },
          { r: 13, y: -4, c1: '#15803d', c2: '#16a34a' },
          { r: 10, y: -11, c1: '#16a34a', c2: '#22c55e' },
          { r: 7,  y: -17, c1: '#22c55e', c2: '#4ade80' },
        ];
        for (const l of layers) {
          const fg = ctx.createRadialGradient(-2, l.y - 3, 0, 0, l.y, l.r);
          fg.addColorStop(0, l.c2); fg.addColorStop(1, l.c1);
          ctx.fillStyle = fg;
          ctx.beginPath(); ctx.arc(0, l.y, l.r, 0, Math.PI*2); ctx.fill();
        }

        // Highlight
        ctx.fillStyle = 'rgba(134,239,172,0.2)';
        ctx.beginPath(); ctx.ellipse(-4, -16, 4, 6, -0.5, 0, Math.PI*2); ctx.fill();

        // Canopy glow
        const cg = ctx.createRadialGradient(0, -8, 0, 0, -8, 22);
        cg.addColorStop(0, 'rgba(74,222,128,0.15)');
        cg.addColorStop(1, 'transparent');
        ctx.fillStyle = cg;
        ctx.beginPath(); ctx.arc(0, -8, 22, 0, Math.PI*2); ctx.fill();

      } else {
        const pulse = 0.95 + Math.sin(tick * 0.05 + t.x) * 0.05;
        const outerR = 26 * pulse;

        const glowG = ctx.createRadialGradient(0, 0, outerR*0.5, 0, 0, outerR+8);
        glowG.addColorStop(0, 'rgba(19,236,19,0.12)');
        glowG.addColorStop(1, 'transparent');
        ctx.fillStyle = glowG;
        ctx.beginPath(); ctx.arc(0, 0, outerR+8, 0, Math.PI*2); ctx.fill();

        ctx.setLineDash([4, 4]);
        ctx.lineDashOffset = tick * 0.3;
        ctx.strokeStyle = 'rgba(19,236,19,0.4)';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(0, 0, outerR, 0, Math.PI*2); ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = 'rgba(5,20,5,0.85)';
        ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI*2); ctx.fill();
        ctx.strokeStyle = '#13ec13';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI*2); ctx.stroke();

        // Seedling icon
        ctx.strokeStyle = '#4ade80';
        ctx.fillStyle = '#4ade80';
        ctx.lineWidth = 1.8;
        ctx.lineCap = 'round';
        // Stem
        ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(0, -2); ctx.stroke();
        // Left leaf
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-2, -5, -10, -5, -9, -10);
        ctx.bezierCurveTo(-8, -5, -2, -3, 0, 0);
        ctx.fill();
        // Right leaf
        ctx.beginPath();
        ctx.moveTo(0, -2);
        ctx.bezierCurveTo(2, -7, 10, -7, 9, -12);
        ctx.bezierCurveTo(8, -7, 2, -5, 0, -2);
        ctx.fill();
        // Soil dots
        ctx.globalAlpha = 0.4;
        for (let i = -2; i <= 2; i++) {
          ctx.beginPath(); ctx.arc(i*3, 10, 1.5, 0, Math.PI*2); ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      ctx.restore();
    };

    const drawPlayer = (ctx: CanvasRenderingContext2D, tick: number) => {
      const p = playerRef.current;
      const moving = p.moving;

      // ── Animation parameters ───────────────────────────────────────────────
      const walkCycle = moving ? tick * 0.20 : 0;
      const bob       = moving ? Math.sin(walkCycle) * 3 : 0;
      const breathe   = Math.sin(tick * 0.04) * 1;

      // Leg swing angles (opposite legs)
      const legL = moving ? Math.sin(walkCycle) * 28 : 0;        // degrees
      const legR = moving ? Math.sin(walkCycle + Math.PI) * 28 : 0;
      const shinL = moving ? Math.max(0, Math.sin(walkCycle + 0.4)) * 22 : 0;
      const shinR = moving ? Math.max(0, Math.sin(walkCycle + Math.PI + 0.4)) * 22 : 0;
      // Arm swing (opposite to legs)
      const armL = moving ? Math.sin(walkCycle + Math.PI) * 22 : 0;
      const armR = moving ? Math.sin(walkCycle) * 22 : 0;

      ctx.save();
      ctx.translate(p.x, p.y + bob);

      // ── Scale: Na'vi is tall and slender ──────────────────────────────────
      const S = 2.6; // overall scale — much larger than old character
      ctx.scale(S, S);

      // ── Ground shadow ────────────────────────────────────────────────────
      ctx.save();
      ctx.scale(1, 0.28);
      const shG = ctx.createRadialGradient(0, 0, 2, 0, 0, 20);
      shG.addColorStop(0, 'rgba(0,0,0,0.45)');
      shG.addColorStop(1, 'transparent');
      ctx.fillStyle = shG;
      ctx.beginPath(); ctx.arc(2, 52/0.28, 20, 0, Math.PI*2); ctx.fill();
      ctx.restore();

      // ─── HELPER: draw Na'vi stripe pattern on a filled region ──────────
      // (called after filling, reuses same path as clip)
      const naviStripes = (cx: number, cy: number, w: number, h: number, alpha = 0.13) => {
        ctx.save();
        ctx.beginPath();
        ctx.rect(cx - w/2 - 2, cy - h/2 - 2, w + 4, h + 4);
        ctx.clip();
        ctx.strokeStyle = `rgba(0,180,200,${alpha})`;
        ctx.lineWidth = 0.8;
        for (let si = -h; si < h + w; si += 3.5) {
          ctx.beginPath();
          ctx.moveTo(cx - w/2, cy - h/2 + si);
          ctx.lineTo(cx - w/2 + w * 0.6, cy - h/2 + si - w * 0.3);
          ctx.stroke();
        }
        ctx.restore();
      };

      // ─── BACK BRAID ──────────────────────────────────────────────────────
      // Long dark braid hanging behind the body
      ctx.save();
      ctx.translate(0, 0);
      const braidSwing = moving ? Math.sin(walkCycle * 0.7) * 5 : 0;
      ctx.rotate(braidSwing * Math.PI / 180);
      // Braid rope segments
      for (let bi = 0; bi < 18; bi++) {
        const by3 = -18 + bi * 3.8;
        const bw2 = 3.5 - bi * 0.12;
        const offset = Math.sin(bi * 0.9) * 1.2;
        // Alternating braid texture
        ctx.fillStyle = bi % 2 === 0 ? '#3d1c08' : '#5c2a0a';
        ctx.beginPath();
        ctx.ellipse(2 + offset, by3, bw2, 2.2, 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
      // Braid beads
      for (let bb = 0; bb < 3; bb++) {
        const bby = -10 + bb * 15;
        ctx.fillStyle = bb % 2 === 0 ? '#8B6914' : '#4a3a10';
        ctx.beginPath(); ctx.ellipse(2, bby, 2.5, 1.8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#c8a030';
        ctx.lineWidth = 0.4;
        ctx.stroke();
      }
      // Tail tip of braid
      ctx.fillStyle = '#3d1c08';
      ctx.beginPath();
      ctx.moveTo(-1, 50); ctx.lineTo(4, 50); ctx.lineTo(2.5, 58); ctx.closePath(); ctx.fill();
      ctx.restore();

      // ─── LEFT LEG (back) ────────────────────────────────────────────────
      ctx.save();
      ctx.translate(-5, 18);
      ctx.rotate(legL * Math.PI / 180);
      // Thigh
      const lgL = ctx.createLinearGradient(-4, 0, 4, 18);
      lgL.addColorStop(0, '#0a7ea4'); lgL.addColorStop(1, '#065f80');
      ctx.fillStyle = lgL;
      ctx.beginPath();
      ctx.moveTo(-4, 0); ctx.quadraticCurveTo(-5, 9, -4, 18);
      ctx.lineTo(4, 18); ctx.quadraticCurveTo(5, 9, 4, 0);
      ctx.closePath(); ctx.fill();
      naviStripes(-0.5, 9, 8, 18);
      // Rope binding at knee
      ctx.strokeStyle = '#8B6914'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(0, 16, 4, 1.2, 0, 0, Math.PI * 2); ctx.stroke();
      // Shin
      ctx.save();
      ctx.translate(0, 18);
      ctx.rotate(-shinL * Math.PI / 180);
      const shinLG = ctx.createLinearGradient(-3, 0, 3, 17);
      shinLG.addColorStop(0, '#0a8ab5'); shinLG.addColorStop(1, '#055570');
      ctx.fillStyle = shinLG;
      ctx.beginPath();
      ctx.moveTo(-3, 0); ctx.quadraticCurveTo(-3.5, 8, -2, 17);
      ctx.lineTo(3, 17); ctx.quadraticCurveTo(3.5, 8, 3, 0);
      ctx.closePath(); ctx.fill();
      naviStripes(0, 8.5, 6, 17);
      // Rope ankle bindings
      ctx.strokeStyle = '#8B6914'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(0, 14, 3, 1.1, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, 16, 3, 1.1, 0, 0, Math.PI * 2); ctx.stroke();
      // Bare foot — Na'vi 4-toed
      ctx.fillStyle = '#0d8db8';
      ctx.beginPath();
      ctx.moveTo(-3, 17); ctx.bezierCurveTo(-4, 19, -6, 20, -5, 21);
      ctx.bezierCurveTo(-2, 22, 4, 22, 5, 21);
      ctx.bezierCurveTo(6, 20, 4, 19, 3, 17);
      ctx.closePath(); ctx.fill();
      // Toes
      for (let toe = 0; toe < 4; toe++) {
        ctx.fillStyle = '#0a7a9e';
        ctx.beginPath(); ctx.ellipse(-3.5 + toe * 2.2, 21.5, 1.1, 0.7, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      ctx.restore();

      // ─── RIGHT LEG (front) ──────────────────────────────────────────────
      ctx.save();
      ctx.translate(5, 18);
      ctx.rotate(legR * Math.PI / 180);
      // Thigh
      const lgR2 = ctx.createLinearGradient(-4, 0, 4, 18);
      lgR2.addColorStop(0, '#0e96c8'); lgR2.addColorStop(1, '#0a6e90');
      ctx.fillStyle = lgR2;
      ctx.beginPath();
      ctx.moveTo(-4, 0); ctx.quadraticCurveTo(-5, 9, -4, 18);
      ctx.lineTo(4, 18); ctx.quadraticCurveTo(5, 9, 4, 0);
      ctx.closePath(); ctx.fill();
      naviStripes(0, 9, 8, 18);
      ctx.strokeStyle = '#8B6914'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(0, 16, 4, 1.2, 0, 0, Math.PI * 2); ctx.stroke();
      // Shin
      ctx.save();
      ctx.translate(0, 18);
      ctx.rotate(-shinR * Math.PI / 180);
      const shinRG = ctx.createLinearGradient(-3, 0, 3, 17);
      shinRG.addColorStop(0, '#0ea8d8'); shinRG.addColorStop(1, '#0a7098');
      ctx.fillStyle = shinRG;
      ctx.beginPath();
      ctx.moveTo(-3, 0); ctx.quadraticCurveTo(-3.5, 8, -2, 17);
      ctx.lineTo(3, 17); ctx.quadraticCurveTo(3.5, 8, 3, 0);
      ctx.closePath(); ctx.fill();
      naviStripes(0, 8.5, 6, 17);
      ctx.strokeStyle = '#8B6914'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(0, 14, 3, 1.1, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, 16, 3, 1.1, 0, 0, Math.PI * 2); ctx.stroke();
      // Foot
      ctx.fillStyle = '#0ea8d8';
      ctx.beginPath();
      ctx.moveTo(-3, 17); ctx.bezierCurveTo(-4, 19, -6, 20, -5, 21);
      ctx.bezierCurveTo(-2, 22, 4, 22, 5, 21);
      ctx.bezierCurveTo(6, 20, 4, 19, 3, 17);
      ctx.closePath(); ctx.fill();
      for (let toe = 0; toe < 4; toe++) {
        ctx.fillStyle = '#0a90c0';
        ctx.beginPath(); ctx.ellipse(-3.5 + toe * 2.2, 21.5, 1.1, 0.7, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      ctx.restore();

      // ─── TAIL ────────────────────────────────────────────────────────────
      ctx.save();
      const tailWag = moving ? Math.sin(walkCycle * 1.3) * 18 : Math.sin(tick * 0.05) * 8;
      ctx.translate(3, 20);
      ctx.rotate(tailWag * Math.PI / 180);
      // Tail curves down and back
      ctx.strokeStyle = '#0a6e90'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(8, 10, 12, 22, 6, 30);
      ctx.stroke();
      // Tail tip tuft
      ctx.fillStyle = '#0a5570';
      ctx.beginPath(); ctx.ellipse(6, 31, 3, 2, 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // ─── TORSO ────────────────────────────────────────────────────────────
      const torsoY = -4 + breathe * 0.3;
      // Body — slender Na'vi build
      const torsoG = ctx.createLinearGradient(-8, torsoY, 8, torsoY + 22);
      torsoG.addColorStop(0, '#0e96c8');
      torsoG.addColorStop(0.5, '#0a7ea4');
      torsoG.addColorStop(1, '#086b8c');
      ctx.fillStyle = torsoG;
      ctx.beginPath();
      ctx.moveTo(-7, torsoY + 2);
      ctx.bezierCurveTo(-8, torsoY + 8, -7, torsoY + 16, -6, torsoY + 22);
      ctx.lineTo(6, torsoY + 22);
      ctx.bezierCurveTo(7, torsoY + 16, 8, torsoY + 8, 7, torsoY + 2);
      ctx.bezierCurveTo(5, torsoY, -5, torsoY, -7, torsoY + 2);
      ctx.closePath(); ctx.fill();
      naviStripes(0, torsoY + 11, 14, 22, 0.15);
      // Chest muscle definition lines
      ctx.strokeStyle = 'rgba(0,160,200,0.3)'; ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.moveTo(-5, torsoY + 6); ctx.bezierCurveTo(-2, torsoY + 9, 2, torsoY + 9, 5, torsoY + 6);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-1, torsoY + 6); ctx.lineTo(-1, torsoY + 14);
      ctx.stroke();

      // ─── LOINCLOTH / SKIRT ───────────────────────────────────────────────
      const loinY = torsoY + 16;
      const loinSwing = moving ? Math.sin(walkCycle) * 4 : 0;
      // Back flap
      ctx.save();
      ctx.translate(0, loinY);
      ctx.rotate(loinSwing * 0.015);
      ctx.fillStyle = '#6B4A1E';
      ctx.beginPath();
      ctx.moveTo(-8, 0); ctx.lineTo(8, 0);
      ctx.lineTo(6, 10); ctx.bezierCurveTo(3, 14, -3, 14, -6, 10);
      ctx.closePath(); ctx.fill();
      // Fabric texture lines
      ctx.strokeStyle = 'rgba(100,70,20,0.4)'; ctx.lineWidth = 0.5;
      for (let li = 1; li < 4; li++) {
        ctx.beginPath();
        ctx.moveTo(-8 + li * 2.5, 0); ctx.lineTo(-5 + li * 2, 10);
        ctx.stroke();
      }
      // Leather waist strap
      ctx.fillStyle = '#8B6914';
      ctx.beginPath(); ctx.rect(-8, -2, 16, 3); ctx.fill();
      ctx.strokeStyle = '#c8a030'; ctx.lineWidth = 0.5;
      ctx.stroke();
      // Belt buckle / decoration
      ctx.fillStyle = '#c8a030';
      ctx.beginPath(); ctx.rect(-2, -2, 4, 3); ctx.fill();
      ctx.restore();

      // ─── LEFT ARM (back) ─────────────────────────────────────────────────
      ctx.save();
      ctx.translate(-8, torsoY + 4);
      ctx.rotate((armL - 5) * Math.PI / 180);
      const armLG = ctx.createLinearGradient(-3, 0, 3, 16);
      armLG.addColorStop(0, '#0e96c8'); armLG.addColorStop(1, '#0a7090');
      ctx.fillStyle = armLG;
      ctx.beginPath();
      ctx.moveTo(-3, 0); ctx.bezierCurveTo(-4, 8, -3, 14, -2, 16);
      ctx.lineTo(3, 16); ctx.bezierCurveTo(4, 14, 4, 8, 3, 0);
      ctx.closePath(); ctx.fill();
      naviStripes(0, 8, 6, 16);
      // Wrist band
      ctx.strokeStyle = '#8B6914'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(0, 14, 3, 1, 0, 0, Math.PI * 2); ctx.stroke();
      // Hand
      ctx.fillStyle = '#0d8db8';
      ctx.beginPath(); ctx.ellipse(0, 17, 2.5, 3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // ─── SPEAR (right side, held in right hand) ──────────────────────────
      const spearTilt = moving ? armR * 0.3 : Math.sin(tick * 0.04) * 1.5;
      ctx.save();
      ctx.translate(10, torsoY - 18);
      ctx.rotate((spearTilt + 4) * Math.PI / 180);
      // Shaft
      const shaftG = ctx.createLinearGradient(-1, 0, 1, 55);
      shaftG.addColorStop(0, '#3d6040'); shaftG.addColorStop(0.5, '#2d4830'); shaftG.addColorStop(1, '#4a7050');
      ctx.fillStyle = shaftG;
      ctx.fillRect(-1, 0, 2, 58);
      // Shaft wraps (rope bindings)
      ctx.strokeStyle = '#8B6914'; ctx.lineWidth = 1;
      for (let wi = 0; wi < 5; wi++) {
        ctx.beginPath(); ctx.moveTo(-1.5, 10 + wi * 10); ctx.lineTo(1.5, 10 + wi * 10); ctx.stroke();
      }
      // Spearhead — angular stone/obsidian tip
      ctx.fillStyle = '#3a5040';
      ctx.beginPath();
      ctx.moveTo(0, -14); ctx.lineTo(-3.5, 0); ctx.lineTo(0, -2); ctx.lineTo(3.5, 0);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#5a7860';
      ctx.beginPath();
      ctx.moveTo(0, -14); ctx.lineTo(0, -2); ctx.lineTo(-3.5, 0);
      ctx.closePath(); ctx.fill();
      // Spear base decoration
      ctx.fillStyle = '#2a3828';
      ctx.beginPath(); ctx.ellipse(0, 56, 2, 3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // ─── RIGHT ARM (front, holding spear) ────────────────────────────────
      ctx.save();
      ctx.translate(8, torsoY + 4);
      ctx.rotate((armR + 5) * Math.PI / 180);
      const armRG = ctx.createLinearGradient(-3, 0, 3, 16);
      armRG.addColorStop(0, '#12a8de'); armRG.addColorStop(1, '#0a80a8');
      ctx.fillStyle = armRG;
      ctx.beginPath();
      ctx.moveTo(-3, 0); ctx.bezierCurveTo(-4, 8, -3, 14, -2, 16);
      ctx.lineTo(3, 16); ctx.bezierCurveTo(4, 14, 4, 8, 3, 0);
      ctx.closePath(); ctx.fill();
      naviStripes(0, 8, 6, 16);
      ctx.strokeStyle = '#8B6914'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(0, 14, 3, 1, 0, 0, Math.PI * 2); ctx.stroke();
      // Hand gripping spear
      ctx.fillStyle = '#0ea8d8';
      ctx.beginPath(); ctx.ellipse(1, 17, 2.5, 3, 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // ─── NECK ────────────────────────────────────────────────────────────
      ctx.fillStyle = '#0e96c8';
      ctx.beginPath();
      ctx.moveTo(-3, torsoY); ctx.lineTo(-2, torsoY - 5);
      ctx.lineTo(3, torsoY - 5); ctx.lineTo(3, torsoY);
      ctx.closePath(); ctx.fill();

      // ─── HEAD ────────────────────────────────────────────────────────────
      const headY = torsoY - 18 + breathe * 0.2;
      // Skull — slightly elongated Na'vi shape
      const headG2 = ctx.createRadialGradient(-3, headY - 2, 1, 0, headY, 11);
      headG2.addColorStop(0, '#14b0e8');
      headG2.addColorStop(0.6, '#0e96c8');
      headG2.addColorStop(1, '#0a7090');
      ctx.fillStyle = headG2;
      ctx.beginPath();
      // Elongated head shape
      ctx.moveTo(0, headY - 11);
      ctx.bezierCurveTo(8, headY - 11, 11, headY - 4, 10, headY + 4);
      ctx.bezierCurveTo(9, headY + 10, 5, headY + 12, 0, headY + 12);
      ctx.bezierCurveTo(-5, headY + 12, -9, headY + 10, -10, headY + 4);
      ctx.bezierCurveTo(-11, headY - 4, -8, headY - 11, 0, headY - 11);
      ctx.closePath(); ctx.fill();
      naviStripes(0, headY, 20, 23, 0.10);
      // Jaw / chin structure
      ctx.fillStyle = 'rgba(0,120,170,0.3)';
      ctx.beginPath();
      ctx.ellipse(0, headY + 8, 6, 3, 0, 0, Math.PI * 2);
      ctx.fill();

      // ─── EARS (Na'vi pointed) ─────────────────────────────────────────────
      for (const side of [-1, 1]) {
        ctx.fillStyle = '#0e96c8';
        ctx.beginPath();
        ctx.moveTo(side * 10, headY - 2);
        ctx.lineTo(side * 15, headY - 10);
        ctx.lineTo(side * 10, headY + 4);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#0a7090';
        ctx.beginPath();
        ctx.moveTo(side * 10, headY - 1);
        ctx.lineTo(side * 13, headY - 7);
        ctx.lineTo(side * 10, headY + 3);
        ctx.closePath(); ctx.fill();
      }

      // ─── EYES (Na'vi large luminous) ─────────────────────────────────────
      const blinkCycle = Math.floor(tick / 120) % 5 === 0 ? Math.sin((tick % 12) * Math.PI / 12) : 0;
      const eyeScaleY = 1 - blinkCycle * 0.9;
      // Eye whites / base
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(side * 4.5, headY + 1);
        ctx.scale(1, eyeScaleY);
        // Outer glow
        const eyeGlow = ctx.createRadialGradient(0, 0, 0, 0, 0, 4.5);
        eyeGlow.addColorStop(0, 'rgba(100,230,180,0.4)');
        eyeGlow.addColorStop(1, 'transparent');
        ctx.fillStyle = eyeGlow;
        ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, Math.PI * 2); ctx.fill();
        // Iris — large, luminous golden-green
        ctx.fillStyle = '#88d4a0';
        ctx.beginPath(); ctx.ellipse(0, 0, 3.5, 3.8, 0, 0, Math.PI * 2); ctx.fill();
        // Pupil
        ctx.fillStyle = '#0a1a10';
        ctx.beginPath(); ctx.ellipse(0.3, 0.3, 1.8, 2.0, 0, 0, Math.PI * 2); ctx.fill();
        // Specular
        ctx.fillStyle = 'rgba(255,255,255,0.80)';
        ctx.beginPath(); ctx.arc(-1.0, -1.2, 0.9, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.40)';
        ctx.beginPath(); ctx.arc(1.2, 0.8, 0.4, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // ─── NOSE ────────────────────────────────────────────────────────────
      ctx.fillStyle = 'rgba(0,100,140,0.6)';
      ctx.beginPath();
      ctx.moveTo(-1.5, headY + 6); ctx.lineTo(-2.5, headY + 9);
      ctx.lineTo(2.5, headY + 9); ctx.lineTo(1.5, headY + 6);
      ctx.closePath(); ctx.fill();
      // Nostrils
      ctx.fillStyle = 'rgba(0,80,110,0.8)';
      ctx.beginPath(); ctx.ellipse(-2, headY + 9, 1, 0.7, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(2, headY + 9, 1, 0.7, 0.3, 0, Math.PI * 2); ctx.fill();

      // ─── LIPS / MOUTH ─────────────────────────────────────────────────────
      ctx.strokeStyle = 'rgba(0,130,170,0.7)'; ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(-3, headY + 11);
      ctx.bezierCurveTo(-1.5, headY + 12.5, 1.5, headY + 12.5, 3, headY + 11);
      ctx.stroke();

      // ─── BROW RIDGES (Na'vi feature) ─────────────────────────────────────
      ctx.strokeStyle = 'rgba(0,140,190,0.5)'; ctx.lineWidth = 1.0;
      ctx.beginPath(); ctx.moveTo(-7, headY - 2); ctx.bezierCurveTo(-5, headY - 5, -2, headY - 5, 0, headY - 3); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(7, headY - 2); ctx.bezierCurveTo(5, headY - 5, 2, headY - 5, 0, headY - 3); ctx.stroke();

      // ─── NECK BEAD NECKLACE ───────────────────────────────────────────────
      ctx.strokeStyle = '#8B6914'; ctx.lineWidth = 0.6;
      ctx.beginPath(); ctx.arc(0, torsoY - 3, 6, -0.8, Math.PI + 0.8); ctx.stroke();
      for (let nb = -3; nb <= 3; nb++) {
        ctx.fillStyle = nb % 2 === 0 ? '#c8a030' : '#8B6914';
        ctx.beginPath(); ctx.arc(nb * 1.8, torsoY - 3 + Math.abs(nb) * 0.3, 0.8, 0, Math.PI * 2); ctx.fill();
      }

      // ─── AURA / ENERGY glow when moving ──────────────────────────────────
      if (moving) {
        const auraG = ctx.createRadialGradient(0, 0, 8, 0, 0, 36);
        auraG.addColorStop(0, 'rgba(0,180,230,0.08)');
        auraG.addColorStop(0.5,'rgba(0,200,180,0.05)');
        auraG.addColorStop(1, 'transparent');
        ctx.fillStyle = auraG;
        ctx.beginPath(); ctx.arc(0, 5, 36, 0, Math.PI * 2); ctx.fill();
        // Footstep glow
        const footGlow = ctx.createRadialGradient(0, 52, 0, 0, 52, 16);
        footGlow.addColorStop(0, 'rgba(0,180,230,0.18)');
        footGlow.addColorStop(1, 'transparent');
        ctx.fillStyle = footGlow;
        ctx.beginPath(); ctx.arc(0, 52, 16, 0, Math.PI * 2); ctx.fill();
      }

      ctx.restore();
    };

    const drawParticles = (ctx: CanvasRenderingContext2D) => {
      particlesRef.current = particlesRef.current.filter(p => p.life > 0);
      for (const p of particlesRef.current) {
        p.x += p.vx; p.y += p.vy;
        p.vy += 0.1; p.life -= 0.025;
        const a = p.life;
        ctx.globalAlpha = a;
        if (p.type === 'smoke' || p.type === 'glow') {
          p.size *= 1.02; p.vy *= 0.96;
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
          g.addColorStop(0, p.color); g.addColorStop(1, 'transparent');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI*2); ctx.fill();
        } else if (p.type === 'leaf') {
          ctx.save(); ctx.translate(p.x, p.y);
          ctx.rotate(p.vx * 0.5 + tickRef.current * 0.05);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size*0.4, 0, 0, Math.PI*2);
          ctx.fill(); ctx.restore();
        } else {
          p.size *= 0.97;
          ctx.fillStyle = p.color;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI*2); ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    };

    const drawFloaters = (ctx: CanvasRenderingContext2D) => {
      floatersRef.current = floatersRef.current.filter(f => f.life > 0);
      for (const f of floatersRef.current) {
        f.y += f.vy; f.life -= 0.016;
        ctx.save();
        ctx.globalAlpha = Math.min(1, f.life * 3);
        ctx.font = `bold ${f.size}px 'Inter', sans-serif`;
        ctx.textAlign = 'center';
        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        ctx.fillText(f.text, f.x + 1, f.y + 1);
        ctx.fillStyle = f.color;
        ctx.fillText(f.text, f.x, f.y);
        ctx.restore();
      }
    };

    const drawCursor = (ctx: CanvasRenderingContext2D, tick: number) => {
      const tool = selectedToolRef.current;
      const items = tool === 'DEBRIS'
        ? debrisRef.current.filter(d => !d.completed)
        : treeRef.current.filter(t => !t.completed);
      const cam = cameraRef.current;
      // Pulse closest unvisited item
      if (items.length > 0) {
        const p = playerRef.current;
        const closest = items.reduce((a, b) =>
          Math.hypot(a.x-p.x, a.y-p.y) < Math.hypot(b.x-p.x, b.y-p.y) ? a : b
        );
        const pulse = Math.sin(tick * 0.06) * 0.5 + 0.5;
        ctx.save();
        ctx.translate(closest.x - cam.x, closest.y - cam.y);
        ctx.strokeStyle = tool === 'DEBRIS'
          ? `rgba(239,68,68,${0.3 + pulse * 0.4})`
          : `rgba(19,236,19,${0.3 + pulse * 0.4})`;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, 36 + pulse * 6, 0, Math.PI*2); ctx.stroke();
        ctx.restore();
      }
    };

    // ─── MAIN LOOP ────────────────────────────────────────────────────
    const loop = () => {
      tickRef.current++;
      const tick = tickRef.current;
      const p = playerRef.current;
      const cam = cameraRef.current;

      // Player movement
      const dx = p.tx - p.x, dy = p.ty - p.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 1.5) {
        const speed = 3.5 + dist * 0.08;
        p.x += (dx/dist) * Math.min(speed, dist);
        p.y += (dy/dist) * Math.min(speed, dist);
        p.moving = true; p.dir = Math.atan2(dy, dx);
      } else { p.x = p.tx; p.y = p.ty; p.moving = false; }

      // Camera lerp (follow player with margins)
      const vw = canvas.width, vh = canvas.height;
      cam.tx = Math.max(0, Math.min(W - vw, p.x - vw/2));
      cam.ty = Math.max(0, Math.min(H - vh, p.y - vh/2));
      cam.x += (cam.tx - cam.x) * 0.07;
      cam.y += (cam.ty - cam.y) * 0.07;

      // Clear
      ctx.fillStyle = theme.road;
      ctx.fillRect(0, 0, W, H);

      ctx.save();
      ctx.translate(-cam.x, -cam.y);

      drawGround(ctx, tick);
      drawAtmosphere(ctx, tick);

      // Draw debris spots (z-sort by y)
      const allSpots = [
        ...debrisRef.current.map(d => ({ type: 'debris' as const, data: d })),
        ...treeRef.current.map(t => ({ type: 'tree' as const, data: t })),
      ].sort((a, b) => a.data.y - b.data.y);

      for (const s of allSpots) {
        if (s.type === 'debris') drawDebrisIcon(ctx, s.data as typeof debrisGrid[0], tick);
        else drawTreeIcon(ctx, s.data as typeof treeGrid[0], tick);
      }

      drawPlayer(ctx, tick);
      drawParticles(ctx);
      drawFloaters(ctx);

      ctx.restore();

      // Draw cursor hint (screen space)
      drawCursor(ctx, tick);

      animFrameRef.current = requestAnimationFrame(loop);
    };

    animFrameRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [map, theme, seed]);

  const debrisDone = mission.objectives.debris.current;
  const treesDone = mission.objectives.trees.current;
  const debrisLeft = mission.debrisSpots.filter(s => !s.completed).length;
  const treesLeft = mission.treeSpots.filter(s => !s.completed).length;
  const pollutionNow = Math.round(Math.max(4, mission.pollutionLevel - (debrisDone / mission.objectives.debris.total) * mission.pollutionLevel * 0.75));

  return (
    <div className="flex flex-col md:flex-row h-full overflow-hidden bg-[#0a0a0a]">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-72 bg-gradient-to-b from-[#0e1a0e] to-[#0a0a0a] border-r border-[#1a2e1a] flex-col p-5 gap-4 z-20 shrink-0 shadow-2xl">
        <div className="border-b border-[#1a2e1a] pb-4">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="text-primary text-xs font-black uppercase tracking-widest">Missão Ativa</span>
          </div>
          <h1 className="text-sm font-black text-white leading-tight">{mission.name}</h1>
          <p className="text-[#4a6a4a] text-xs mt-1 leading-relaxed line-clamp-2">{mission.description}</p>
        </div>

        <div className="flex gap-2">
          <button onClick={() => setSelectedTool('DEBRIS')}
            className={`flex-1 py-3 px-2 rounded-xl flex flex-col items-center gap-2 border transition-all duration-200 ${
              selectedTool === 'DEBRIS'
                ? 'bg-red-950/60 border-red-600/80 shadow-lg shadow-red-900/30'
                : 'bg-[#111] border-[#222] hover:border-red-800/60 hover:bg-red-950/20'}`}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={selectedTool === 'DEBRIS' ? '#f87171' : '#666'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/>
            </svg>
            <span className={`text-xs font-bold ${selectedTool === 'DEBRIS' ? 'text-red-400' : 'text-[#555]'}`}>Limpar</span>
          </button>
          <button onClick={() => setSelectedTool('TREE')}
            className={`flex-1 py-3 px-2 rounded-xl flex flex-col items-center gap-2 border transition-all duration-200 ${
              selectedTool === 'TREE'
                ? 'bg-green-950/60 border-green-600/80 shadow-lg shadow-green-900/30'
                : 'bg-[#111] border-[#222] hover:border-green-800/60 hover:bg-green-950/20'}`}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={selectedTool === 'TREE' ? '#4ade80' : '#666'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22V12"/><path d="M5 12H2a10 10 0 0 0 20 0h-3"/><path d="M12 12 9 9"/><path d="M12 12l3-3"/><path d="M12 7V2"/>
            </svg>
            <span className={`text-xs font-bold ${selectedTool === 'TREE' ? 'text-green-400' : 'text-[#555]'}`}>Plantar</span>
          </button>
        </div>

        <div className="space-y-3">
          <div className="bg-[#110a0a] rounded-xl p-3.5 border border-[#2a1010]">
            <div className="flex justify-between items-center mb-2">
              <div className="flex items-center gap-1.5">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#f87171" strokeWidth="2.5"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M9 6V4h6v2"/></svg>
                <span className="text-xs font-bold text-red-400 uppercase tracking-wider">Destroços</span>
              </div>
              <span className="text-xs font-black text-white font-mono">{debrisDone}/{mission.objectives.debris.total}</span>
            </div>
            <div className="w-full bg-[#1a0808] h-1.5 rounded-full overflow-hidden">
              <div className="h-full rounded-full transition-all duration-700 ease-out"
                style={{ width: `${(debrisDone/mission.objectives.debris.total)*100}%`, background: 'linear-gradient(to right, #7f1d1d, #ef4444)' }} />
            </div>
            <p className="text-[#4a3030] text-xs mt-1.5">{debrisLeft} restantes no cenário</p>
          </div>

          <div className="bg-[#0a110a] rounded-xl p-3.5 border border-[#102010]">
            <div className="flex justify-between items-center mb-2">
              <div className="flex items-center gap-1.5">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#4ade80" strokeWidth="2.5"><path d="M12 22V12"/><path d="M5 12H2a10 10 0 0 0 20 0h-3"/><path d="M12 7V2"/></svg>
                <span className="text-xs font-bold text-green-400 uppercase tracking-wider">Árvores</span>
              </div>
              <span className="text-xs font-black text-white font-mono">{treesDone}/{mission.objectives.trees.total}</span>
            </div>
            <div className="w-full bg-[#081408] h-1.5 rounded-full overflow-hidden">
              <div className="h-full rounded-full transition-all duration-700 ease-out"
                style={{ width: `${(treesDone/mission.objectives.trees.total)*100}%`, background: 'linear-gradient(to right, #14532d, #22c55e)' }} />
            </div>
            <p className="text-[#304a30] text-xs mt-1.5">{treesLeft} locais disponíveis</p>
          </div>
        </div>

        <div className="bg-[#110808] rounded-xl p-3.5 border border-[#2a1010]">
          <div className="flex justify-between items-center mb-1.5">
            <span className="text-xs font-bold text-[#888] uppercase tracking-wider">Poluição</span>
            <span className="text-xs font-black" style={{ color: pollutionNow > 60 ? '#ef4444' : pollutionNow > 30 ? '#f97316' : '#22c55e' }}>{pollutionNow}%</span>
          </div>
          <div className="w-full bg-[#1a0808] h-2 rounded-full overflow-hidden">
            <div className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${pollutionNow}%`,
                background: pollutionNow > 60 ? 'linear-gradient(to right,#7f1d1d,#dc2626)' : pollutionNow > 30 ? 'linear-gradient(to right,#7c2d12,#f97316)' : 'linear-gradient(to right,#14532d,#22c55e)'
              }} />
          </div>
        </div>

        <div className="mt-auto bg-[#0a0f0a] rounded-xl p-3 border border-[#1a2a1a]">
          <p className="text-[#3a5a3a] text-xs leading-relaxed">
            <span className="text-primary font-bold">Dica: </span>
            {selectedTool === 'DEBRIS'
              ? 'Clique nos ícones de lixeira para remover destroços do cenário.'
              : 'Clique nos locais marcados para plantar árvores e restaurar a vegetação.'}
          </p>
        </div>
      </aside>

      <main className="flex-1 relative overflow-hidden flex flex-col min-h-0">
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          onClick={handleCanvasClick}
          onTouchEnd={handleCanvasTouch}
          className="w-full cursor-crosshair touch-none"
          style={{ imageRendering: 'auto', background: theme.sky1, flex: 1, minHeight: 0, display: 'block' }}
        />

        <AnimatePresence>
          {feedback && (
            <motion.div
              key={feedback.text + actionCount}
              initial={{ opacity: 0, y: 24, scale: 0.85 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -16, scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 400, damping: 28 }}
              className={`absolute top-5 left-1/2 -translate-x-1/2 flex items-center gap-2 px-5 py-2.5 rounded-full font-black text-sm shadow-2xl border z-50 ${
                feedback.type === 'debris'
                  ? 'bg-red-950/90 border-red-600/60 text-red-300 shadow-red-900/40'
                  : 'bg-green-950/90 border-green-600/60 text-green-300 shadow-green-900/40'}`}
            >
              {feedback.type === 'debris'
                ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M9 6V4h6v2"/></svg>
                : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 22V12"/><path d="M5 12H2a10 10 0 0 0 20 0h-3"/><path d="M12 7V2"/></svg>}
              {feedback.text}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="absolute top-4 right-4 flex items-center gap-2 bg-black/70 backdrop-blur-sm rounded-xl px-4 py-2 border border-[#1a2a1a] z-10">
          <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
          <span className="text-[#4a7a4a] text-xs font-bold uppercase tracking-wider">Ações</span>
          <span className="text-white text-sm font-black ml-1">{actionCount}</span>
        </div>

        {/* Mobile HUD — shown only on small screens */}
        <div className="md:hidden bg-[#0a0a0a] border-t border-[#1a2e1a] px-3 py-2 shrink-0">
          {/* Tool selector + key stats in one compact row */}
          <div className="flex items-center gap-2">
            <button onClick={() => setSelectedTool('DEBRIS')}
              className={`flex items-center gap-1.5 py-2 px-3 rounded-xl border transition-all flex-1 justify-center ${
                selectedTool === 'DEBRIS' ? 'bg-red-950/60 border-red-600/80' : 'bg-[#111] border-[#222]'}`}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={selectedTool === 'DEBRIS' ? '#f87171' : '#666'} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M9 6V4h6v2"/>
              </svg>
              <span className={`text-xs font-bold ${selectedTool === 'DEBRIS' ? 'text-red-400' : 'text-[#555]'}`}>Limpar</span>
              <span className={`text-xs font-black ml-1 ${selectedTool === 'DEBRIS' ? 'text-red-300' : 'text-[#444]'}`}>{debrisDone}/{mission.objectives.debris.total}</span>
            </button>
            <button onClick={() => setSelectedTool('TREE')}
              className={`flex items-center gap-1.5 py-2 px-3 rounded-xl border transition-all flex-1 justify-center ${
                selectedTool === 'TREE' ? 'bg-green-950/60 border-green-600/80' : 'bg-[#111] border-[#222]'}`}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={selectedTool === 'TREE' ? '#4ade80' : '#666'} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22V12"/><path d="M5 12H2a10 10 0 0 0 20 0h-3"/><path d="M12 7V2"/>
              </svg>
              <span className={`text-xs font-bold ${selectedTool === 'TREE' ? 'text-green-400' : 'text-[#555]'}`}>Plantar</span>
              <span className={`text-xs font-black ml-1 ${selectedTool === 'TREE' ? 'text-green-300' : 'text-[#444]'}`}>{treesDone}/{mission.objectives.trees.total}</span>
            </button>
            <div className="flex flex-col items-center px-2">
              <span className="text-[10px] text-[#666] uppercase tracking-wide">Poluição</span>
              <span className="text-xs font-black" style={{ color: pollutionNow > 60 ? '#ef4444' : pollutionNow > 30 ? '#f97316' : '#22c55e' }}>{pollutionNow}%</span>
            </div>
          </div>
        </div>
      </main>

      {/* Resource alert — fixed to viewport, above everything */}
      <AnimatePresence>
        {resourceAlert && (
          <motion.div
            key="resource-alert"
            initial={{ opacity: 0, scale: 0.92, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
            style={{ position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', zIndex: 9999 }}
          >
            <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', zIndex: -1 }}
                 onClick={() => setResourceAlert(null)} />
            <div style={{ width: 'min(340px, 90vw)', background: '#130a00', border: '1px solid #c2410c', borderRadius: 18, padding: 22, boxShadow: '0 8px 48px rgba(0,0,0,0.8)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                <div style={{ width: 40, height: 40, borderRadius: '50%', background: '#431407', border: '1px solid #c2410c', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#f97316" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
                    <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
                  </svg>
                </div>
                <div>
                  <p style={{ color: '#fed7aa', fontWeight: 900, fontSize: 15, margin: 0 }}>Recursos insuficientes</p>
                  <p style={{ color: '#9a7050', fontSize: 12, margin: 0, marginTop: 2 }}>
                    {resourceAlert.missing === 'energy' && 'Energia insuficiente para esta ação.'}
                    {resourceAlert.missing === 'water' && 'Água insuficiente para plantar.'}
                    {resourceAlert.missing === 'both' && 'Energia e água insuficientes.'}
                  </p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
                <div style={{ flex: 1, background: '#0d0d0d', borderRadius: 10, padding: '10px 12px', border: `1px solid ${resources.energy < energyCost ? '#7f1d1d' : '#1f2937'}` }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" strokeWidth="2.5"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
                    <span style={{ color: '#6b7280', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1 }}>Energia</span>
                  </div>
                  <span style={{ color: resources.energy < energyCost ? '#f87171' : '#f3f4f6', fontSize: 14, fontWeight: 900 }}>{Math.round(resources.energy)} kWh</span>
                </div>
                <div style={{ flex: 1, background: '#0d0d0d', borderRadius: 10, padding: '10px 12px', border: `1px solid ${resources.water < waterCost ? '#7f1d1d' : '#1f2937'}` }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" strokeWidth="2.5"><path d="M12 2C6 8 4 13 4 16a8 8 0 0016 0c0-3-2-8-8-14z"/></svg>
                    <span style={{ color: '#6b7280', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1 }}>Água</span>
                  </div>
                  <span style={{ color: resources.water < waterCost ? '#f87171' : '#f3f4f6', fontSize: 14, fontWeight: 900 }}>{Math.round(resources.water)} L</span>
                </div>
              </div>
              <p style={{ color: '#78716c', fontSize: 12, lineHeight: 1.6, marginBottom: 14 }}>
                Os recursos se regeneram automaticamente. Você pode esperar ou acessar as <strong style={{ color: '#a8a29e' }}>Recompensas</strong> para obter recursos rapidamente.
              </p>
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={() => setResourceAlert(null)}
                  style={{ flex: 1, padding: '9px 0', borderRadius: 10, background: '#1c1c1c', border: '1px solid #333', color: '#9ca3af', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
                  Aguardar
                </button>
                <button onClick={() => { setResourceAlert(null); onGoToRewards(); }}
                  style={{ flex: 2, padding: '9px 0', borderRadius: 10, background: '#431407', border: '1px solid #c2410c', color: '#fed7aa', fontSize: 12, fontWeight: 900, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"/></svg>
                  Ir para Recompensas
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};


const TechTreeScreen = ({ techs, ecoCredits, onBuy }: { techs: Technology[], ecoCredits: number, onBuy: (id: string) => void }) => (
  <div className="flex-1 p-4 md:p-10 bg-gradient-to-br from-background-dark to-secondary overflow-auto custom-scrollbar">
    <div className="max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 md:mb-10">
        <div>
          <h2 className="text-2xl md:text-5xl font-black bg-gradient-to-r from-primary via-primary-glow to-primary bg-clip-text text-transparent text-glow">Laboratório de Tecnologia</h2>
          <p className="text-text-secondary text-lg">Desenvolva melhorias para acelerar a restauração global.</p>
        </div>
        <div className="card-modern px-3 py-2 md:px-6 md:py-4 flex items-center gap-2 md:gap-3 shrink-0">
          <span className="material-symbols-outlined text-primary">payments</span>
          <span className="text-base md:text-2xl font-black text-primary">{ecoCredits} <span className="text-xs uppercase hidden sm:inline">Eco-Créditos</span><span className="text-xs uppercase sm:hidden">EC</span></span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {techs.map((tech) => (
          <motion.div 
            key={tech.id}
            whileHover={{ y: -5 }}
            className={`p-6 rounded-3xl border-2 transition-all ${tech.unlocked ? 'border-primary bg-primary/5' : 'border-white/10 bg-white/5'}`}
          >
            <div className="flex items-start justify-between mb-4">
              <div className={`size-16 rounded-2xl flex items-center justify-center transition-all duration-300 ${
                tech.unlocked
                  ? 'bg-gradient-to-br from-primary to-primary-glow text-white shadow-lg shadow-primary/30'
                  : 'bg-surface text-text-muted border border-border'
              }`}>
                <span className="material-symbols-outlined text-3xl">{tech.icon}</span>
              </div>
              {!tech.unlocked && (
                <div className="text-right">
                  <p className="text-[10px] text-slate-500 font-bold uppercase">Custo</p>
                  <p className="text-xl font-black text-primary">{tech.cost}</p>
                </div>
              )}
              {tech.unlocked && (
                <div className="px-3 py-1 bg-primary/20 text-primary rounded-full text-[10px] font-black uppercase border border-primary/30">
                  Ativado
                </div>
              )}
            </div>
            <h3 className="text-xl font-bold text-text-primary mb-2">{tech.name}</h3>
            <p className="text-sm text-slate-400 mb-6 leading-relaxed">{tech.description}</p>
            
            <button 
              disabled={tech.unlocked || ecoCredits < tech.cost}
              onClick={() => onBuy(tech.id)}
              className={`w-full py-4 rounded-xl font-black transition-all ${
                tech.unlocked 
                  ? 'bg-primary/20 text-primary cursor-default' 
                  : ecoCredits >= tech.cost 
                    ? 'btn-modern text-white font-bold hover:scale-[1.02] active:scale-95 shadow-lg shadow-primary/20' 
                    : 'bg-white/5 text-slate-600 cursor-not-allowed'
              }`}
            >
              {tech.unlocked ? 'TECNOLOGIA ADQUIRIDA' : ecoCredits >= tech.cost ? 'DESBLOQUEAR AGORA' : 'CRÉDITOS INSUFICIENTES'}
            </button>
          </motion.div>
        ))}
      </div>
    </div>
  </div>
);

const RankingScreen = ({ playerScore, playerLevel, playerUsername, isGuest, userId, onUsernameChange }: { playerScore: number, playerLevel: number, playerUsername: string, isGuest: boolean, userId?: string, onUsernameChange?: (name: string) => void }) => {
  const { ranking, loading, error, refetch } = useRanking(isGuest ? playerScore : undefined, isGuest ? playerLevel : undefined, isGuest ? playerUsername : undefined);
  const [showEditName, setShowEditName] = useState(false);
  const [newUsername, setNewUsername] = useState(playerUsername);
  const [savingName, setSavingName] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);
  const [myRankData, setMyRankData] = useState<{ score: number; level: number; rank: number } | null>(null);

  useEffect(() => {
    if (isGuest || !userId) return;
    const fetchMyRank = async () => {
      const { data: myEntry } = await supabase
        .from('global_ranking')
        .select('score, level, missions_completed')
        .eq('user_id', userId)
        .single();

      if (!myEntry) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('score, level')
          .eq('id', userId)
          .single();
        if (!profile) return;
        const { count } = await supabase
          .from('global_ranking')
          .select('user_id', { count: 'exact', head: true })
          .gt('score', profile.score ?? 0);
        setMyRankData({ score: profile.score ?? 0, level: profile.level ?? 1, rank: (count ?? 0) + 1 });
        return;
      }

      const { count } = await supabase
        .from('global_ranking')
        .select('user_id', { count: 'exact', head: true })
        .gt('score', myEntry.score);

      setMyRankData({
        score: myEntry.score ?? 0,
        level: myEntry.level ?? 1,
        rank: (count ?? 0) + 1,
      });
    };
    fetchMyRank();
  }, [userId, isGuest, ranking]);

  const handleSaveUsername = async () => {
    if (!newUsername.trim()) { setNameError('O nome não pode estar vazio.'); return; }
    if (newUsername.trim().length < 3) { setNameError('Mínimo de 3 caracteres.'); return; }
    if (newUsername.trim().length > 20) { setNameError('Máximo de 20 caracteres.'); return; }
    setSavingName(true);
    setNameError(null);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ username: newUsername.trim() })
        .eq('id', userId);
      if (error) {
        if (error.code === '23505') setNameError('Este nome já está em uso. Escolha outro.');
        else setNameError('Erro ao salvar. Tente novamente.');
      } else {
        onUsernameChange?.(newUsername.trim());
        setShowEditName(false);
      }
    } catch {
      setNameError('Erro inesperado. Tente novamente.');
    } finally {
      setSavingName(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 p-4 md:p-10 bg-gradient-to-br from-background-dark via-secondary/30 to-background-dark overflow-auto custom-scrollbar min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-text-secondary">Carregando ranking global...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 p-4 md:p-10 bg-gradient-to-br from-background-dark via-secondary/30 to-background-dark overflow-auto custom-scrollbar min-h-screen flex items-center justify-center">
        <div className="text-center">
          <span className="material-symbols-outlined text-6xl text-red-400 mb-4">error</span>
          <h2 className="text-2xl font-black text-text-primary mb-2">Erro ao carregar ranking</h2>
          <p className="text-text-secondary mb-6">{error}</p>
          <button
            onClick={refetch}
            className="px-6 py-3 rounded-xl btn-modern text-background-dark font-bold"
          >
            Tentar novamente
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-4 md:p-10 bg-gradient-to-br from-background-dark via-secondary/30 to-background-dark overflow-auto custom-scrollbar min-h-screen">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-7xl font-black bg-gradient-to-r from-primary via-primary-glow to-emerald-400 bg-clip-text text-transparent text-glow mb-4">
            RANKING GLOBAL
          </h2>
          <p className="text-text-secondary text-xl font-medium max-w-2xl mx-auto">
            Os maiores Eco-Guerreiros do planeta competindo pela salvação global
          </p>
          <div className="flex items-center justify-center gap-2 mt-6">
            <div className="w-3 h-3 bg-primary rounded-full animate-pulse"></div>
            <span className="text-sm text-text-secondary font-medium">Atualizado em Tempo Real</span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="card-modern overflow-hidden mb-8"
        >
          <div className="p-8 border-b border-border">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                <span className="material-symbols-outlined text-4xl text-primary text-glow">leaderboard</span>
                <div>
                  <h3 className="text-3xl font-black text-text-primary">TOP ECO-GUERREIROS</h3>
                  <p className="text-text-secondary text-sm">Sistema de Pontuação Global</p>
                </div>
              </div>
              <div className="flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-xl border border-primary/30">
                <span className="material-symbols-outlined text-primary text-lg">sync</span>
                <span className="text-primary font-bold text-sm">LIVE</span>
              </div>
            </div>

            <div className="grid grid-cols-4 p-2 md:p-6 border-b border-border text-[10px] md:text-xs font-black text-text-muted uppercase tracking-[0.1em] md:tracking-[0.3em] bg-surface/50">
              <span>POSIÇÃO</span>
              <span>GUERREIRO</span>
              <span className="text-center">NÍVEL</span>
              <span className="text-right">SCORE TOTAL</span>
            </div>
          </div>

          <div className="divide-y divide-border">
            {ranking.slice(0, 10).map((user, i) => (
              <motion.div
                key={user.id}
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.05 }}
                className={`grid grid-cols-4 p-2 md:p-8 items-center transition-all duration-300 hover:bg-surface/50 hover:scale-[1.01] ${
                  i === 0 ? 'bg-gradient-to-r from-primary/5 to-primary-glow/5 border-l-4 border-primary' : ''
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className={`flex items-center justify-center w-8 h-8 md:w-12 md:h-12 rounded-xl font-black text-sm md:text-lg shadow-lg ${
                    i === 0 ? 'bg-gradient-to-br from-yellow-400 to-orange-500 text-black shadow-yellow-500/50' :
                    i === 1 ? 'bg-gradient-to-br from-gray-300 to-gray-500 text-black shadow-gray-500/50' :
                    i === 2 ? 'bg-gradient-to-br from-amber-600 to-amber-800 text-white shadow-amber-500/50' :
                    'bg-gradient-to-br from-primary/20 to-primary-glow/20 text-primary border border-primary/40'
                  }`}>
                    {user.rank}
                  </div>
                  {i === 0 && <span className="material-symbols-outlined text-yellow-400 text-2xl text-glow">workspace_premium</span>}
                  {i === 1 && <span className="material-symbols-outlined text-gray-400 text-xl">military_tech</span>}
                  {i === 2 && <span className="material-symbols-outlined text-amber-400 text-xl">emoji_events</span>}
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-primary-glow/20 flex items-center justify-center">
                    <span className="material-symbols-outlined text-primary text-xl">
                      {user.avatar_url === 'eco' ? 'eco' :
                       user.avatar_url === 'leaf' ? 'grass' :
                       user.avatar_url === 'globe' ? 'public' :
                       user.avatar_url === 'ninja' ? 'person' :
                       user.avatar_url === 'tree' ? 'park' :
                       user.avatar_url === 'shield' ? 'security' :
                       user.avatar_url === 'bolt' ? 'bolt' :
                       user.avatar_url === 'trophy' ? 'trophy' :
                       user.avatar_url === 'green' ? 'nature' :
                       user.avatar_url === 'hero' ? 'local_police' :
                       user.avatar_url === 'star' ? 'star' :
                       user.avatar_url === 'pine' ? 'forest' :
                       user.avatar_url === 'water' ? 'water_drop' :
                       user.avatar_url === 'earth' ? 'language' :
                       user.avatar_url === 'temp' ? 'thermostat' :
                       'person'}
                    </span>
                  </div>
                  <span className="font-black text-text-primary text-xs md:text-lg truncate max-w-[80px] md:max-w-none">{user.username}</span>
                </div>
                <div className="text-center">
                  <span className="font-mono text-primary font-black text-xl bg-primary/10 px-3 py-1 rounded-lg border border-primary/30">
LVL {user.level}
                  </span>
                </div>
                <div className="text-right">
                  <span className="font-black text-text-primary text-base md:text-2xl text-glow">
                    {user.score.toLocaleString()}
                  </span>
                  <p className="text-text-secondary text-xs font-medium">pontos</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="card-modern p-8 border-2 border-primary/50 bg-gradient-to-r from-primary/5 to-primary-glow/5 shadow-2xl shadow-primary/20"
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-6">
              <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-primary-glow text-background-dark font-black text-2xl shadow-xl shadow-primary/40">
                {isGuest ? (
                  <span className="material-symbols-outlined text-3xl">person</span>
                ) : (
                  <span className="font-black text-xl">#{myRankData?.rank ?? '—'}</span>
                )}
              </div>
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <span className="font-black text-primary text-glow text-2xl">{playerUsername || 'Eco-Guerreiro'}</span>
                  {!isGuest && userId && (
                    <button
                      onClick={() => { setNewUsername(playerUsername); setShowEditName(true); setNameError(null); }}
                      className="flex items-center gap-1 px-3 py-1 rounded-lg bg-primary/10 border border-primary/30 text-primary text-xs font-bold hover:bg-primary/20 transition-all"
                    >
                      <span className="material-symbols-outlined text-sm">edit</span>
                      Editar nome
                    </button>
                  )}
                </div>
                <p className="text-text-secondary text-sm">Continue restaurando para subir no ranking!</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className="font-mono text-primary font-black text-xl bg-primary/10 px-4 py-2 rounded-xl border border-primary/30">
                LVL {isGuest ? playerLevel : (myRankData?.level ?? playerLevel)}
              </span>
              <div className="text-right">
                <span className="font-black text-primary text-glow text-3xl">
                  {(isGuest ? playerScore : (myRankData?.score ?? playerScore)).toLocaleString()}
                </span>
                <p className="text-text-secondary text-sm font-medium">pontos totais</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      <AnimatePresence>
        {showEditName && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowEditName(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[200]"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[201] w-full max-w-md px-4"
            >
              <div className="card-modern p-8 border-2 border-primary/50 shadow-2xl shadow-primary/30">
                <div className="flex items-center gap-3 mb-6">
                  <span className="material-symbols-outlined text-4xl text-primary">badge</span>
                  <div>
                    <h2 className="text-2xl font-black text-text-primary">Editar nome</h2>
                    <p className="text-text-secondary text-sm">Seu nome aparecerá no ranking global</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-widest text-text-muted mb-2 block">Nome do jogador</label>
                    <input
                      type="text"
                      value={newUsername}
                      onChange={(e) => { setNewUsername(e.target.value); setNameError(null); }}
                      maxLength={20}
                      placeholder="Seu nome no ranking..."
                      className="w-full h-12 px-4 rounded-xl bg-surface border border-border text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                      onKeyDown={(e) => e.key === 'Enter' && handleSaveUsername()}
                      autoFocus
                    />
                    <div className="flex justify-between mt-1">
                      {nameError ? (
                        <p className="text-red-400 text-xs">{nameError}</p>
                      ) : (
                        <p className="text-text-muted text-xs">Entre 3 e 20 caracteres</p>
                      )}
                      <p className="text-text-muted text-xs">{newUsername.length}/20</p>
                    </div>
                  </div>
                  <div className="flex gap-3 pt-2">
                    <button
                      onClick={() => setShowEditName(false)}
                      className="flex-1 py-3 rounded-xl border border-border text-text-secondary font-bold hover:bg-surface transition-all"
                    >
                      Cancelar
                    </button>
                    <button
                      onClick={handleSaveUsername}
                      disabled={savingName}
                      className="flex-1 py-3 rounded-xl btn-modern text-background-dark font-black transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {savingName ? (
                        <>
                          <div className="w-4 h-4 border-2 border-background-dark/30 border-t-background-dark rounded-full animate-spin" />
                          Salvando...
                        </>
                      ) : (
                        <>
                          <span className="material-symbols-outlined text-sm">check</span>
                          Salvar
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

const SuccessScreen = ({ onRestart }: { onRestart: () => void }) => (
  <div className="flex flex-col items-center justify-center py-8 px-4 md:py-12 md:px-6 max-w-[1400px] mx-auto text-center gap-8 md:gap-12 bg-gradient-to-br from-background-dark via-secondary/30 to-background-dark min-h-screen">
    <div className="flex flex-col items-center gap-6">
      <motion.div
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', damping: 10, duration: 0.8 }}
        className="size-24 bg-gradient-to-br from-primary to-primary-glow rounded-full flex items-center justify-center mb-4 shadow-2xl shadow-primary/40"
      >
        <span className="material-symbols-outlined text-[48px] text-white neon-glow">verified</span>
      </motion.div>
      <motion.h1
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="text-4xl md:text-7xl font-black tracking-tight bg-gradient-to-r from-primary via-primary-glow to-emerald-400 bg-clip-text text-transparent text-glow"
      >
        MISSÃO CONCLUÍDA!
      </motion.h1>
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="text-text-secondary text-xl max-w-3xl leading-relaxed font-medium"
      >
        Parabéns, Eco-Guerreiro! Você revitalizou com sucesso esta zona crítica e contribuiu para a salvação global do nosso planeta.
      </motion.p>
    </div>

    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.7 }}
      className="w-full space-y-10"
    >
      
      <div className="relative h-[220px] md:h-[500px] rounded-3xl overflow-hidden border-2 border-primary/40 shadow-2xl shadow-primary/20 group cyber-grid">
        <Image src={IMAGES.ECO_CITY} alt="Cidade Ecológica Futurista" fill className="object-cover transition-all duration-1000 group-hover:scale-105" referrerPolicy="no-referrer" />
        <div className="absolute inset-0 bg-gradient-to-t from-background-dark/90 via-primary/5 to-transparent" />
        <div className="absolute bottom-8 left-8 right-8 text-left">
          <h2 className="text-2xl md:text-5xl font-black bg-gradient-to-r from-primary via-white to-primary-glow bg-clip-text text-transparent text-glow mb-3">
            O FUTURO É VERDE
          </h2>
          <p className="text-primary font-bold tracking-[0.3em] uppercase text-lg">CIDADE SUSTENTÁVEL RESTAURADA</p>
          <div className="mt-4 flex items-center gap-2">
            <div className="w-3 h-3 bg-primary rounded-full animate-pulse"></div>
            <span className="text-sm text-text-secondary font-medium">Sistema de Restauração Ativo</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.9 }}
          className="relative aspect-video rounded-3xl overflow-hidden border-2 border-red-500/30 group shadow-xl shadow-red-500/10"
        >
          <Image src={IMAGES.SUCCESS_BEFORE} alt="Antes da Restauração" fill className="object-cover grayscale group-hover:grayscale-0 transition-all duration-700" referrerPolicy="no-referrer" />
          <div className="absolute inset-0 bg-gradient-to-br from-red-900/30 to-red-800/20" />
          <div className="absolute bottom-6 left-6 flex items-center gap-3 bg-gradient-to-r from-red-500/20 to-red-600/20 backdrop-blur-md px-6 py-3 rounded-2xl text-sm font-bold border border-red-500/40 shadow-lg">
            <span className="material-symbols-outlined text-red-400 text-lg">warning</span>
            <div>
              <p className="text-red-400 font-black uppercase tracking-widest">ANTES</p>
              <p className="text-red-300 text-xs">Zona de Degradação Crítica</p>
            </div>
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 1.1 }}
          className="relative aspect-video rounded-3xl overflow-hidden border-2 border-primary/40 group shadow-2xl shadow-primary/20"
        >
          <Image src={IMAGES.SUCCESS_AFTER} alt="Depois da Restauração" fill className="object-cover transition-all duration-700 group-hover:scale-110" referrerPolicy="no-referrer" />
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-emerald-500/10" />
          <div className="absolute bottom-6 left-6 flex items-center gap-3 bg-gradient-to-r from-primary/20 to-primary-glow/20 backdrop-blur-md px-6 py-3 rounded-2xl text-sm font-bold border border-primary/40 shadow-lg">
            <span className="material-symbols-outlined text-primary text-lg">park</span>
            <div>
              <p className="text-primary font-black uppercase tracking-widest">DEPOIS</p>
              <p className="text-primary-glow text-xs">Ecossistema Restaurado</p>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>

    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1.3 }}
      className="flex flex-wrap gap-8 justify-center w-full"
    >
      {[
        { label: 'IMPACTO AMBIENTAL', val: '+450', icon: 'nature_people', color: 'text-primary', desc: 'Pontos de Restauração' },
        { label: 'ESTABILIDADE SOCIAL', val: '+320', icon: 'diversity_3', color: 'text-blue-400', desc: 'Índice de Harmonia' },
        { label: 'ECO-CRÉDITOS', val: '+100', icon: 'payments', color: 'text-emerald-400', desc: 'Moeda Sustentável' }
      ].map((stat, i) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.5 + i * 0.1 }}
          className="flex-1 min-w-[200px] md:min-w-[280px] card-modern p-5 md:p-8 transition-all duration-300 hover:scale-105 hover:border-primary/60 group"
        >
          <div className="flex items-center gap-4 mb-4">
            <span className={`material-symbols-outlined text-4xl ${stat.color} group-hover:scale-110 transition-transform text-glow`}>{stat.icon}</span>
            <div className="text-left">
              <p className="text-xs uppercase tracking-[0.3em] font-bold text-text-muted mb-1">{stat.label}</p>
              <p className="text-xs text-text-secondary">{stat.desc}</p>
            </div>
          </div>
          <p className="text-4xl md:text-6xl font-black bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent text-glow">{stat.val}</p>
        </motion.div>
      ))}
    </motion.div>

    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1.8 }}
      className="flex flex-col sm:flex-row gap-6 mt-8 w-full sm:w-auto"
    >
      <button
        onClick={onRestart}
        className="px-12 py-6 rounded-2xl bg-gradient-to-r from-surface to-surface-hover hover:from-surface-hover hover:to-surface border border-border hover:border-primary/50 font-bold text-lg transition-all duration-300 hover:scale-105 shadow-xl shadow-black/50"
      >
        Voltar ao Mapa
      </button>
      <motion.button
        whileHover={{ scale: 1.05, y: -3 }}
        whileTap={{ scale: 0.98 }}
        onClick={onRestart}
        className="px-12 py-6 rounded-2xl btn-modern text-background-dark font-black text-xl flex items-center justify-center gap-4 transition-all shadow-2xl shadow-primary/40 group"
      >
        <span className="material-symbols-outlined text-2xl group-hover:rotate-12 transition-transform">rocket_launch</span>
        PRÓXIMA MISSÃO
        <span className="material-symbols-outlined group-hover:translate-x-2 transition-transform">arrow_forward</span>
      </motion.button>
    </motion.div>
  </div>
);

export default function GamePage() {
  const [gameState, setGameState] = useState<GameState>('LOGIN');
  const [user, setUser] = useState<any>(null);
  const [resources, setResources] = useState<Resources>(INITIAL_RESOURCES);
  const [missions, setMissions] = useState<Mission[]>(MISSIONS);
  const [activeMission, setActiveMission] = useState<Mission>(MISSIONS[0]);
  const [globalProgress, setGlobalProgress] = useState(35);
  const [technologies, setTechnologies] = useState<Technology[]>(INITIAL_TECHS);
  const [totalScore, setTotalScore] = useState(2450);
  const [missionsCompleted, setMissionsCompleted] = useState(0);
  const [isTestMode, setIsTestMode] = useState(false);
  const [isGuest, setIsGuest] = useState(false);
  const [userLevel, setUserLevel] = useState(12);
  const [guestUsername, setGuestUsername] = useState('Eco-Guerreiro');
  const [showGuestWarning, setShowGuestWarning] = useState(false);
  const [profileUsername, setProfileUsername] = useState<string>('');

  const loadUserData = useCallback(async (userId: string) => {
    try {
      
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (profile) {
        setResources(profile.resources ?? INITIAL_RESOURCES);
        setTotalScore(profile.score ?? 0);
        setGlobalProgress(profile.global_progress ?? 35);
        setMissionsCompleted(profile.missions_completed ?? 0);

        if (profile.username) {
          setProfileUsername(profile.username);
        } else {
          const { data: { user: authUser } } = await supabase.auth.getUser();
          const fallbackName = (authUser?.email || '').split('@')[0] || 'Eco-Guerreiro';
          setProfileUsername(fallbackName);
          await supabase.from('profiles').update({ username: fallbackName }).eq('id', userId);
        }
      }

      const { data: unlockedTechs } = await supabase
        .from('user_technologies')
        .select('tech_id')
        .eq('user_id', userId);

      if (unlockedTechs) {
        const unlockedIds = unlockedTechs.map(t => t.tech_id);
        setTechnologies(prev => prev.map(t => ({
          ...t,
          unlocked: unlockedIds.includes(t.id)
        })));
      }

      const { data: userMissions } = await supabase
        .from('user_missions')
        .select('*')
        .eq('user_id', userId);

      if (userMissions) {
        setMissions(prev => prev.map(m => {
          const progress = userMissions.find(um => um.mission_id === m.id);
          if (progress) {
            return {
              ...m,
              objectives: {
                debris: { ...m.objectives.debris, current: progress.current_debris },
                trees: { ...m.objectives.trees, current: progress.current_trees }
              },
              debrisSpots: progress.debris_spots.length > 0 ? progress.debris_spots : m.debrisSpots,
              treeSpots: progress.tree_spots.length > 0 ? progress.tree_spots : m.treeSpots
            };
          }
          return m;
        }));
      }
      
      setGameState('MAP');
    } catch (err) {
      console.error('Error loading user data:', err);
    }
  }, []);

  const saveProfile = useCallback(async (updates: any) => {
    if (!user) return;
    await supabase.from('profiles').update(updates).eq('id', user.id);
  }, [user]);

  const saveMissionProgress = useCallback(async (mission: Mission) => {
    if (!user) return;
    await supabase.from('user_missions').upsert({
      user_id: user.id,
      mission_id: mission.id,
      current_debris: mission.objectives.debris.current,
      current_trees: mission.objectives.trees.current,
      completed: mission.objectives.debris.current >= mission.objectives.debris.total && 
                 mission.objectives.trees.current >= mission.objectives.trees.total,
      debris_spots: mission.debrisSpots,
      tree_spots: mission.treeSpots,
      updated_at: new Date().toISOString()
    }, { onConflict: 'user_id,mission_id' });
  }, [user]);

  const playAsGuest = () => {
    setIsGuest(true);
    setGuestUsername('Eco-Guerreiro #' + Math.floor(Math.random() * 9000) + 1000);
    setShowGuestWarning(true);
  };

  const confirmGuestMode = () => {
    setShowGuestWarning(false);
    setGameState('MAP');
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setIsGuest(false);
    setProfileUsername('');
    setUser(null);
    setGameState('LOGIN');
  };

  useEffect(() => {
    
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setUser(session.user);
        setIsGuest(false);
        loadUserData(session.user.id);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        setUser(session.user);
        setIsGuest(false);
        loadUserData(session.user.id);
      } else {
        setUser(null);
        setIsGuest(false);
        setProfileUsername('');
        setGameState('LOGIN');
      }
    });

    return () => subscription.unsubscribe();
  }, [loadUserData]);

  const activateTestMode = () => {
    setIsTestMode(true);
    setResources(prev => ({
      ...prev,
      energy: 999,
      water: 999,
      ecoCredits: Math.max(prev.ecoCredits, 999)
    }));
    setGameState('MAP');
  };

  const handleReward = (type: 'ENERGY' | 'WATER') => {
    setResources(prev => {
      const next = {
        ...prev,
        energy: type === 'ENERGY' ? prev.energy + 50 : prev.energy,
        water: type === 'WATER' ? prev.water + 100 : prev.water
      };
      saveProfile({ resources: next });
      return next;
    });
  };

  const buyTechnology = async (techId: string) => {
    const tech = technologies.find(t => t.id === techId);
    if (tech && !tech.unlocked && resources.ecoCredits >= tech.cost) {
      const nextCredits = resources.ecoCredits - tech.cost;
      const nextScore = totalScore + 500;
      
      setResources(prev => ({ ...prev, ecoCredits: nextCredits }));
      setTechnologies(prev => prev.map(t => t.id === techId ? { ...t, unlocked: true } : t));
      setTotalScore(nextScore);

      if (user) {
        await supabase.from('user_technologies').insert({ user_id: user.id, tech_id: techId });
        await saveProfile({ resources: { ...resources, ecoCredits: nextCredits }, score: nextScore });
      }
    }
  };

  const startMission = (mission: Mission) => {
    setActiveMission(mission);
    setGameState('GAMEPLAY');
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setResources(prev => ({
        ...prev,
        energy: isTestMode ? 999 : Math.min(prev.energy + 1, 100),
        water: isTestMode ? 999 : Math.min(prev.water + 1, 200)
      }));
    }, 5000); 
    return () => clearInterval(timer);
  }, [isTestMode]);

  useEffect(() => {
    if (gameState === 'GAMEPLAY' && activeMission) {
      const isComplete = activeMission.objectives.debris.current >= activeMission.objectives.debris.total &&
                         activeMission.objectives.trees.current >= activeMission.objectives.trees.total;

      if (isComplete) {
        const timer = setTimeout(async () => {
          const resourceTech = technologies.find(t => t.id === 'eco_scanner');
          const reward = resourceTech?.unlocked ? 100 * (1 + resourceTech.effect.value) : 100;
          const nextCredits = resources.ecoCredits + reward;
          const nextScore = totalScore + 1500;
          const nextProgress = Math.min(globalProgress + 5, 100);

          setResources(prev => ({ ...prev, ecoCredits: nextCredits }));
          setTotalScore(nextScore);
          setGameState('SUCCESS');
          setGlobalProgress(nextProgress);

          if (user) {
            try {
              const { updateUserRanking } = useRanking();
              await updateUserRanking(
                user.id,
                nextScore,
                Math.floor(nextScore / 200), 
                missionsCompleted + 1,
                user.user_metadata?.username || 'Eco-Guerreiro'
              );
            } catch (error) {
              console.error('Erro ao atualizar ranking:', error);
            }
          }

          saveProfile({
            resources: { ...resources, ecoCredits: nextCredits },
            score: nextScore,
            global_progress: nextProgress
          });
          saveMissionProgress(activeMission);
        }, 800);
        return () => clearTimeout(timer);
      }
    }
  }, [activeMission, gameState, technologies, globalProgress, resources, saveMissionProgress, saveProfile, totalScore, user, missionsCompleted]);

  const handleAction = (type: 'DEBRIS' | 'TREE', spotId?: string) => {
    if (!spotId) return;

    const efficiencyTech = technologies.find(t => t.id === 'solar_efficiency');
    const energyCost = isTestMode ? 0 : (efficiencyTech?.unlocked ? 5 * (1 - efficiencyTech.effect.value) : 5);
    const waterCost = isTestMode ? 0 : (efficiencyTech?.unlocked ? 10 * (1 - efficiencyTech.effect.value) : 10);

    if (type === 'DEBRIS' && resources.energy < energyCost) return;
    if (type === 'TREE' && (resources.water < waterCost || resources.energy < energyCost)) return;

    const updateMissionState = (prev: Mission) => {
      let nextDebris = prev.objectives.debris.current;
      let nextTrees = prev.objectives.trees.current;
      let nextDebrisSpots = [...prev.debrisSpots];
      let nextTreeSpots = [...prev.treeSpots];

      if (type === 'DEBRIS') {
        const spotIndex = nextDebrisSpots.findIndex(s => s.id === spotId);
        if (spotIndex === -1 || nextDebrisSpots[spotIndex].completed) return prev;
        nextDebrisSpots[spotIndex] = { ...nextDebrisSpots[spotIndex], completed: true };
        nextDebris = Math.min(nextDebris + 1, prev.objectives.debris.total);
        
        setResources(r => ({ ...r, energy: r.energy - energyCost }));
      } else if (type === 'TREE') {
        const spotIndex = nextTreeSpots.findIndex(s => s.id === spotId);
        if (spotIndex === -1 || nextTreeSpots[spotIndex].completed) return prev;
        nextTreeSpots[spotIndex] = { ...nextTreeSpots[spotIndex], completed: true };
        nextTrees = Math.min(nextTrees + 1, prev.objectives.trees.total);

        setResources(r => ({ 
          ...r, 
          water: r.water - waterCost, 
          energy: r.energy - energyCost,
          happiness: Math.min(r.happiness + 2, 100)
        }));
      }

      const updatedMission = {
        ...prev,
        objectives: {
          debris: { ...prev.objectives.debris, current: nextDebris },
          trees: { ...prev.objectives.trees, current: nextTrees }
        },
        debrisSpots: nextDebrisSpots,
        treeSpots: nextTreeSpots
      };

      setMissions(allMissions => allMissions.map(m => m.id === updatedMission.id ? updatedMission : m));
      
      saveMissionProgress(updatedMission);
      saveProfile({ resources: { 
        ...resources, 
        energy: resources.energy - energyCost,
        water: type === 'TREE' ? resources.water - waterCost : resources.water,
        happiness: type === 'TREE' ? Math.min(resources.happiness + 2, 100) : resources.happiness
      } });

      return updatedMission;
    };

    setActiveMission(prev => updateMissionState(prev));
  };

  const resetMission = () => {
    const nextCompleted = missionsCompleted + 1;
    setMissionsCompleted(nextCompleted);
    saveProfile({ missions_completed: nextCompleted });
    
    setMissions(prevAll => {
      const filtered = prevAll.filter(m => m.id !== activeMission.id);
      const newLat = (Math.random() - 0.5) * 140; 
      const newLng = (Math.random() - 0.5) * 360; 
      
      const difficultyMultiplier = Math.floor(missionsCompleted / 2);
      const debrisTotal = Math.floor(Math.random() * 10) + 10 + (difficultyMultiplier * 5);
      const treesTotal = Math.floor(Math.random() * 10) + 5 + (difficultyMultiplier * 3);
      
      const newMission: Mission = {
        id: `gen_${Date.now()}`,
        name: `Zona de Emergência ${missionsCompleted + 2}`,
        description: `Nível de Crise ${difficultyMultiplier + 1}. A degradação ambiental nesta área exige técnicas avançadas de restauração.`,
        image: IMAGES.SMOG_VALLEY,
        pollutionLevel: Math.min(60 + (difficultyMultiplier * 5), 99),
        objectives: {
          debris: { current: 0, total: debrisTotal },
          trees: { current: 0, total: treesTotal },
        },
        lat: newLat,
        lng: newLng,
        debrisSpots: generateSpots(debrisTotal, 'gen_debris', newLat, newLng),
        treeSpots: generateSpots(treesTotal, 'gen_tree', newLat, newLng)
      };
      return [...filtered, newMission];
    });
    setGameState('MAP');
  };

  return (
    <div className="h-[100dvh] min-h-screen flex flex-col font-sans">
      <AnimatePresence mode="wait">
        {gameState === 'LOGIN' ? (
          <motion.div key="login" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex-1">
            <LoginScreen onGuest={playAsGuest} setGameState={setGameState} />
          </motion.div>
        ) : (
          <motion.div key="game" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex-1 flex flex-col">
            <Navbar state={gameState} setState={setGameState} resources={resources} onLogout={handleLogout} />
            <div className={`flex-1 min-h-0 ${gameState === 'GAMEPLAY' ? 'overflow-hidden' : 'overflow-auto custom-scrollbar'}`}>
              {gameState === 'MAP' && (
                <WorldMapScreen 
                  onSelectMission={startMission} 
                  globalProgress={globalProgress}
                  missions={missions}
                />
              )}
              {gameState === 'GAMEPLAY' && (
                <GameplayScreen 
                  mission={activeMission} 
                  onAction={handleAction}
                  onFinish={() => setGameState('SUCCESS')}
                  resources={{ energy: resources.energy, water: resources.water }}
                  energyCost={isTestMode ? 0 : (technologies.find(t => t.id === 'solar_efficiency')?.unlocked ? 5 * (1 - (technologies.find(t => t.id === 'solar_efficiency')!.effect.value)) : 5)}
                  waterCost={isTestMode ? 0 : (technologies.find(t => t.id === 'solar_efficiency')?.unlocked ? 10 * (1 - (technologies.find(t => t.id === 'solar_efficiency')!.effect.value)) : 10)}
                  onGoToRewards={() => setGameState('REWARDS')}
                />
              )}
              {gameState === 'REWARDS' && <RewardsScreen onReward={handleReward} />}
              {gameState === 'TECH_TREE' && (
                <TechTreeScreen 
                  techs={technologies} 
                  ecoCredits={resources.ecoCredits} 
                  onBuy={buyTechnology} 
                />
              )}
              {gameState === 'RANKING' && (
                <RankingScreen 
                  playerScore={totalScore} 
                  playerLevel={userLevel}
                  playerUsername={isGuest ? guestUsername : profileUsername || user?.email || 'Jogador'}
                  isGuest={isGuest}
                  userId={user?.id}
                  onUsernameChange={(newName) => setProfileUsername(newName)}
                />
              )}
              {gameState === 'SUCCESS' && <SuccessScreen onRestart={resetMission} />}
              {gameState === 'MENU' && (
                <MenuScreen 
                  onStartTestMode={activateTestMode} 
                  onBack={() => setGameState('MAP')} 
                />
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <GuestWarningModal
        isOpen={showGuestWarning}
        onConfirm={confirmGuestMode}
      />
    </div>
  );
}
