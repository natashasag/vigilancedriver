import { useRef, useCallback, useEffect } from 'react';

export const useSafetyAlert = () => {
  const audioContextRef = useRef<AudioContext | null>(null);
  const isPlayingRef = useRef(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);
  const minDurationMs = 10000; // 10 seconds minimum

  const initAudioContext = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume();
    }
    return audioContextRef.current;
  }, []);

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  const playBeep = useCallback((frequency: number = 880, duration: number = 0.25) => {
    try {
      const ctx = initAudioContext();
      
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      oscillator.type = 'square'; // Harsh, alerting sound
      oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);
      
      // MAXIMUM VOLUME
      gainNode.gain.setValueAtTime(1.0, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);
      
      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + duration);
    } catch (error) {
      console.error('Failed to play beep:', error);
    }
  }, [initAudioContext]);

  const playAlarmPattern = useCallback(() => {
    // Alternating high-low siren pattern for maximum alertness
    playBeep(880, 0.15);  // High note
    setTimeout(() => playBeep(660, 0.15), 150);  // Low note
    setTimeout(() => playBeep(880, 0.15), 300);  // High note
    setTimeout(() => playBeep(660, 0.15), 450);  // Low note
  }, [playBeep]);

  const playAlert = useCallback(() => {
    if (isPlayingRef.current) return;
    
    isPlayingRef.current = true;
    startTimeRef.current = Date.now();
    
    // Play immediately with siren pattern
    playAlarmPattern();
    
    // Repeat every 600ms for continuous loud alarm
    intervalRef.current = setInterval(() => {
      playAlarmPattern();
    }, 600);
  }, [playAlarmPattern]);

  const stopAlert = useCallback(() => {
    // Ensure minimum 10 seconds of alert
    const elapsed = Date.now() - startTimeRef.current;
    
    if (elapsed < minDurationMs && isPlayingRef.current) {
      // Don't stop yet, wait until 10 seconds have passed
      setTimeout(() => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
        isPlayingRef.current = false;
      }, minDurationMs - elapsed);
      return;
    }
    
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    isPlayingRef.current = false;
  }, []);

  const forceStopAlert = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    isPlayingRef.current = false;
  }, []);

  const enableAudio = useCallback(() => {
    initAudioContext();
  }, [initAudioContext]);

  // Voice alert using Speech Synthesis
  const speakAlert = useCallback((message: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(message);
      utterance.rate = 1.0;
      utterance.pitch = 1.2;
      utterance.volume = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  }, []);

  return { 
    playAlert, 
    stopAlert, 
    forceStopAlert, 
    enableAudio, 
    speakAlert,
    isPlaying: isPlayingRef.current 
  };
};
