import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface WellnessInsight {
  id: string;
  insight_type: string;
  insight_message: string;
  recommendation: string | null;
  severity: string;
  created_at: string;
}

export const useWellnessInsights = (userId: string | undefined) => {
  const [insights, setInsights] = useState<WellnessInsight[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchInsights = useCallback(async () => {
    if (!userId) return;

    setIsLoading(true);
    const { data, error } = await supabase
      .from('wellness_insights')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(20);

    if (!error && data) {
      setInsights(data as WellnessInsight[]);
    }
    setIsLoading(false);
  }, [userId]);

  const generateInsight = useCallback(async (
    type: string,
    message: string,
    recommendation?: string,
    severity: string = 'info'
  ) => {
    if (!userId) return;

    const { data, error } = await supabase
      .from('wellness_insights')
      .insert({
        user_id: userId,
        insight_type: type,
        insight_message: message,
        recommendation,
        severity,
      })
      .select()
      .single();

    if (!error && data) {
      setInsights(prev => [data as WellnessInsight, ...prev]);
    }
  }, [userId]);

  const getInsightsByType = useCallback((type: string) => {
    return insights.filter(i => i.insight_type === type);
  }, [insights]);

  return {
    insights,
    isLoading,
    fetchInsights,
    generateInsight,
    getInsightsByType,
  };
};
