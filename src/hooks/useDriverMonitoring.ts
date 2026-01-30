import { useState, useEffect, useRef, useCallback } from 'react';
import * as faceapi from 'face-api.js';

export interface DetectionState {
  isModelLoaded: boolean;
  isDetecting: boolean;
  earValue: number;
  marValue: number;
  blinkCount: number;
  yawnCount: number;
  status: 'normal' | 'drowsy' | 'yawning' | 'alert';
  consecutiveDrowsyFrames: number;
  lastBlinkTime: number;
  microSleepCount: number;
  headPoseScore: number;
  blinkRate: number;
  sessionStartTime: number | null;
}

const EAR_THRESHOLD = 0.25;
const MAR_THRESHOLD = 0.6;
const DROWSY_FRAME_THRESHOLD = 4; // ~2 seconds at typical frame rate (triggers alert after 2 sec of closed eyes)
const MICRO_SLEEP_THRESHOLD = 3; // Faster micro-sleep detection

const calculateEAR = (eye: faceapi.Point[]): number => {
  if (eye.length < 6) return 1;
  
  const vertical1 = Math.sqrt(
    Math.pow(eye[1].x - eye[5].x, 2) + Math.pow(eye[1].y - eye[5].y, 2)
  );
  const vertical2 = Math.sqrt(
    Math.pow(eye[2].x - eye[4].x, 2) + Math.pow(eye[2].y - eye[4].y, 2)
  );
  const horizontal = Math.sqrt(
    Math.pow(eye[0].x - eye[3].x, 2) + Math.pow(eye[0].y - eye[3].y, 2)
  );
  
  return (vertical1 + vertical2) / (2.0 * horizontal);
};

const calculateMAR = (mouth: faceapi.Point[]): number => {
  if (mouth.length < 20) return 0;
  
  const topLip = mouth[13];
  const bottomLip = mouth[19];
  const leftCorner = mouth[0];
  const rightCorner = mouth[6];
  
  const vertical = Math.sqrt(
    Math.pow(topLip.x - bottomLip.x, 2) + Math.pow(topLip.y - bottomLip.y, 2)
  );
  const horizontal = Math.sqrt(
    Math.pow(leftCorner.x - rightCorner.x, 2) + Math.pow(leftCorner.y - rightCorner.y, 2)
  );
  
  return vertical / horizontal;
};

const calculateHeadPoseScore = (detection: faceapi.WithFaceLandmarks<{ detection: faceapi.FaceDetection }, faceapi.FaceLandmarks68>): number => {
  const landmarks = detection.landmarks;
  const nose = landmarks.getNose();
  const jaw = landmarks.getJawOutline();
  
  if (nose.length < 4 || jaw.length < 17) return 1.0;
  
  const noseTip = nose[3];
  const jawLeft = jaw[0];
  const jawRight = jaw[16];
  
  const faceCenterX = (jawLeft.x + jawRight.x) / 2;
  const faceWidth = Math.abs(jawRight.x - jawLeft.x);
  
  const noseDeviation = Math.abs(noseTip.x - faceCenterX) / faceWidth;
  const score = Math.max(0, 1 - noseDeviation * 2);
  
  return score;
};

export const useDriverMonitoring = () => {
  const [state, setState] = useState<DetectionState>({
    isModelLoaded: false,
    isDetecting: false,
    earValue: 0.3,
    marValue: 0,
    blinkCount: 0,
    yawnCount: 0,
    status: 'normal',
    consecutiveDrowsyFrames: 0,
    lastBlinkTime: Date.now(),
    microSleepCount: 0,
    headPoseScore: 1.0,
    blinkRate: 0,
    sessionStartTime: null,
  });

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationRef = useRef<number | null>(null);
  const isDetectingRef = useRef(false);
  const prevEarRef = useRef(0.3);
  const blinkStateRef = useRef(false);
  const microSleepFramesRef = useRef(0);
  const blinkTimestampsRef = useRef<number[]>([]);

  useEffect(() => {
    const loadModels = async () => {
      const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model';
      
      try {
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
        ]);
        setState(prev => ({ ...prev, isModelLoaded: true }));
      } catch (error) {
        console.error('Error loading face-api models:', error);
      }
    };

    loadModels();
  }, []);

  const startDetection = useCallback(async (video: HTMLVideoElement, canvas: HTMLCanvasElement) => {
    videoRef.current = video;
    canvasRef.current = canvas;
    isDetectingRef.current = true;
    blinkTimestampsRef.current = [];
    microSleepFramesRef.current = 0;
    
    setState(prev => ({ 
      ...prev, 
      isDetecting: true,
      sessionStartTime: Date.now(),
    }));

    const detect = async () => {
      if (!isDetectingRef.current || !videoRef.current || !canvasRef.current) return;

      const detections = await faceapi
        .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks();

      if (detections) {
        const landmarks = detections.landmarks;
        const leftEye = landmarks.getLeftEye();
        const rightEye = landmarks.getRightEye();
        const mouth = landmarks.getMouth();

        const leftEAR = calculateEAR(leftEye);
        const rightEAR = calculateEAR(rightEye);
        const ear = (leftEAR + rightEAR) / 2;
        const mar = calculateMAR(mouth);
        const headPoseScore = calculateHeadPoseScore(detections);

        const wasEyeOpen = prevEarRef.current > EAR_THRESHOLD;
        const isEyeClosed = ear < EAR_THRESHOLD;
        
        if (wasEyeOpen && isEyeClosed && !blinkStateRef.current) {
          blinkStateRef.current = true;
        } else if (!isEyeClosed && blinkStateRef.current) {
          blinkStateRef.current = false;
          const now = Date.now();
          blinkTimestampsRef.current.push(now);
          
          blinkTimestampsRef.current = blinkTimestampsRef.current.filter(
            t => now - t < 60000
          );
          
          setState(prev => ({ 
            ...prev, 
            blinkCount: prev.blinkCount + 1,
            lastBlinkTime: now,
            blinkRate: blinkTimestampsRef.current.length,
          }));
        }

        if (isEyeClosed) {
          microSleepFramesRef.current++;
          if (microSleepFramesRef.current === MICRO_SLEEP_THRESHOLD) {
            setState(prev => ({ 
              ...prev, 
              microSleepCount: prev.microSleepCount + 1 
            }));
          }
        } else {
          microSleepFramesRef.current = 0;
        }

        prevEarRef.current = ear;

        setState(prev => {
          let newStatus: DetectionState['status'] = 'normal';
          let consecutiveDrowsyFrames = prev.consecutiveDrowsyFrames;
          let yawnCount = prev.yawnCount;

          if (mar > MAR_THRESHOLD) {
            newStatus = 'yawning';
            yawnCount = prev.yawnCount + (prev.status !== 'yawning' ? 1 : 0);
          }

          if (ear < EAR_THRESHOLD) {
            consecutiveDrowsyFrames++;
            if (consecutiveDrowsyFrames >= DROWSY_FRAME_THRESHOLD) {
              newStatus = 'alert';
            } else if (consecutiveDrowsyFrames >= 2) {
              newStatus = 'drowsy';
            }
          } else {
            consecutiveDrowsyFrames = 0;
          }

          if (headPoseScore < 0.5 && newStatus === 'normal') {
            newStatus = 'drowsy';
          }

          return {
            ...prev,
            earValue: ear,
            marValue: mar,
            status: newStatus,
            consecutiveDrowsyFrames,
            yawnCount,
            headPoseScore,
          };
        });

        const displaySize = { width: videoRef.current.videoWidth, height: videoRef.current.videoHeight };
        faceapi.matchDimensions(canvasRef.current, displaySize);
        const resizedDetections = faceapi.resizeResults(detections, displaySize);
        
        const ctx = canvasRef.current.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
          faceapi.draw.drawFaceLandmarks(canvasRef.current, resizedDetections);
        }
      }

      if (isDetectingRef.current) {
        animationRef.current = requestAnimationFrame(detect);
      }
    };

    detect();
  }, []);

  const stopDetection = useCallback(() => {
    isDetectingRef.current = false;
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
    setState(prev => ({ ...prev, isDetecting: false }));
  }, []);

  const resetCounters = useCallback(() => {
    blinkTimestampsRef.current = [];
    microSleepFramesRef.current = 0;
    setState(prev => ({
      ...prev,
      blinkCount: 0,
      yawnCount: 0,
      consecutiveDrowsyFrames: 0,
      microSleepCount: 0,
      blinkRate: 0,
    }));
  }, []);

  return {
    ...state,
    startDetection,
    stopDetection,
    resetCounters,
  };
};
