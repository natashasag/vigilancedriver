import { motion } from 'framer-motion';
import { CheckCircle, AlertTriangle, XCircle, Smile } from 'lucide-react';

interface StatusIndicatorProps {
  status: 'normal' | 'drowsy' | 'yawning' | 'alert';
}

export const StatusIndicator = ({ status }: StatusIndicatorProps) => {
  const getStatusConfig = () => {
    switch (status) {
      case 'alert':
        return {
          icon: XCircle,
          label: 'ALERT - WAKE UP!',
          color: 'text-destructive',
          bgColor: 'bg-destructive/10',
          borderColor: 'border-destructive/30',
          glowColor: 'shadow-[0_0_30px_hsl(0_90%_55%/0.5)]',
        };
      case 'drowsy':
        return {
          icon: AlertTriangle,
          label: 'Drowsiness Detected',
          color: 'text-warning',
          bgColor: 'bg-warning/10',
          borderColor: 'border-warning/30',
          glowColor: 'shadow-[0_0_20px_hsl(45_100%_50%/0.4)]',
        };
      case 'yawning':
        return {
          icon: Smile,
          label: 'Yawning Detected',
          color: 'text-warning',
          bgColor: 'bg-warning/10',
          borderColor: 'border-warning/30',
          glowColor: 'shadow-[0_0_20px_hsl(45_100%_50%/0.4)]',
        };
      default:
        return {
          icon: CheckCircle,
          label: 'Driver Alert',
          color: 'text-success',
          bgColor: 'bg-success/10',
          borderColor: 'border-success/30',
          glowColor: 'shadow-[0_0_20px_hsl(145_80%_45%/0.3)]',
        };
    }
  };

  const config = getStatusConfig();
  const Icon = config.icon;

  return (
    <motion.div
      className={`glass-panel p-6 ${config.borderColor} ${config.glowColor} transition-all`}
      animate={status === 'alert' ? { scale: [1, 1.02, 1] } : {}}
      transition={{ duration: 0.5, repeat: status === 'alert' ? Infinity : 0 }}
    >
      <h3 className="font-display text-sm uppercase tracking-wider text-muted-foreground mb-4">
        Current Status
      </h3>
      
      <div className={`flex items-center gap-4 p-4 rounded-xl ${config.bgColor} ${config.borderColor} border`}>
        <motion.div
          animate={status === 'alert' ? { rotate: [0, 10, -10, 0] } : {}}
          transition={{ duration: 0.3, repeat: status === 'alert' ? Infinity : 0 }}
        >
          <Icon className={`w-10 h-10 ${config.color}`} />
        </motion.div>
        <div>
          <motion.p
            className={`font-display text-lg font-semibold ${config.color}`}
            animate={status === 'alert' ? { opacity: [1, 0.5, 1] } : {}}
            transition={{ duration: 0.5, repeat: status === 'alert' ? Infinity : 0 }}
          >
            {config.label}
          </motion.p>
          <p className="text-xs text-muted-foreground mt-1">
            {status === 'normal' 
              ? 'Eyes open, attention maintained'
              : status === 'yawning'
              ? 'Mouth opening detected'
              : 'Eyes closed for extended period'}
          </p>
        </div>
      </div>
    </motion.div>
  );
};
