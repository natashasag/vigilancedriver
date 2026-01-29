import { Brain, AlertTriangle, TrendingUp, Moon } from 'lucide-react';

interface DrowsinessScorePanelProps {
  earValue: number;
  marValue: number;
  blinkRate: number;
  yawnCount: number;
  microSleepCount: number;
  consecutiveDrowsyFrames: number;
}

const DrowsinessScorePanel = ({
  earValue,
  marValue,
  blinkRate,
  yawnCount,
  microSleepCount,
  consecutiveDrowsyFrames,
}: DrowsinessScorePanelProps) => {
  // Multi-factor drowsiness score calculation
  const calculateScore = () => {
    let score = 0;
    
    // EAR factor (0-40 points) - lower EAR = higher drowsiness
    const earScore = Math.max(0, (0.3 - earValue) / 0.3) * 40;
    score += earScore;
    
    // MAR factor (0-15 points) - higher MAR = yawning
    const marScore = Math.min(marValue / 0.8, 1) * 15;
    score += marScore;
    
    // Blink rate factor (0-15 points) - too slow or too fast
    const normalBlinkRate = 15; // per minute
    const blinkDeviation = Math.abs(blinkRate - normalBlinkRate) / normalBlinkRate;
    score += Math.min(blinkDeviation, 1) * 15;
    
    // Yawn frequency factor (0-15 points)
    score += Math.min(yawnCount / 5, 1) * 15;
    
    // Micro-sleep factor (0-15 points) - critical
    score += Math.min(microSleepCount / 3, 1) * 15;
    
    return Math.min(Math.round(score), 100);
  };

  const score = calculateScore();
  
  const getScoreColor = () => {
    if (score >= 70) return 'text-destructive';
    if (score >= 40) return 'text-warning';
    return 'text-success';
  };

  const getScoreLabel = () => {
    if (score >= 70) return 'Critical';
    if (score >= 50) return 'High';
    if (score >= 30) return 'Moderate';
    if (score >= 15) return 'Low';
    return 'Alert';
  };

  const getExplanation = () => {
    const factors = [];
    
    if (earValue < 0.25) {
      factors.push('Eyes appear closed or drooping');
    }
    if (marValue > 0.5) {
      factors.push('Yawning detected');
    }
    if (microSleepCount > 0) {
      factors.push(`${microSleepCount} micro-sleep event(s) detected`);
    }
    if (yawnCount > 3) {
      factors.push('Frequent yawning indicates fatigue');
    }
    if (consecutiveDrowsyFrames > 10) {
      factors.push('Prolonged eye closure detected');
    }
    
    return factors.length > 0 ? factors : ['Alertness levels are normal'];
  };

  return (
    <div className="card-panel">
      <div className="flex items-center gap-2 mb-4">
        <Brain className="w-5 h-5 text-primary" />
        <h3 className="font-semibold text-foreground">Multi-Factor Drowsiness Score</h3>
      </div>
      
      {/* Score Display */}
      <div className="text-center mb-4">
        <div className={`text-5xl font-bold font-mono ${getScoreColor()}`}>
          {score}
        </div>
        <p className={`text-sm font-medium ${getScoreColor()}`}>
          {getScoreLabel()} Fatigue Level
        </p>
      </div>

      {/* Score Bar */}
      <div className="h-3 bg-secondary rounded-full overflow-hidden mb-4">
        <div 
          className={`h-full transition-all duration-300 ${
            score >= 70 ? 'bg-destructive' : score >= 40 ? 'bg-warning' : 'bg-success'
          }`}
          style={{ width: `${score}%` }}
        />
      </div>

      {/* Explainable AI Section */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-sm font-medium text-foreground">
          <AlertTriangle className="w-4 h-4 text-warning" />
          <span>Why this score?</span>
        </div>
        <ul className="space-y-1">
          {getExplanation().map((factor, index) => (
            <li key={index} className="text-xs text-muted-foreground flex items-start gap-2">
              <span className="text-primary mt-1">•</span>
              <span>{factor}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Factor Breakdown */}
      <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-border">
        <div className="text-center p-2 bg-secondary/50 rounded">
          <Moon className="w-4 h-4 mx-auto text-primary mb-1" />
          <p className="text-xs text-muted-foreground">Micro-sleeps</p>
          <p className="font-bold text-foreground">{microSleepCount}</p>
        </div>
        <div className="text-center p-2 bg-secondary/50 rounded">
          <TrendingUp className="w-4 h-4 mx-auto text-primary mb-1" />
          <p className="text-xs text-muted-foreground">Blink Rate</p>
          <p className="font-bold text-foreground">{blinkRate}/min</p>
        </div>
      </div>
    </div>
  );
};

export default DrowsinessScorePanel;
