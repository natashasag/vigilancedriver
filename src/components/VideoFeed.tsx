import { useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Camera, CameraOff, AlertTriangle, Eye } from 'lucide-react';

interface VideoFeedProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  canvasRef: React.RefObject<HTMLCanvasElement>;
  isActive: boolean;
  status: 'normal' | 'drowsy' | 'yawning' | 'alert';
  onStart: () => void;
  onStop: () => void;
  isModelLoaded: boolean;
}

export const VideoFeed = ({
  videoRef,
  canvasRef,
  isActive,
  status,
  onStart,
  onStop,
  isModelLoaded,
}: VideoFeedProps) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const getBorderColor = () => {
    switch (status) {
      case 'alert':
        return 'border-destructive';
      case 'drowsy':
        return 'border-warning';
      case 'yawning':
        return 'border-warning';
      default:
        return 'border-primary/30';
    }
  };

  const getGlowClass = () => {
    switch (status) {
      case 'alert':
        return 'shadow-[0_0_40px_hsl(0_90%_55%/0.6)]';
      case 'drowsy':
      case 'yawning':
        return 'shadow-[0_0_30px_hsl(45_100%_50%/0.5)]';
      default:
        return 'shadow-[0_0_20px_hsl(180_100%_50%/0.3)]';
    }
  };

  return (
    <div className="relative w-full">
      <motion.div
        ref={containerRef}
        className={`video-frame relative aspect-video bg-card ${getBorderColor()} ${getGlowClass()} transition-all duration-300`}
        animate={{
          scale: status === 'alert' ? [1, 1.01, 1] : 1,
        }}
        transition={{
          duration: 0.5,
          repeat: status === 'alert' ? Infinity : 0,
        }}
      >
        {/* Scanning overlay effect */}
        {isActive && (
          <div className="absolute inset-0 overflow-hidden pointer-events-none z-10">
            <div className="scan-line absolute w-full h-1 bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
          </div>
        )}

        {/* Video element */}
        <video
          ref={videoRef}
          className="w-full h-full object-cover"
          playsInline
          muted
        />

        {/* Canvas overlay for landmarks */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none"
        />

        {/* Status indicator overlay */}
        {isActive && status !== 'normal' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className={`absolute top-4 left-4 right-4 p-3 rounded-lg backdrop-blur-sm flex items-center gap-3 ${
              status === 'alert' 
                ? 'bg-destructive/30 border border-destructive/50' 
                : 'bg-warning/30 border border-warning/50'
            }`}
          >
            <AlertTriangle className={`w-5 h-5 ${status === 'alert' ? 'text-destructive animate-blink-alert' : 'text-warning'}`} />
            <span className={`font-display text-sm uppercase tracking-wider ${status === 'alert' ? 'text-destructive' : 'text-warning'}`}>
              {status === 'alert' ? 'WAKE UP!' : status === 'drowsy' ? 'Drowsiness Detected' : 'Yawning Detected'}
            </span>
          </motion.div>
        )}

        {/* Inactive state overlay */}
        {!isActive && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-card/90 backdrop-blur-sm">
            <Eye className="w-16 h-16 text-primary/30 mb-4" />
            <p className="text-muted-foreground text-sm mb-4">
              {isModelLoaded ? 'Camera Inactive' : 'Loading Detection Models...'}
            </p>
          </div>
        )}

        {/* Corner decorations */}
        <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-primary/50" />
        <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-primary/50" />
        <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-primary/50" />
        <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-primary/50" />
      </motion.div>

      {/* Control button */}
      <div className="flex justify-center mt-6">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={isActive ? onStop : onStart}
          disabled={!isModelLoaded}
          className={`flex items-center gap-3 px-8 py-4 rounded-xl font-display font-semibold uppercase tracking-wider transition-all ${
            isActive
              ? 'bg-destructive/20 text-destructive border border-destructive/50 hover:bg-destructive/30'
              : 'bg-gradient-primary text-primary-foreground hover:shadow-[0_0_30px_hsl(180_100%_50%/0.5)]'
          } disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          {isActive ? (
            <>
              <CameraOff className="w-5 h-5" />
              Stop Detection
            </>
          ) : (
            <>
              <Camera className="w-5 h-5" />
              Start Detection
            </>
          )}
        </motion.button>
      </div>
    </div>
  );
};
