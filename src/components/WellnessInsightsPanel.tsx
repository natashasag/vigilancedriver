import { Heart, Brain, Coffee, Moon, Sun, TrendingUp } from 'lucide-react';

interface WellnessInsightsPanelProps {
  totalDrivingTime: number; // in minutes
  alertCount: number;
  yawnCount: number;
  averageEar: number;
}

const WellnessInsightsPanel = ({ 
  totalDrivingTime, 
  alertCount, 
  yawnCount, 
  averageEar 
}: WellnessInsightsPanelProps) => {
  
  const getInsights = () => {
    const insights = [];
    
    // Driving duration insight
    if (totalDrivingTime > 120) {
      insights.push({
        icon: Coffee,
        title: 'Take a Break',
        message: `You've been driving for ${Math.round(totalDrivingTime)} minutes. Consider taking a 15-minute rest.`,
        type: 'warning',
      });
    }
    
    // Alert frequency insight
    if (alertCount > 3) {
      insights.push({
        icon: Moon,
        title: 'High Fatigue Detected',
        message: 'Multiple drowsiness alerts detected. Your safety is at risk.',
        type: 'danger',
      });
    }
    
    // Yawning pattern insight
    if (yawnCount > 5) {
      insights.push({
        icon: Brain,
        title: 'Fatigue Pattern',
        message: 'Frequent yawning indicates accumulated fatigue. Rest is recommended.',
        type: 'warning',
      });
    }
    
    // Good alertness insight
    if (averageEar > 0.28 && alertCount === 0) {
      insights.push({
        icon: Sun,
        title: 'Great Alertness!',
        message: 'Your eye openness is excellent. Keep maintaining good sleep habits.',
        type: 'success',
      });
    }
    
    // General tip
    if (insights.length === 0) {
      insights.push({
        icon: Heart,
        title: 'Stay Safe',
        message: 'Remember to take regular breaks every 2 hours of driving.',
        type: 'info',
      });
    }
    
    return insights;
  };

  const insights = getInsights();
  
  const getTypeStyles = (type: string) => {
    switch (type) {
      case 'danger': return 'bg-destructive/10 border-destructive/30 text-destructive';
      case 'warning': return 'bg-warning/10 border-warning/30 text-warning';
      case 'success': return 'bg-success/10 border-success/30 text-success';
      default: return 'bg-primary/10 border-primary/30 text-primary';
    }
  };

  return (
    <div className="card-panel">
      <div className="flex items-center gap-2 mb-4">
        <Heart className="w-5 h-5 text-destructive" />
        <h3 className="font-semibold text-foreground">Wellness Insights</h3>
      </div>

      <div className="space-y-3">
        {insights.map((insight, index) => {
          const Icon = insight.icon;
          return (
            <div 
              key={index}
              className={`p-3 rounded-lg border ${getTypeStyles(insight.type)}`}
            >
              <div className="flex items-start gap-3">
                <Icon className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-foreground text-sm">{insight.title}</p>
                  <p className="text-xs text-muted-foreground mt-1">{insight.message}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Stats summary */}
      <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-border">
        <div className="text-center">
          <TrendingUp className="w-4 h-4 mx-auto text-primary mb-1" />
          <p className="text-lg font-bold text-foreground">{Math.round(totalDrivingTime)}m</p>
          <p className="text-xs text-muted-foreground">Session Time</p>
        </div>
        <div className="text-center">
          <Heart className="w-4 h-4 mx-auto text-destructive mb-1" />
          <p className="text-lg font-bold text-foreground">{(averageEar * 100).toFixed(0)}%</p>
          <p className="text-xs text-muted-foreground">Avg Alertness</p>
        </div>
      </div>
    </div>
  );
};

export default WellnessInsightsPanel;
