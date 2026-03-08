import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export interface RankingUser {
  id: string;
  username: string;
  avatar_url?: string;
  score: number;
  level: number;
  missions_completed: number;
  rank: number;
  isGuest?: boolean;
}

export const useRanking = (guestScore?: number, guestLevel?: number, guestUsername?: string) => {
  const [ranking, setRanking] = useState<RankingUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRanking = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error } = await supabase
        .from('global_ranking')
        .select('*')
        .order('score', { ascending: false })
        .limit(50); 

      if (error) {
        console.error('Erro ao buscar ranking:', error);
        setError('Erro ao carregar ranking');
        return;
      }

      let rankingWithPositions = data?.map((user, index) => ({
        ...user,
        rank: index + 1
      })) || [];

      if (guestScore !== undefined && guestLevel !== undefined && guestUsername) {
        const guestUser: RankingUser = {
          id: 'guest-local',
          username: guestUsername,
          avatar_url: 'hero',
          score: guestScore,
          level: guestLevel,
          missions_completed: 0,
          rank: 0,
          isGuest: true
        };

        rankingWithPositions.push(guestUser);
        rankingWithPositions.sort((a, b) => b.score - a.score);
        rankingWithPositions = rankingWithPositions.map((user, index) => ({
          ...user,
          rank: index + 1
        }));
      }

      setRanking(rankingWithPositions);
    } catch (err) {
      console.error('Erro inesperado:', err);
      setError('Erro inesperado ao carregar ranking');
    } finally {
      setLoading(false);
    }
  };

  const updateUserRanking = async (userId: string, score: number, level: number, missionsCompleted: number, username?: string) => {
    try {
      const { error } = await supabase
        .from('global_ranking')
        .upsert({
          user_id: userId,
          username: username || 'Eco-Guerreiro',
          score,
          level,
          missions_completed: missionsCompleted,
          last_updated: new Date().toISOString()
        });

      if (error) {
        console.error('Erro ao atualizar ranking:', error);
        return false;
      }

      await fetchRanking();
      return true;
    } catch (err) {
      console.error('Erro ao atualizar ranking:', err);
      return false;
    }
  };

  useEffect(() => {
    fetchRanking();

    const channel = supabase
      .channel('ranking-updates')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'global_ranking'
        },
        () => {
          fetchRanking(); 
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [guestScore, guestLevel, guestUsername]);

  return {
    ranking,
    loading,
    error,
    refetch: fetchRanking,
    updateUserRanking
  };
};