CREATE TABLE public.game_progress (session_hash text PRIMARY KEY, progress jsonb NOT NULL DEFAULT '{"coins":0,"level":1,"skin":"blue","skins":["blue"],"health":0,"speed":0,"laser":0}'::jsonb);
GRANT ALL ON public.game_progress TO service_role;
ALTER TABLE public.game_progress ENABLE ROW LEVEL SECURITY;