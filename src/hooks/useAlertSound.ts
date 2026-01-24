import { useRef, useCallback, useEffect } from 'react';

export const useAlertSound = () => {
  const audioContextRef = useRef<AudioContext | null>(null);
  const isPlayingRef = useRef(false);
  const oscillatorRef = useRef<OscillatorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  useEffect(() => {
    return () => {
      if (oscillatorRef.current) {
        oscillatorRef.current.stop();
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  const playAlert = useCallback(() => {
    if (isPlayingRef.current) return;

    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }

      const ctx = audioContextRef.current;
      
      // Create oscillator for beeping sound
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(880, ctx.currentTime); // A5 note
      
      // Beeping pattern
      gainNode.gain.setValueAtTime(0, ctx.currentTime);
      
      for (let i = 0; i < 5; i++) {
        const startTime = ctx.currentTime + i * 0.3;
        gainNode.gain.setValueAtTime(0.3, startTime);
        gainNode.gain.setValueAtTime(0, startTime + 0.15);
      }
      
      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + 1.5);
      
      oscillatorRef.current = oscillator;
      gainNodeRef.current = gainNode;
      isPlayingRef.current = true;
      
      oscillator.onended = () => {
        isPlayingRef.current = false;
      };
    } catch (error) {
      console.error('Failed to play alert sound:', error);
    }
  }, []);

  const stopAlert = useCallback(() => {
    if (oscillatorRef.current && isPlayingRef.current) {
      try {
        oscillatorRef.current.stop();
      } catch (e) {
        // Oscillator might already be stopped
      }
      isPlayingRef.current = false;
    }
  }, []);

  return { playAlert, stopAlert };
};
