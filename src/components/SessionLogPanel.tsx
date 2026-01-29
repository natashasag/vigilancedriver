import { Clock, AlertTriangle, Eye, Waves } from 'lucide-react';
import { useState, useEffect } from 'react';

interface LogEntry {
  id: string;
  timestamp: Date;
  type: 'blink' | 'yawn' | 'drowsy' | 'alert' | 'microsleep' | 'info';
  message: string;
}

interface SessionLogPanelProps {
  status: 'normal' | 'drowsy' | 'yawning' | 'alert';
  blinkCount: number;
  yawnCount: number;
  isDetecting: boolean;
}

const SessionLogPanel = ({ status, blinkCount, yawnCount, isDetecting }: SessionLogPanelProps) => {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [prevBlinkCount, setPrevBlinkCount] = useState(0);
  const [prevYawnCount, setPrevYawnCount] = useState(0);
  const [prevStatus, setPrevStatus] = useState<string>('normal');

  useEffect(() => {
    if (!isDetecting) {
      setLogs([]);
      setPrevBlinkCount(0);
      setPrevYawnCount(0);
      return;
    }

    const newLogs: LogEntry[] = [];

    // Track blinks
    if (blinkCount > prevBlinkCount) {
      newLogs.push({
        id: `blink-${Date.now()}`,
        timestamp: new Date(),
        type: 'blink',
        message: `Blink detected (Total: ${blinkCount})`,
      });
    }
    setPrevBlinkCount(blinkCount);

    // Track yawns
    if (yawnCount > prevYawnCount) {
      newLogs.push({
        id: `yawn-${Date.now()}`,
        timestamp: new Date(),
        type: 'yawn',
        message: `Yawn detected (Total: ${yawnCount})`,
      });
    }
    setPrevYawnCount(yawnCount);

    // Track status changes
    if (status !== prevStatus && status !== 'normal') {
      newLogs.push({
        id: `status-${Date.now()}`,
        timestamp: new Date(),
        type: status === 'alert' ? 'alert' : status === 'drowsy' ? 'drowsy' : 'info',
        message: status === 'alert' ? '🚨 CRITICAL ALERT TRIGGERED' : 
                 status === 'drowsy' ? '⚠️ Drowsiness detected' :
                 '😴 Yawning detected',
      });
    }
    setPrevStatus(status);

    if (newLogs.length > 0) {
      setLogs(prev => [...newLogs, ...prev].slice(0, 50));
    }
  }, [blinkCount, yawnCount, status, isDetecting, prevBlinkCount, prevYawnCount, prevStatus]);

  const getLogIcon = (type: LogEntry['type']) => {
    switch (type) {
      case 'blink': return <Eye className="w-3 h-3 text-primary" />;
      case 'yawn': return <Waves className="w-3 h-3 text-warning" />;
      case 'drowsy': return <AlertTriangle className="w-3 h-3 text-warning" />;
      case 'alert': return <AlertTriangle className="w-3 h-3 text-destructive" />;
      case 'microsleep': return <AlertTriangle className="w-3 h-3 text-destructive" />;
      default: return <Clock className="w-3 h-3 text-muted-foreground" />;
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit', 
      second: '2-digit',
      hour12: false 
    });
  };

  return (
    <div className="card-panel">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-medium text-foreground flex items-center gap-2">
          <Clock className="w-4 h-4 text-primary" />
          Session Log
        </h3>
        <span className="text-xs text-muted-foreground">{logs.length} events</span>
      </div>
      
      <div className="h-40 overflow-y-auto space-y-1 scrollbar-thin">
        {logs.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-4">
            {isDetecting ? 'Monitoring...' : 'Start detection to see logs'}
          </p>
        ) : (
          logs.map((log) => (
            <div 
              key={log.id} 
              className={`flex items-start gap-2 p-2 rounded text-xs ${
                log.type === 'alert' ? 'bg-destructive/10' :
                log.type === 'drowsy' ? 'bg-warning/10' : 'bg-secondary/50'
              }`}
            >
              {getLogIcon(log.type)}
              <span className="text-muted-foreground font-mono">{formatTime(log.timestamp)}</span>
              <span className="text-foreground flex-1">{log.message}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default SessionLogPanel;
