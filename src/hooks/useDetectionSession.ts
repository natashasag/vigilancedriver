import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface DetectionEvent {
  session_id: string;
  ear_value: number;
  mar_value: number;
  status: 'normal' | 'drowsy' | 'yawning' | 'alert';
  severity: 'low' | 'medium' | 'high' | 'critical' | null;
  blink_count: number;
  yawn_count: number;
}

export const useDetectionSession = () => {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [totalAlerts, setTotalAlerts] = useState(0);

  const startSession = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('detection_sessions')
        .insert({
          is_active: true,
        })
        .select('id')
        .single();

      if (error) throw error;
      setSessionId(data.id);
      setTotalAlerts(0);
      return data.id;
    } catch (error) {
      console.error('Failed to start session:', error);
      return null;
    }
  }, []);

  const endSession = useCallback(async (averageEar: number) => {
    if (!sessionId) return;

    try {
      const maxSeverity = totalAlerts > 10 ? 'critical' : 
                         totalAlerts > 5 ? 'high' : 
                         totalAlerts > 2 ? 'medium' : 
                         totalAlerts > 0 ? 'low' : null;

      await supabase
        .from('detection_sessions')
        .update({
          end_time: new Date().toISOString(),
          is_active: false,
          total_alerts: totalAlerts,
          max_severity: maxSeverity,
          average_ear: averageEar,
        })
        .eq('id', sessionId);

      setSessionId(null);
    } catch (error) {
      console.error('Failed to end session:', error);
    }
  }, [sessionId, totalAlerts]);

  const logEvent = useCallback(async (event: Omit<DetectionEvent, 'session_id'>) => {
    if (!sessionId) return;

    try {
      await supabase
        .from('detection_events')
        .insert({
          ...event,
          session_id: sessionId,
        });

      if (event.status === 'alert' || event.status === 'drowsy') {
        setTotalAlerts(prev => prev + 1);
      }
    } catch (error) {
      console.error('Failed to log event:', error);
    }
  }, [sessionId]);

  return {
    sessionId,
    totalAlerts,
    startSession,
    endSession,
    logEvent,
  };
};
