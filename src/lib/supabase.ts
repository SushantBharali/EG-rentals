import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL ?? import.meta.env.SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY ?? import.meta.env.SUPABASE_ANON_KEY;

export const isLiveDataConfigured = Boolean(supabaseUrl && supabaseAnonKey);
export const supabase = isLiveDataConfigured ? createClient(supabaseUrl, supabaseAnonKey) : null;
