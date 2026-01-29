import { Shield, ShieldCheck, Eye, EyeOff } from 'lucide-react';

interface PrivacyModeToggleProps {
  enabled: boolean;
  onToggle: () => void;
}

const PrivacyModeToggle = ({ enabled, onToggle }: PrivacyModeToggleProps) => {
  return (
    <button
      onClick={onToggle}
      className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
        enabled 
          ? 'bg-primary text-primary-foreground' 
          : 'bg-secondary text-foreground hover:bg-secondary/80'
      }`}
    >
      {enabled ? (
        <>
          <ShieldCheck className="w-4 h-4" />
          <span>Privacy Mode On</span>
          <EyeOff className="w-3 h-3" />
        </>
      ) : (
        <>
          <Shield className="w-4 h-4" />
          <span>Privacy Mode</span>
          <Eye className="w-3 h-3" />
        </>
      )}
    </button>
  );
};

export default PrivacyModeToggle;
