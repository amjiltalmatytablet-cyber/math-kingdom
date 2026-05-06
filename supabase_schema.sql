-- Supabase Schema for Math Kingdom

-- 1. User Stats Table
CREATE TABLE IF NOT EXISTS public.user_stats (
  id UUID REFERENCES auth.users NOT NULL PRIMARY KEY,
  display_name TEXT DEFAULT 'Brave Knight',
  streak INTEGER DEFAULT 0,
  mana INTEGER DEFAULT 5,
  max_mana INTEGER DEFAULT 5,
  xp INTEGER DEFAULT 0,
  coins INTEGER DEFAULT 100,
  current_world_id TEXT DEFAULT 'world-1',
  current_level_id TEXT DEFAULT 'l1',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Mistakes Logging Table
CREATE TABLE IF NOT EXISTS public.mistakes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users NOT NULL,
  level_id TEXT,
  world_id TEXT,
  question_id TEXT,
  user_answer TEXT,
  correct_answer TEXT,
  type TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Completed Quests Log
CREATE TABLE IF NOT EXISTS public.completed_quests (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users NOT NULL,
  level_id TEXT,
  xp_earned INTEGER,
  coins_earned INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Row Level Security
ALTER TABLE public.user_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mistakes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.completed_quests ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can view own stats" ON public.user_stats FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own stats" ON public.user_stats FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own stats" ON public.user_stats FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can view own mistakes" ON public.mistakes FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own mistakes" ON public.mistakes FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own completed quests" ON public.completed_quests FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own completed quests" ON public.completed_quests FOR INSERT WITH CHECK (auth.uid() = user_id);
