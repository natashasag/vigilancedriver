import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface FatigueTrend {
  id: string;
  drowsiness_score: number;
  micro_sleep_count: number;
  head_pose_score: number;
  blink_rate: number | null;
  yawn_frequency: number | null;
  fatigue_level: string;
  recorded_at: string;
}

export const useFatigueTrends = (userId: string | undefined) => {
  const [trends, setTrends] = useState<FatigueTrend[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchTrends = useCallback(async (limit = 50) => {
    if (!userId) return;

    setIsLoading(true);
    const { data, error } = await supabase
      .from('fatigue_trends')
      .select('*')
      .eq('user_id', userId)
      .order('recorded_at', { ascending: false })
      .limit(limit);

    if (!error && data) {
      setTrends(data as FatigueTrend[]);
    }
    setIsLoading(false);
  }, [userId]);

  const recordTrend = useCallback(async (trend: Omit<FatigueTrend, 'id' | 'recorded_at'> & { session_id?: string }) => {
    if (!userId) return;

    await supabase
      .from('fatigue_trends')
      .insert({
        user_id: userId,
        ...trend,
      });
  }, [userId]);

  const calculateFatigueLevel = useCallback((score: number): string => {
    if (score >= 80) return 'critical';
    if (score >= 60) return 'high';
    if (score >= 40) return 'moderate';
    if (score >= 20) return 'low';
    return 'minimal';
  }, []);

  const getAverageScore = useCallback(() => {
    if (trends.length === 0) return 0;
    return trends.reduce((acc, t) => acc + t.drowsiness_score, 0) / trends.length;
  }, [trends]);

  return {
    trends,
    isLoading,
    fetchTrends,
    recordTrend,
    calculateFatigueLevel,
    getAverageScore,
  };
};
