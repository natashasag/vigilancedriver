import { Shield, Leaf, Zap, Settings } from 'lucide-react';

interface SafetyModePanelProps {
  safetyMode: boolean;
  ecoMode: boolean;
  onToggleSafety: () => void;
  onToggleEco: () => void;
}

const SafetyModePanel = ({ safetyMode, ecoMode, onToggleSafety, onToggleEco }: SafetyModePanelProps) => {
  return (
    <div className="card-panel">
      <div className="flex items-center gap-2 mb-4">
        <Settings className="w-5 h-5 text-primary" />
        <h3 className="font-semibold text-foreground">Driving Modes</h3>
      </div>

      <div className="space-y-3">
        {/* Safety Mode */}
        <button
          onClick={onToggleSafety}
          className={`w-full p-3 rounded-lg flex items-center gap-3 transition-all ${
            safetyMode 
              ? 'bg-primary/20 border-2 border-primary' 
              : 'bg-secondary border-2 border-transparent hover:border-primary/50'
          }`}
        >
          <div className={`p-2 rounded-full ${safetyMode ? 'bg-primary' : 'bg-secondary'}`}>
            <Shield className={`w-5 h-5 ${safetyMode ? 'text-primary-foreground' : 'text-muted-foreground'}`} />
          </div>
          <div className="flex-1 text-left">
            <p className="font-medium text-foreground">Safety Mode</p>
            <p className="text-xs text-muted-foreground">Maximum sensitivity & alerts</p>
          </div>
          <div className={`w-10 h-6 rounded-full transition-colors ${
            safetyMode ? 'bg-primary' : 'bg-muted'
          }`}>
            <div className={`w-5 h-5 rounded-full bg-white shadow-sm transform transition-transform mt-0.5 ${
              safetyMode ? 'translate-x-4 ml-0.5' : 'translate-x-0.5'
            }`} />
          </div>
        </button>

        {/* Eco Mode */}
        <button
          onClick={onToggleEco}
          className={`w-full p-3 rounded-lg flex items-center gap-3 transition-all ${
            ecoMode 
              ? 'bg-success/20 border-2 border-success' 
              : 'bg-secondary border-2 border-transparent hover:border-success/50'
          }`}
        >
          <div className={`p-2 rounded-full ${ecoMode ? 'bg-success' : 'bg-secondary'}`}>
            <Leaf className={`w-5 h-5 ${ecoMode ? 'text-white' : 'text-muted-foreground'}`} />
          </div>
          <div className="flex-1 text-left">
            <p className="font-medium text-foreground">Eco Mode</p>
            <p className="text-xs text-muted-foreground">Reduced processing, saves battery</p>
          </div>
          <div className={`w-10 h-6 rounded-full transition-colors ${
            ecoMode ? 'bg-success' : 'bg-muted'
          }`}>
            <div className={`w-5 h-5 rounded-full bg-white shadow-sm transform transition-transform mt-0.5 ${
              ecoMode ? 'translate-x-4 ml-0.5' : 'translate-x-0.5'
            }`} />
          </div>
        </button>
      </div>

      {/* Mode info */}
      <div className="mt-4 p-3 bg-secondary/50 rounded-lg">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Zap className="w-3 h-3" />
          <span>
            {safetyMode && ecoMode 
              ? 'Balanced: Safety with power saving' 
              : safetyMode 
                ? 'Maximum protection active'
                : ecoMode 
                  ? 'Power saving mode active'
                  : 'Standard detection mode'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default SafetyModePanel;
