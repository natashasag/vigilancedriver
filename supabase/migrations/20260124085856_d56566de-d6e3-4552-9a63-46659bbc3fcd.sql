-- Create enum for alert severity
CREATE TYPE public.alert_severity AS ENUM ('low', 'medium', 'high', 'critical');

-- Create enum for detection status
CREATE TYPE public.detection_status AS ENUM ('normal', 'drowsy', 'yawning', 'alert');

-- Create table for drowsiness detection events
CREATE TABLE public.detection_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL,
    ear_value DECIMAL(5, 4) NOT NULL,
    mar_value DECIMAL(5, 4),
    status detection_status NOT NULL DEFAULT 'normal',
    severity alert_severity,
    blink_count INTEGER DEFAULT 0,
    yawn_count INTEGER DEFAULT 0,
    duration_seconds INTEGER,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create table for detection sessions
CREATE TABLE public.detection_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    start_time TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    end_time TIMESTAMP WITH TIME ZONE,
    total_alerts INTEGER DEFAULT 0,
    max_severity alert_severity,
    average_ear DECIMAL(5, 4),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX idx_detection_events_session ON public.detection_events(session_id);
CREATE INDEX idx_detection_events_status ON public.detection_events(status);
CREATE INDEX idx_detection_events_created ON public.detection_events(created_at DESC);
CREATE INDEX idx_detection_sessions_active ON public.detection_sessions(is_active);

-- Enable Row Level Security (public access for this demo - no auth required)
ALTER TABLE public.detection_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.detection_sessions ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (demo purpose)
CREATE POLICY "Allow public read access to events"
ON public.detection_events FOR SELECT
USING (true);

CREATE POLICY "Allow public insert access to events"
ON public.detection_events FOR INSERT
WITH CHECK (true);

CREATE POLICY "Allow public read access to sessions"
ON public.detection_sessions FOR SELECT
USING (true);

CREATE POLICY "Allow public insert access to sessions"
ON public.detection_sessions FOR INSERT
WITH CHECK (true);

CREATE POLICY "Allow public update access to sessions"
ON public.detection_sessions FOR UPDATE
USING (true);

-- Enable realtime for detection events
ALTER PUBLICATION supabase_realtime ADD TABLE public.detection_events;