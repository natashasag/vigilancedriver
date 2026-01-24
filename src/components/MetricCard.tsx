import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  subtext?: string;
  status?: 'normal' | 'warning' | 'danger';
  animate?: boolean;
}

export const MetricCard = ({
  icon: Icon,
  label,
  value,
  subtext,
  status = 'normal',
  animate = false,
}: MetricCardProps) => {
  const getStatusColor = () => {
    switch (status) {
      case 'danger':
        return 'text-destructive';
      case 'warning':
        return 'text-warning';
      default:
        return 'text-primary';
    }
  };

  const getStatusBorder = () => {
    switch (status) {
      case 'danger':
        return 'border-destructive/30';
      case 'warning':
        return 'border-warning/30';
      default:
        return 'border-primary/20';
    }
  };

  return (
    <motion.div
      className={`metric-card border ${getStatusBorder()} transition-colors`}
      animate={animate ? { scale: [1, 1.02, 1] } : {}}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-center gap-2 text-muted-foreground">
        <Icon className={`w-4 h-4 ${getStatusColor()}`} />
        <span className="text-xs uppercase tracking-wider">{label}</span>
      </div>
      <div className={`font-display text-2xl font-bold ${getStatusColor()}`}>
        {value}
      </div>
      {subtext && (
        <div className="text-xs text-muted-foreground">{subtext}</div>
      )}
    </motion.div>
  );
};
