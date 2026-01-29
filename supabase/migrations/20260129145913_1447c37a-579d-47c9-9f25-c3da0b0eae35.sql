
-- Create profiles table for user authentication
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Create user preferences for personalization
CREATE TABLE public.driver_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  ear_threshold NUMERIC DEFAULT 0.25,
  mar_threshold NUMERIC DEFAULT 0.6,
  alert_volume INTEGER DEFAULT 100,
  alert_duration INTEGER DEFAULT 10,
  drowsy_frame_threshold INTEGER DEFAULT 15,
  micro_sleep_threshold INTEGER DEFAULT 3,
  voice_alerts_enabled BOOLEAN DEFAULT true,
  vibration_enabled BOOLEAN DEFAULT true,
  eco_mode_enabled BOOLEAN DEFAULT false,
  safety_mode_enabled BOOLEAN DEFAULT true,
  privacy_mode_enabled BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Create fatigue trends table
CREATE TABLE public.fatigue_trends (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  session_id UUID REFERENCES detection_sessions(id) ON DELETE CASCADE,
  drowsiness_score NUMERIC NOT NULL,
  micro_sleep_count INTEGER DEFAULT 0,
  head_pose_score NUMERIC DEFAULT 1.0,
  blink_rate NUMERIC,
  yawn_frequency NUMERIC,
  fatigue_level TEXT DEFAULT 'low',
  recorded_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Create wellness insights table
CREATE TABLE public.wellness_insights (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  insight_type TEXT NOT NULL,
  insight_message TEXT NOT NULL,
  recommendation TEXT,
  severity TEXT DEFAULT 'info',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Enable RLS on all new tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.driver_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fatigue_trends ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wellness_insights ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Driver preferences policies
CREATE POLICY "Users can view own preferences" ON public.driver_preferences
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own preferences" ON public.driver_preferences
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own preferences" ON public.driver_preferences
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Fatigue trends policies
CREATE POLICY "Users can view own fatigue trends" ON public.fatigue_trends
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own fatigue trends" ON public.fatigue_trends
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Wellness insights policies
CREATE POLICY "Users can view own insights" ON public.wellness_insights
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own insights" ON public.wellness_insights
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Create trigger for auto-creating profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, full_name)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'full_name');
  
  INSERT INTO public.driver_preferences (user_id)
  VALUES (NEW.id);
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Update detection_sessions to link with users
ALTER TABLE public.detection_sessions 
  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS drowsiness_score NUMERIC DEFAULT 0,
  ADD COLUMN IF NOT EXISTS micro_sleep_count INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS head_pose_alerts INTEGER DEFAULT 0;
