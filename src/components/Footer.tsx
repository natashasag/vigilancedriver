import { Eye, Github, Heart, Shield, Zap } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-card border-t border-border mt-8">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="grid md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-3">
              <Eye className="w-6 h-6 text-primary" />
              <span className="font-bold text-lg text-foreground">DrowsyGuard</span>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              AI-powered driver drowsiness detection system using advanced facial landmark 
              analysis and Eye Aspect Ratio (EAR) technology to keep drivers safe on the road.
            </p>
            <div className="flex items-center gap-4 text-muted-foreground">
              <div className="flex items-center gap-1 text-xs">
                <Shield className="w-4 h-4 text-primary" />
                <span>Privacy First</span>
              </div>
              <div className="flex items-center gap-1 text-xs">
                <Zap className="w-4 h-4 text-warning" />
                <span>Real-time</span>
              </div>
            </div>
          </div>

          {/* Features */}
          <div>
            <h4 className="font-semibold text-foreground mb-3">Features</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>EAR-based Detection</li>
              <li>Micro-sleep Alerts</li>
              <li>Yawn Detection</li>
              <li>Head Pose Tracking</li>
              <li>Session Analytics</li>
            </ul>
          </div>

          {/* Technology */}
          <div>
            <h4 className="font-semibold text-foreground mb-3">Technology</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>face-api.js</li>
              <li>68-point Landmarks</li>
              <li>Web Audio API</li>
              <li>React + TypeScript</li>
              <li>Real-time Processing</li>
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t border-border mt-8 pt-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground text-center md:text-left">
              BSc Computer Science Final Year Project 2026
            </p>
            <p className="text-sm text-muted-foreground flex items-center gap-1">
              Made with <Heart className="w-4 h-4 text-destructive fill-destructive" /> for Road Safety
            </p>
          </div>
          <p className="text-xs text-muted-foreground text-center mt-4">
            © 2026 Driver Drowsiness Detection System. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
