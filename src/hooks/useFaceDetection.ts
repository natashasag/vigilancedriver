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
}

const EAR_THRESHOLD = 0.25;
const MAR_THRESHOLD = 0.6;
const DROWSY_FRAME_THRESHOLD = 15; // ~2-3 seconds at 5-6 FPS

// Calculate Eye Aspect Ratio (EAR)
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

// Calculate Mouth Aspect Ratio (MAR)
const calculateMAR = (mouth: faceapi.Point[]): number => {
  if (mouth.length < 20) return 0;
  
  // Using outer lip landmarks for mouth opening
  const topLip = mouth[13]; // Top of upper lip
  const bottomLip = mouth[19]; // Bottom of lower lip
  const leftCorner = mouth[0]; // Left corner
  const rightCorner = mouth[6]; // Right corner
  
  const vertical = Math.sqrt(
    Math.pow(topLip.x - bottomLip.x, 2) + Math.pow(topLip.y - bottomLip.y, 2)
  );
  const horizontal = Math.sqrt(
    Math.pow(leftCorner.x - rightCorner.x, 2) + Math.pow(leftCorner.y - rightCorner.y, 2)
  );
  
  return vertical / horizontal;
};

export const useFaceDetection = () => {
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
  });

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationRef = useRef<number | null>(null);
  const isDetectingRef = useRef(false);
  const prevEarRef = useRef(0.3);
  const blinkStateRef = useRef(false);

  // Load face-api models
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
    setState(prev => ({ ...prev, isDetecting: true }));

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

        // Detect blinks
        const wasEyeOpen = prevEarRef.current > EAR_THRESHOLD;
        const isEyeClosed = ear < EAR_THRESHOLD;
        
        if (wasEyeOpen && isEyeClosed && !blinkStateRef.current) {
          blinkStateRef.current = true;
        } else if (!isEyeClosed && blinkStateRef.current) {
          blinkStateRef.current = false;
          setState(prev => ({ 
            ...prev, 
            blinkCount: prev.blinkCount + 1,
            lastBlinkTime: Date.now()
          }));
        }

        prevEarRef.current = ear;

        setState(prev => {
          let newStatus: DetectionState['status'] = 'normal';
          let consecutiveDrowsyFrames = prev.consecutiveDrowsyFrames;
          let yawnCount = prev.yawnCount;

          // Check for yawning
          if (mar > MAR_THRESHOLD) {
            newStatus = 'yawning';
            yawnCount = prev.yawnCount + (prev.status !== 'yawning' ? 1 : 0);
          }

          // Check for drowsiness (eyes closed)
          if (ear < EAR_THRESHOLD) {
            consecutiveDrowsyFrames++;
            if (consecutiveDrowsyFrames >= DROWSY_FRAME_THRESHOLD) {
              newStatus = 'alert';
            } else if (consecutiveDrowsyFrames >= 5) {
              newStatus = 'drowsy';
            }
          } else {
            consecutiveDrowsyFrames = 0;
          }

          return {
            ...prev,
            earValue: ear,
            marValue: mar,
            status: newStatus,
            consecutiveDrowsyFrames,
            yawnCount,
          };
        });

        // Draw landmarks on canvas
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
    setState(prev => ({
      ...prev,
      blinkCount: 0,
      yawnCount: 0,
      consecutiveDrowsyFrames: 0,
    }));
  }, []);

  return {
    ...state,
    startDetection,
    stopDetection,
    resetCounters,
  };
};
