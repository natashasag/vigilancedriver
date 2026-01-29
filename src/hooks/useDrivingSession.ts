import { useState, useCallback, useEffect } from 'react';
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

export const useDrivingSession = () => {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [totalAlerts, setTotalAlerts] = useState(0);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [offlineQueue, setOfflineQueue] = useState<any[]>([]);

  useEffect(() => {
    const handleOnline = () => {
      setIsOffline(false);
      syncOfflineData();
    };
    const handleOffline = () => setIsOffline(true);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    // Load any existing offline queue from localStorage
    const savedQueue = localStorage.getItem('drowsy_offline_queue');
    if (savedQueue) {
      setOfflineQueue(JSON.parse(savedQueue));
    }
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const syncOfflineData = useCallback(async () => {
    if (offlineQueue.length === 0) return;
    
    try {
      for (const item of offlineQueue) {
        if (item.type === 'event') {
          await supabase.from('detection_events').insert(item.data);
        } else if (item.type === 'session_update') {
          await supabase.from('detection_sessions').update(item.data).eq('id', item.id);
        }
      }
      setOfflineQueue([]);
      localStorage.removeItem('drowsy_offline_queue');
    } catch (error) {
      console.error('Failed to sync offline data:', error);
    }
  }, [offlineQueue]);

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
      if (isOffline) {
        const localId = `offline-${Date.now()}`;
        setSessionId(localId);
        setTotalAlerts(0);
        return localId;
      }
      return null;
    }
  }, [isOffline]);

  const endSession = useCallback(async (averageEar: number, microSleepCount: number = 0, headPoseAlerts: number = 0) => {
    if (!sessionId) return;

    try {
      const maxSeverity: 'critical' | 'high' | 'medium' | 'low' | null = 
        totalAlerts > 10 ? 'critical' : 
        totalAlerts > 5 ? 'high' : 
        totalAlerts > 2 ? 'medium' : 
        totalAlerts > 0 ? 'low' : null;

      const updateData: {
        end_time: string;
        is_active: boolean;
        total_alerts: number;
        max_severity: 'critical' | 'high' | 'medium' | 'low' | null;
        average_ear: number;
      } = {
        end_time: new Date().toISOString(),
        is_active: false,
        total_alerts: totalAlerts,
        max_severity: maxSeverity,
        average_ear: averageEar,
      };

      if (isOffline || sessionId.startsWith('offline-')) {
        const newQueue = [...offlineQueue, { type: 'session_update', id: sessionId, data: updateData }];
        setOfflineQueue(newQueue);
        localStorage.setItem('drowsy_offline_queue', JSON.stringify(newQueue));
      } else {
        await supabase
          .from('detection_sessions')
          .update(updateData)
          .eq('id', sessionId);
      }

      setSessionId(null);
    } catch (error) {
      console.error('Failed to end session:', error);
    }
  }, [sessionId, totalAlerts, isOffline, offlineQueue]);

  const logEvent = useCallback(async (event: Omit<DetectionEvent, 'session_id'>) => {
    if (!sessionId) return;

    try {
      const eventData = {
        ...event,
        session_id: sessionId,
      };

      if (isOffline || sessionId.startsWith('offline-')) {
        const newQueue = [...offlineQueue, { type: 'event', data: eventData }];
        setOfflineQueue(newQueue);
        localStorage.setItem('drowsy_offline_queue', JSON.stringify(newQueue));
      } else {
        await supabase
          .from('detection_events')
          .insert(eventData);
      }

      if (event.status === 'alert' || event.status === 'drowsy') {
        setTotalAlerts(prev => prev + 1);
      }
    } catch (error) {
      console.error('Failed to log event:', error);
    }
  }, [sessionId, isOffline, offlineQueue]);

  return {
    sessionId,
    totalAlerts,
    isOffline,
    startSession,
    endSession,
    logEvent,
    syncOfflineData,
  };
};
