import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface DriverPreferences {
  ear_threshold: number;
  mar_threshold: number;
  alert_volume: number;
  alert_duration: number;
  drowsy_frame_threshold: number;
  micro_sleep_threshold: number;
  voice_alerts_enabled: boolean;
  vibration_enabled: boolean;
  eco_mode_enabled: boolean;
  safety_mode_enabled: boolean;
  privacy_mode_enabled: boolean;
}

const defaultPreferences: DriverPreferences = {
  ear_threshold: 0.25,
  mar_threshold: 0.6,
  alert_volume: 100,
  alert_duration: 10,
  drowsy_frame_threshold: 15,
  micro_sleep_threshold: 3,
  voice_alerts_enabled: true,
  vibration_enabled: true,
  eco_mode_enabled: false,
  safety_mode_enabled: true,
  privacy_mode_enabled: false,
};

export const useDriverPreferences = (userId: string | undefined) => {
  const [preferences, setPreferences] = useState<DriverPreferences>(defaultPreferences);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!userId) return;

    const fetchPreferences = async () => {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('driver_preferences')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (!error && data) {
        setPreferences({
          ear_threshold: data.ear_threshold ?? defaultPreferences.ear_threshold,
          mar_threshold: data.mar_threshold ?? defaultPreferences.mar_threshold,
          alert_volume: data.alert_volume ?? defaultPreferences.alert_volume,
          alert_duration: data.alert_duration ?? defaultPreferences.alert_duration,
          drowsy_frame_threshold: data.drowsy_frame_threshold ?? defaultPreferences.drowsy_frame_threshold,
          micro_sleep_threshold: data.micro_sleep_threshold ?? defaultPreferences.micro_sleep_threshold,
          voice_alerts_enabled: data.voice_alerts_enabled ?? defaultPreferences.voice_alerts_enabled,
          vibration_enabled: data.vibration_enabled ?? defaultPreferences.vibration_enabled,
          eco_mode_enabled: data.eco_mode_enabled ?? defaultPreferences.eco_mode_enabled,
          safety_mode_enabled: data.safety_mode_enabled ?? defaultPreferences.safety_mode_enabled,
          privacy_mode_enabled: data.privacy_mode_enabled ?? defaultPreferences.privacy_mode_enabled,
        });
      }
      setIsLoading(false);
    };

    fetchPreferences();
  }, [userId]);

  const updatePreferences = useCallback(async (updates: Partial<DriverPreferences>) => {
    if (!userId) return;

    const { error } = await supabase
      .from('driver_preferences')
      .update(updates)
      .eq('user_id', userId);

    if (!error) {
      setPreferences(prev => ({ ...prev, ...updates }));
    }
  }, [userId]);

  return {
    preferences,
    isLoading,
    updatePreferences,
    defaultPreferences,
  };
};
