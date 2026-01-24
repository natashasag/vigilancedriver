import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, AlertTriangle, Eye, Smile } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface AlertEvent {
  id: string;
  status: string;
  ear_value: number;
  created_at: string;
}

interface AlertHistoryProps {
  sessionId: string | null;
}

export const AlertHistory = ({ sessionId }: AlertHistoryProps) => {
  const [events, setEvents] = useState<AlertEvent[]>([]);

  useEffect(() => {
    if (!sessionId) {
      setEvents([]);
      return;
    }

    // Fetch initial events
    const fetchEvents = async () => {
      const { data } = await supabase
        .from('detection_events')
        .select('id, status, ear_value, created_at')
        .eq('session_id', sessionId)
        .neq('status', 'normal')
        .order('created_at', { ascending: false })
        .limit(10);

      if (data) {
        setEvents(data);
      }
    };

    fetchEvents();

    // Subscribe to realtime updates
    const channel = supabase
      .channel('detection_events')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'detection_events',
          filter: `session_id=eq.${sessionId}`,
        },
        (payload) => {
          const newEvent = payload.new as AlertEvent;
          if (newEvent.status !== 'normal') {
            setEvents(prev => [newEvent, ...prev].slice(0, 10));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [sessionId]);

  const getEventIcon = (status: string) => {
    switch (status) {
      case 'alert':
        return AlertTriangle;
      case 'yawning':
        return Smile;
      default:
        return Eye;
    }
  };

  const getEventColor = (status: string) => {
    switch (status) {
      case 'alert':
        return 'text-destructive';
      case 'drowsy':
      case 'yawning':
        return 'text-warning';
      default:
        return 'text-primary';
    }
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit',
    });
  };

  return (
    <div className="glass-panel p-6 h-full">
      <div className="flex items-center gap-2 mb-4">
        <Clock className="w-4 h-4 text-primary" />
        <h3 className="font-display text-sm uppercase tracking-wider text-muted-foreground">
          Alert History
        </h3>
      </div>

      <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
        <AnimatePresence mode="popLayout">
          {events.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              No alerts recorded yet
            </p>
          ) : (
            events.map((event) => {
              const Icon = getEventIcon(event.status);
              return (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 border border-border/50"
                >
                  <Icon className={`w-4 h-4 ${getEventColor(event.status)}`} />
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium capitalize ${getEventColor(event.status)}`}>
                      {event.status}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      EAR: {Number(event.ear_value).toFixed(3)}
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground whitespace-nowrap">
                    {formatTime(event.created_at)}
                  </span>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
