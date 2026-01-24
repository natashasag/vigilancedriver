import { motion } from 'framer-motion';
import { Info, Eye, Smile, AlertTriangle, Volume2 } from 'lucide-react';

export const InfoPanel = () => {
  const features = [
    {
      icon: Eye,
      title: 'Eye Tracking',
      description: 'Monitors eye aspect ratio (EAR) to detect closed eyes',
    },
    {
      icon: Smile,
      title: 'Yawn Detection',
      description: 'Analyzes mouth opening to identify yawning patterns',
    },
    {
      icon: AlertTriangle,
      title: 'Drowsiness Alerts',
      description: 'Triggers warnings when drowsy behavior is detected',
    },
    {
      icon: Volume2,
      title: 'Audio Alarms',
      description: 'Plays alert sounds to wake the driver immediately',
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.3 }}
      className="glass-panel p-6"
    >
      <div className="flex items-center gap-2 mb-4">
        <Info className="w-4 h-4 text-primary" />
        <h3 className="font-display text-sm uppercase tracking-wider text-muted-foreground">
          How It Works
        </h3>
      </div>

      <div className="grid gap-4">
        {features.map((feature, index) => (
          <motion.div
            key={feature.title}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 * index }}
            className="flex items-start gap-3 p-3 rounded-lg bg-muted/20 border border-border/30"
          >
            <feature.icon className="w-5 h-5 text-primary mt-0.5" />
            <div>
              <h4 className="text-sm font-medium text-foreground">{feature.title}</h4>
              <p className="text-xs text-muted-foreground mt-1">{feature.description}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="mt-6 p-4 rounded-lg bg-primary/5 border border-primary/20">
        <h4 className="font-display text-sm text-primary mb-2">EAR Formula</h4>
        <code className="text-xs text-muted-foreground font-mono block">
          EAR = (|p2-p6| + |p3-p5|) / (2 × |p1-p4|)
        </code>
        <p className="text-xs text-muted-foreground mt-2">
          When EAR drops below 0.25 for 2-3 seconds, drowsiness is detected.
        </p>
      </div>
    </motion.div>
  );
};
