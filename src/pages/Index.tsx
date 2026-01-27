import { useRef, useEffect, useCallback } from 'react';
import { Eye, AlertTriangle, Camera, CameraOff, Volume2 } from 'lucide-react';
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
  const { playAlert, stopAlert, enableAudio } = useAlertSound();
  const { sessionId, totalAlerts, startSession, endSession, logEvent } = useDetectionSession();

  const earValuesRef = useRef<number[]>([]);
  const lastEventTimeRef = useRef<number>(0);

  useEffect(() => {
    if (status === 'alert') {
      playAlert();
    } else {
      stopAlert();
    }
  }, [status, playAlert, stopAlert]);

  useEffect(() => {
    if (!sessionId || !isDetecting) return;

    const now = Date.now();
    if (now - lastEventTimeRef.current < 2000) return;

    if (status !== 'normal') {
      const severity = status === 'alert' ? 'critical' : 
                       status === 'drowsy' ? 'high' : 'medium';
      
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
    
    // Enable audio on user interaction (required by browsers)
    enableAudio();
    
    await startWebcam(videoRef.current);
    await startSession();
    earValuesRef.current = [];
    resetCounters();
    
    setTimeout(() => {
      if (videoRef.current && canvasRef.current) {
        startDetection(videoRef.current, canvasRef.current);
      }
    }, 500);
  }, [startWebcam, startSession, startDetection, resetCounters, enableAudio]);

  const handleStop = useCallback(() => {
    stopDetection();
    stopWebcam();
    
    const avgEar = earValuesRef.current.length > 0
      ? earValuesRef.current.reduce((a, b) => a + b, 0) / earValuesRef.current.length
      : 0;
    
    endSession(avgEar);
  }, [stopDetection, stopWebcam, endSession]);

  const getStatusColor = () => {
    switch (status) {
      case 'alert': return 'bg-destructive';
      case 'drowsy': case 'yawning': return 'bg-warning';
      default: return 'bg-success';
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'alert': return 'ALERT - WAKE UP!';
      case 'drowsy': return 'Drowsy - Eyes Closing';
      case 'yawning': return 'Yawning Detected';
      default: return 'Driver Alert';
    }
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <header className="text-center space-y-2">
          <div className="flex items-center justify-center gap-3">
            <Eye className="w-8 h-8 text-primary" />
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">
              Driver Drowsiness Detection System
            </h1>
          </div>
          <p className="text-muted-foreground text-sm">
            Real-time monitoring using Eye Aspect Ratio (EAR) & Facial Landmarks
          </p>
        </header>

        {error && (
          <div className="card-panel border-destructive bg-destructive/10 text-center">
            <p className="text-destructive text-sm">Camera Error: {error}</p>
          </div>
        )}

        <div className="grid md:grid-cols-3 gap-6">
          {/* Video Feed */}
          <div className="md:col-span-2 space-y-4">
            <div className={`relative aspect-video bg-card rounded-lg overflow-hidden border-2 transition-colors ${
              status === 'alert' ? 'border-destructive' : 
              status === 'drowsy' || status === 'yawning' ? 'border-warning' : 'border-border'
            }`}>
              <video
                ref={videoRef}
                className="w-full h-full object-cover"
                playsInline
                muted
              />
              <canvas
                ref={canvasRef}
                className="absolute inset-0 w-full h-full"
              />
              
              {/* Status Overlay */}
              {isActive && status !== 'normal' && (
                <div className={`absolute top-4 left-4 right-4 p-3 rounded-lg flex items-center gap-2 ${
                  status === 'alert' ? 'bg-destructive/90' : 'bg-warning/90'
                }`}>
                  <AlertTriangle className={`w-5 h-5 ${status === 'alert' ? 'animate-blink-alert' : ''}`} />
                  <span className="font-semibold text-sm">{getStatusText()}</span>
                  {status === 'alert' && <Volume2 className="w-4 h-4 ml-auto animate-pulse" />}
                </div>
              )}

              {!isActive && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-card/95">
                  <Eye className="w-12 h-12 text-muted-foreground mb-2" />
                  <p className="text-muted-foreground text-sm">
                    {isModelLoaded ? 'Click Start to begin detection' : 'Loading detection models...'}
                  </p>
                </div>
              )}
            </div>

            {/* Control Button */}
            <button
              onClick={isActive ? handleStop : handleStart}
              disabled={!isModelLoaded}
              className={`w-full py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                isActive 
                  ? 'bg-destructive hover:bg-destructive/90 text-destructive-foreground' 
                  : 'bg-primary hover:bg-primary/90 text-primary-foreground'
              }`}
            >
              {isActive ? (
                <><CameraOff className="w-5 h-5" /> Stop Detection</>
              ) : (
                <><Camera className="w-5 h-5" /> Start Detection</>
              )}
            </button>
          </div>

          {/* Metrics Panel */}
          <div className="space-y-4">
            {/* Status Card */}
            <div className="card-panel">
              <h3 className="text-sm font-medium text-muted-foreground mb-3">Current Status</h3>
              <div className={`p-4 rounded-lg ${getStatusColor()} text-center`}>
                <p className="font-bold text-lg">{getStatusText()}</p>
              </div>
            </div>

            {/* EAR Gauge */}
            <div className="card-panel">
              <h3 className="text-sm font-medium text-muted-foreground mb-3">Eye Aspect Ratio (EAR)</h3>
              <div className="text-center">
                <p className={`text-4xl font-bold font-mono ${
                  earValue < EAR_THRESHOLD ? 'text-destructive' : 'text-primary'
                }`}>
                  {earValue.toFixed(3)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Threshold: {EAR_THRESHOLD} | {earValue < EAR_THRESHOLD ? 'Eyes Closed' : 'Eyes Open'}
                </p>
                {/* Simple bar */}
                <div className="mt-3 h-3 bg-secondary rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all ${earValue < EAR_THRESHOLD ? 'bg-destructive' : 'bg-primary'}`}
                    style={{ width: `${Math.min((earValue / 0.5) * 100, 100)}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 gap-3">
              <div className="card-panel text-center">
                <p className="text-2xl font-bold text-foreground">{blinkCount}</p>
                <p className="text-xs text-muted-foreground">Blinks</p>
              </div>
              <div className="card-panel text-center">
                <p className={`text-2xl font-bold ${yawnCount > 3 ? 'text-warning' : 'text-foreground'}`}>
                  {yawnCount}
                </p>
                <p className="text-xs text-muted-foreground">Yawns</p>
              </div>
              <div className="card-panel text-center">
                <p className={`text-2xl font-bold ${totalAlerts > 2 ? 'text-destructive' : 'text-foreground'}`}>
                  {totalAlerts}
                </p>
                <p className="text-xs text-muted-foreground">Alerts</p>
              </div>
              <div className="card-panel text-center">
                <p className="text-2xl font-bold text-foreground font-mono">{marValue.toFixed(2)}</p>
                <p className="text-xs text-muted-foreground">MAR</p>
              </div>
            </div>
          </div>
        </div>

        {/* Info Section */}
        <div className="card-panel">
          <h3 className="font-semibold mb-3">How It Works</h3>
          <div className="grid md:grid-cols-2 gap-4 text-sm text-muted-foreground">
            <div>
              <p className="font-medium text-foreground mb-1">Eye Aspect Ratio (EAR) Formula:</p>
              <code className="block bg-secondary p-2 rounded text-xs font-mono">
                EAR = (|p2-p6| + |p3-p5|) / (2 × |p1-p4|)
              </code>
              <p className="mt-2">When EAR drops below {EAR_THRESHOLD} for 2-3 seconds, drowsiness is detected.</p>
            </div>
            <div>
              <p className="font-medium text-foreground mb-1">Detection Features:</p>
              <ul className="list-disc list-inside space-y-1">
                <li>68-point facial landmark detection</li>
                <li>Real-time EAR & MAR calculation</li>
                <li>Audio alert on drowsiness</li>
                <li>Blink and yawn counting</li>
              </ul>
            </div>
          </div>
        </div>

        <footer className="text-center text-xs text-muted-foreground">
          BSc Computer Science Final Year Project 2026 — Driver Drowsiness Detection System
        </footer>
      </div>
    </div>
  );
};

export default Index;
