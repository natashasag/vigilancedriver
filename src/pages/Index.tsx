import { useRef, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Eye, Zap, AlertTriangle, Timer } from 'lucide-react';
import { Header } from '@/components/Header';
import { VideoFeed } from '@/components/VideoFeed';
import { MetricCard } from '@/components/MetricCard';
import { EARGauge } from '@/components/EARGauge';
import { StatusIndicator } from '@/components/StatusIndicator';
import { AlertHistory } from '@/components/AlertHistory';
import { InfoPanel } from '@/components/InfoPanel';
import { useFaceDetection } from '@/hooks/useFaceDetection';
import { useWebcam } from '@/hooks/useWebcam';
import { useAlertSound } from '@/hooks/useAlertSound';
import { useDetectionSession } from '@/hooks/useDetectionSession';

const EAR_THRESHOLD = 0.25;

const Index = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const {
    isModelLoaded,
    isDetecting,
    earValue,
    marValue,
    blinkCount,
    yawnCount,
    status,
    startDetection,
    stopDetection,
    resetCounters,
  } = useFaceDetection();

  const { isActive, error, startWebcam, stopWebcam } = useWebcam();
  const { playAlert, stopAlert } = useAlertSound();
  const { sessionId, totalAlerts, startSession, endSession, logEvent } = useDetectionSession();

  const earValuesRef = useRef<number[]>([]);
  const lastEventTimeRef = useRef<number>(0);

  // Play alert sound when status becomes alert
  useEffect(() => {
    if (status === 'alert') {
      playAlert();
    } else {
      stopAlert();
    }
  }, [status, playAlert, stopAlert]);

  // Log events to database (throttled)
  useEffect(() => {
    if (!sessionId || !isDetecting) return;

    const now = Date.now();
    if (now - lastEventTimeRef.current < 2000) return; // Throttle to every 2 seconds

    if (status !== 'normal') {
      const severity = status === 'alert' ? 'critical' : 
                       status === 'drowsy' ? 'high' : 
                       'medium';
      
      logEvent({
        ear_value: earValue,
        mar_value: marValue,
        status,
        severity,
        blink_count: blinkCount,
        yawn_count: yawnCount,
      });
      
      lastEventTimeRef.current = now;
    }
  }, [status, sessionId, isDetecting, earValue, marValue, blinkCount, yawnCount, logEvent]);

  // Track EAR values for average
  useEffect(() => {
    if (isDetecting && earValue > 0) {
      earValuesRef.current.push(earValue);
      if (earValuesRef.current.length > 100) {
        earValuesRef.current.shift();
      }
    }
  }, [earValue, isDetecting]);

  const handleStart = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current) return;
    
    await startWebcam(videoRef.current);
    await startSession();
    earValuesRef.current = [];
    resetCounters();
    
    // Wait for video to be ready
    setTimeout(() => {
      if (videoRef.current && canvasRef.current) {
        startDetection(videoRef.current, canvasRef.current);
      }
    }, 500);
  }, [startWebcam, startSession, startDetection, resetCounters]);

  const handleStop = useCallback(() => {
    stopDetection();
    stopWebcam();
    
    const avgEar = earValuesRef.current.length > 0
      ? earValuesRef.current.reduce((a, b) => a + b, 0) / earValuesRef.current.length
      : 0;
    
    endSession(avgEar);
  }, [stopDetection, stopWebcam, endSession]);

  const getMetricStatus = (value: number, threshold: number, invert = false) => {
    if (invert) {
      return value < threshold ? 'danger' : 'normal';
    }
    return value > threshold ? 'warning' : 'normal';
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <Header />

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-panel p-4 border-destructive/50 bg-destructive/10"
          >
            <p className="text-destructive text-sm">
              Camera Error: {error}. Please allow camera access and refresh.
            </p>
          </motion.div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Video Section */}
          <div className="lg:col-span-2 space-y-6">
            <VideoFeed
              videoRef={videoRef}
              canvasRef={canvasRef}
              isActive={isActive && isDetecting}
              status={status}
              onStart={handleStart}
              onStop={handleStop}
              isModelLoaded={isModelLoaded}
            />

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <MetricCard
                icon={Eye}
                label="EAR Value"
                value={earValue.toFixed(3)}
                status={getMetricStatus(earValue, EAR_THRESHOLD, true)}
                animate={status === 'drowsy' || status === 'alert'}
              />
              <MetricCard
                icon={Zap}
                label="Blink Count"
                value={blinkCount}
                subtext="Total blinks"
              />
              <MetricCard
                icon={AlertTriangle}
                label="Yawn Count"
                value={yawnCount}
                status={yawnCount > 3 ? 'warning' : 'normal'}
              />
              <MetricCard
                icon={Timer}
                label="Alerts"
                value={totalAlerts}
                status={totalAlerts > 5 ? 'danger' : totalAlerts > 2 ? 'warning' : 'normal'}
              />
            </div>
          </div>

          {/* Side Panel */}
          <div className="space-y-6">
            <EARGauge value={earValue} threshold={EAR_THRESHOLD} />
            <StatusIndicator status={status} />
            <AlertHistory sessionId={sessionId} />
          </div>
        </div>

        {/* Info Panel */}
        <InfoPanel />
      </div>
    </div>
  );
};

export default Index;
