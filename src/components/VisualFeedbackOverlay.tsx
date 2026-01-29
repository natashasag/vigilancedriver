import { AlertTriangle, Volume2, Eye, Skull, Moon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface VisualFeedbackOverlayProps {
  status: 'normal' | 'drowsy' | 'yawning' | 'alert' | 'microsleep';
  earValue: number;
  isActive: boolean;
}

const VisualFeedbackOverlay = ({ status, earValue, isActive }: VisualFeedbackOverlayProps) => {
  if (!isActive || status === 'normal') return null;

  const getOverlayConfig = () => {
    switch (status) {
      case 'alert':
        return {
          bg: 'bg-destructive/95',
          icon: Skull,
          title: '⚠️ CRITICAL ALERT',
          subtitle: 'WAKE UP IMMEDIATELY!',
          animate: true,
        };
      case 'microsleep':
        return {
          bg: 'bg-destructive/90',
          icon: Moon,
          title: '🚨 MICRO-SLEEP DETECTED',
          subtitle: 'You briefly fell asleep!',
          animate: true,
        };
      case 'drowsy':
        return {
          bg: 'bg-warning/85',
          icon: Eye,
          title: '😴 Drowsiness Detected',
          subtitle: 'Your eyes are closing',
          animate: false,
        };
      case 'yawning':
        return {
          bg: 'bg-warning/75',
          icon: AlertTriangle,
          title: '🥱 Yawning Detected',
          subtitle: 'Signs of fatigue',
          animate: false,
        };
      default:
        return null;
    }
  };

  const config = getOverlayConfig();
  if (!config) return null;

  const Icon = config.icon;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        className={`absolute top-0 left-0 right-0 p-4 ${config.bg} ${
          config.animate ? 'animate-pulse' : ''
        }`}
      >
        <div className="flex items-center gap-3">
          <Icon className={`w-8 h-8 text-white ${config.animate ? 'animate-bounce' : ''}`} />
          <div className="flex-1">
            <p className="font-bold text-white text-lg">{config.title}</p>
            <p className="text-white/90 text-sm">{config.subtitle}</p>
          </div>
          {status === 'alert' && (
            <Volume2 className="w-6 h-6 text-white animate-pulse" />
          )}
        </div>
        
        {/* EAR indicator */}
        <div className="mt-3 flex items-center gap-2">
          <span className="text-white/80 text-xs">EAR:</span>
          <div className="flex-1 h-2 bg-white/30 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-white"
              initial={{ width: 0 }}
              animate={{ width: `${Math.min((earValue / 0.4) * 100, 100)}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
          <span className="text-white font-mono text-xs">{earValue.toFixed(3)}</span>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default VisualFeedbackOverlay;
