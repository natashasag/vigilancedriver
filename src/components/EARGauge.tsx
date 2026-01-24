import { motion } from 'framer-motion';

interface EARGaugeProps {
  value: number;
  threshold: number;
}

export const EARGauge = ({ value, threshold }: EARGaugeProps) => {
  const percentage = Math.min(Math.max((value / 0.5) * 100, 0), 100);
  const thresholdPercentage = (threshold / 0.5) * 100;
  
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;
  
  const isDrowsy = value < threshold;
  const color = isDrowsy ? 'hsl(0, 90%, 55%)' : 'hsl(180, 100%, 50%)';

  return (
    <div className="glass-panel p-6 flex flex-col items-center">
      <h3 className="font-display text-sm uppercase tracking-wider text-muted-foreground mb-4">
        Eye Aspect Ratio
      </h3>
      
      <div className="relative w-32 h-32">
        {/* Background circle */}
        <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="hsl(220, 20%, 15%)"
            strokeWidth="8"
          />
          {/* Threshold marker */}
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="hsl(45, 100%, 50%)"
            strokeWidth="2"
            strokeDasharray={`${(thresholdPercentage / 100) * circumference} ${circumference}`}
            strokeLinecap="round"
            opacity={0.5}
          />
          {/* Value arc */}
          <motion.circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="gauge-ring"
            style={{
              filter: isDrowsy ? 'drop-shadow(0 0 10px hsl(0, 90%, 55%))' : 'drop-shadow(0 0 10px hsl(180, 100%, 50%))',
            }}
          />
        </svg>
        
        {/* Center value */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            className={`font-display text-2xl font-bold ${isDrowsy ? 'text-destructive' : 'text-primary'}`}
            animate={isDrowsy ? { scale: [1, 1.1, 1] } : {}}
            transition={{ duration: 0.5, repeat: isDrowsy ? Infinity : 0 }}
          >
            {value.toFixed(2)}
          </motion.span>
          <span className="text-xs text-muted-foreground">EAR</span>
        </div>
      </div>
      
      <div className="flex items-center gap-4 mt-4 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-primary" />
          <span className="text-muted-foreground">Normal (&gt;{threshold})</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-destructive" />
          <span className="text-muted-foreground">Drowsy</span>
        </div>
      </div>
    </div>
  );
};
