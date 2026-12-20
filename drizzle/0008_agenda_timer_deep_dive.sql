-- Reusable meeting agenda templates
CREATE TABLE agenda_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  sections JSONB NOT NULL,
  updated_by UUID REFERENCES members(id) ON DELETE SET NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Per-meeting agenda override
CREATE TABLE event_agendas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL UNIQUE REFERENCES calendar_events(id) ON DELETE CASCADE,
  sections JSONB,
  attendee_ids JSONB,
  checked_item_ids JSONB NOT NULL DEFAULT '[]',
  updated_by UUID REFERENCES members(id) ON DELETE SET NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Deep Dive presenter assignments for forum meetings
CREATE TABLE deep_dive_schedule (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL UNIQUE REFERENCES calendar_events(id) ON DELETE CASCADE,
  presenter_id UUID REFERENCES members(id) ON DELETE SET NULL,
  topic TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- End-of-meeting timer summary
CREATE TABLE meeting_timer_summaries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID REFERENCES calendar_events(id) ON DELETE CASCADE,
  started_at TIMESTAMP WITH TIME ZONE,
  ended_at TIMESTAMP WITH TIME ZONE,
  planned_seconds INTEGER NOT NULL,
  actual_seconds INTEGER NOT NULL,
  sections JSONB NOT NULL,
  recorded_by UUID REFERENCES members(id) ON DELETE SET NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Seed a default 4-hour EO agenda template
INSERT INTO agenda_templates (key, name, sections) VALUES (
  'default',
  'Default EO Meeting Agenda (4 hours)',
  '[
    {"key":"eq","label":"EQ Clearing","minutes":5,"notes":"Quick check-in: What\u0027s true for you right now?"},
    {"key":"personal","label":"Personal Updates","minutes":30,"notes":"~2 minutes per member"},
    {"key":"business","label":"Business Updates","minutes":40,"notes":"~3 minutes per member; Joys \u0026 challenges, wins and losses."},
    {"key":"break1","label":"Break","minutes":10},
    {"key":"deep_dive","label":"Deep Dive","minutes":90,"notes":"Presenter \u2192 Coach \u2192 Q\u0026A"},
    {"key":"break2","label":"Break","minutes":10},
    {"key":"parking_lot","label":"Parking Lot \u0026 Round Table","minutes":40,"notes":"EQ / IQ topics from the board"},
    {"key":"close","label":"Closing \u0026 Housekeeping","minutes":14,"notes":"Action items, next-meeting logistics, sign off"}
  ]'
);
