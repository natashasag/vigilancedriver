import { useState, useCallback, useRef, useEffect } from 'react';

interface CameraState {
  isActive: boolean;
  error: string | null;
  stream: MediaStream | null;
}

export const useCameraStream = () => {
  const [state, setState] = useState<CameraState>({
    isActive: false,
    error: null,
    stream: null,
  });
  
  const streamRef = useRef<MediaStream | null>(null);

  const startWebcam = useCallback(async (videoElement: HTMLVideoElement) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user',
        },
      });

      videoElement.srcObject = stream;
      await videoElement.play();
      
      streamRef.current = stream;
      setState({ isActive: true, error: null, stream });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to access camera';
      setState({ isActive: false, error: errorMessage, stream: null });
    }
  }, []);

  const stopWebcam = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setState({ isActive: false, error: null, stream: null });
  }, []);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  return {
    ...state,
    startWebcam,
    stopWebcam,
  };
};
