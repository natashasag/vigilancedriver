import { motion } from 'framer-motion';
import { Eye, Shield } from 'lucide-react';

export const Header = () => {
  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-panel px-6 py-4 flex items-center justify-between"
    >
      <div className="flex items-center gap-4">
        <div className="relative">
          <div className="w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center">
            <Eye className="w-6 h-6 text-primary-foreground" />
          </div>
          <motion.div
            className="absolute inset-0 rounded-xl bg-gradient-primary opacity-50"
            animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        </div>
        <div>
          <h1 className="font-display text-xl font-bold text-gradient-primary">
            DrowsyGuard
          </h1>
          <p className="text-xs text-muted-foreground">
            Real-time Driver Drowsiness Detection
          </p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-muted/50 border border-border/50">
          <Shield className="w-4 h-4 text-success" />
          <span className="text-sm text-muted-foreground">Protected by AI</span>
        </div>
      </div>
    </motion.header>
  );
};
