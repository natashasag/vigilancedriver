import { useRef, useEffect, useCallback, useState } from 'react';
import { Eye, AlertTriangle, Camera, CameraOff, Volume2, LogOut, Wifi, WifiOff } from 'lucide-react';
import { useDriverMonitoring } from '@/hooks/useDriverMonitoring';
import { useCameraStream } from '@/hooks/useCameraStream';
import { useSafetyAlert } from '@/hooks/useSafetyAlert';
import { useDrivingSession } from '@/hooks/useDrivingSession';
import { useAuthentication } from '@/hooks/useAuthentication';
import Footer from '@/components/Footer';
import DrowsinessScorePanel from '@/components/DrowsinessScorePanel';
import VisualFeedbackOverlay from '@/components/VisualFeedbackOverlay';
import SessionLogPanel from '@/components/SessionLogPanel';
import SafetyModePanel from '@/components/SafetyModePanel';
import WellnessInsightsPanel from '@/components/WellnessInsightsPanel';
import PrivacyModeToggle from '@/components/PrivacyModeToggle';
import { useNavigate } from 'react-router-dom';

const EAR_THRESHOLD = 0.25;

const Index = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const navigate = useNavigate();
  
  const { user, signOut } = useAuthentication();
  
  // Feature toggles
  const [privacyMode, setPrivacyMode] = useState(false);
  const [safetyMode, setSafetyMode] = useState(true);
  const [ecoMode, setEcoMode] = useState(false);
  const [sessionStartTime, setSessionStartTime] = useState<number | null>(null);
  
  const {
    isModelLoaded,
    isDetecting,
    earValue,
    marValue,
    blinkCount,
    yawnCount,
    status,
    microSleepCount,
    headPoseScore,
    blinkRate,
    consecutiveDrowsyFrames,
    startDetection,
    stopDetection,
    resetCounters,
  } = useDriverMonitoring();

  const { isActive, error, startWebcam, stopWebcam } = useCameraStream();
  const { playAlert, stopAlert, forceStopAlert, enableAudio, speakAlert } = useSafetyAlert();
  const { sessionId, totalAlerts, isOffline, startSession, endSession, logEvent } = useDrivingSession();

  const earValuesRef = useRef<number[]>([]);
  const lastEventTimeRef = useRef<number>(0);

  // Alert logic with voice alerts
  useEffect(() => {
    if (status === 'alert') {
      playAlert();
      if (safetyMode) {
        speakAlert('Warning! Please wake up and stay alert!');
      }
    } else {
      stopAlert();
    }
  }, [status, playAlert, stopAlert, speakAlert, safetyMode]);

  // Log events
  useEffect(() => {
    if (!sessionId || !isDetecting) return;

    const now = Date.now();
    if (now - lastEventTimeRef.current < 2000) return;

    if (status !== 'normal') {
      const severity: 'low' | 'medium' | 'high' | 'critical' = 
        status === 'alert' ? 'critical' : 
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

  // Track EAR values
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
    
    enableAudio();
    
    await startWebcam(videoRef.current);
    await startSession();
    earValuesRef.current = [];
    resetCounters();
    setSessionStartTime(Date.now());
    
    setTimeout(() => {
      if (videoRef.current && canvasRef.current) {
        startDetection(videoRef.current, canvasRef.current);
      }
    }, 500);
  }, [startWebcam, startSession, startDetection, resetCounters, enableAudio]);

  const handleStop = useCallback(() => {
    stopDetection();
    stopWebcam();
    forceStopAlert();
    
    const avgEar = earValuesRef.current.length > 0
      ? earValuesRef.current.reduce((a, b) => a + b, 0) / earValuesRef.current.length
      : 0;
    
    endSession(avgEar, microSleepCount, 0);
    setSessionStartTime(null);
  }, [stopDetection, stopWebcam, forceStopAlert, endSession, microSleepCount]);

  const handleSignOut = async () => {
    handleStop();
    await signOut();
    navigate('/login');
  };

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

  const sessionDuration = sessionStartTime 
    ? Math.floor((Date.now() - sessionStartTime) / 60000)
    : 0;

  const averageEar = earValuesRef.current.length > 0
    ? earValuesRef.current.reduce((a, b) => a + b, 0) / earValuesRef.current.length
    : earValue;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="flex-1 p-4 md:p-8">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Header */}
          <header className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Eye className="w-8 h-8 text-primary" />
              <div>
                <h1 className="text-xl md:text-2xl font-bold text-foreground">
                  Driver Drowsiness Detection
                </h1>
                <p className="text-muted-foreground text-xs">
                  Real-time EAR & Facial Landmark Monitoring
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              {/* Offline indicator */}
              {isOffline ? (
                <div className="flex items-center gap-1 text-warning text-xs">
                  <WifiOff className="w-4 h-4" />
                  <span>Offline</span>
                </div>
              ) : (
                <div className="flex items-center gap-1 text-success text-xs">
                  <Wifi className="w-4 h-4" />
                  <span>Online</span>
                </div>
              )}
              
              <PrivacyModeToggle 
                enabled={privacyMode} 
                onToggle={() => setPrivacyMode(!privacyMode)} 
              />
              
              {user && (
                <button
                  onClick={handleSignOut}
                  className="flex items-center gap-2 px-3 py-2 text-sm bg-secondary hover:bg-secondary/80 rounded-lg transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden md:inline">Sign Out</span>
                </button>
              )}
            </div>
          </header>

          {error && (
            <div className="card-panel border-destructive bg-destructive/10 text-center">
              <p className="text-destructive text-sm">Camera Error: {error}</p>
            </div>
          )}

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Main Video Feed */}
            <div className="lg:col-span-2 space-y-4">
              <div className={`relative aspect-video bg-card rounded-lg overflow-hidden border-2 transition-colors ${
                status === 'alert' ? 'border-destructive animate-pulse' : 
                status === 'drowsy' || status === 'yawning' ? 'border-warning' : 'border-border'
              }`}>
                <video
                  ref={videoRef}
                  className={`w-full h-full object-cover ${privacyMode ? 'blur-xl' : ''}`}
                  playsInline
                  muted
                />
                <canvas
                  ref={canvasRef}
                  className={`absolute inset-0 w-full h-full ${privacyMode ? 'opacity-0' : ''}`}
                />
                
                {/* Visual Feedback Overlay */}
                <VisualFeedbackOverlay 
                  status={status} 
                  earValue={earValue} 
                  isActive={isActive}
                />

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

              {/* Session Log */}
              <SessionLogPanel 
                status={status}
                blinkCount={blinkCount}
                yawnCount={yawnCount}
                isDetecting={isDetecting}
              />
            </div>

            {/* Metrics Sidebar */}
            <div className="space-y-4">
              {/* Status Card */}
              <div className="card-panel">
                <h3 className="text-sm font-medium text-muted-foreground mb-3">Current Status</h3>
                <div className={`p-4 rounded-lg ${getStatusColor()} text-center`}>
                  <p className="font-bold text-lg">{getStatusText()}</p>
                </div>
              </div>

              {/* EAR Display */}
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
                  <div className="mt-3 h-3 bg-secondary rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all ${earValue < EAR_THRESHOLD ? 'bg-destructive' : 'bg-primary'}`}
                      style={{ width: `${Math.min((earValue / 0.5) * 100, 100)}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Multi-Factor Drowsiness Score */}
              <DrowsinessScorePanel
                earValue={earValue}
                marValue={marValue}
                blinkRate={blinkRate}
                yawnCount={yawnCount}
                microSleepCount={microSleepCount}
                consecutiveDrowsyFrames={consecutiveDrowsyFrames}
              />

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
                  <p className={`text-2xl font-bold ${microSleepCount > 0 ? 'text-destructive' : 'text-foreground'}`}>
                    {microSleepCount}
                  </p>
                  <p className="text-xs text-muted-foreground">Micro-sleeps</p>
                </div>
              </div>

              {/* Head Pose Score */}
              <div className="card-panel">
                <h3 className="text-sm font-medium text-muted-foreground mb-2">Head Pose Score</h3>
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-2 bg-secondary rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all ${headPoseScore < 0.5 ? 'bg-warning' : 'bg-success'}`}
                      style={{ width: `${headPoseScore * 100}%` }}
                    />
                  </div>
                  <span className="text-sm font-mono text-foreground">{(headPoseScore * 100).toFixed(0)}%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Additional Panels Row */}
          <div className="grid md:grid-cols-2 gap-6">
            <SafetyModePanel
              safetyMode={safetyMode}
              ecoMode={ecoMode}
              onToggleSafety={() => setSafetyMode(!safetyMode)}
              onToggleEco={() => setEcoMode(!ecoMode)}
            />
            
            <WellnessInsightsPanel
              totalDrivingTime={sessionDuration}
              alertCount={totalAlerts}
              yawnCount={yawnCount}
              averageEar={averageEar}
            />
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
                  <li>Micro-sleep detection</li>
                  <li>Head pose monitoring</li>
                  <li>Multi-factor drowsiness scoring</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <Footer />
    </div>
  );
};

export default Index;
