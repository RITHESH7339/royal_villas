import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey || supabaseUrl === 'YOUR_SUPABASE_URL' || supabaseAnonKey === 'YOUR_SUPABASE_ANON_KEY') {
  console.warn(
    'Supabase environment variables (VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY) are missing or set to defaults in .env. Please configure them.'
  );
}

// Fallback to placeholder URLs if environment variables are not configured yet, preventing crashes
export const supabase = createClient(
  supabaseUrl && supabaseUrl !== 'YOUR_SUPABASE_URL' 
    ? supabaseUrl 
    : 'https://placeholder-project.supabase.co',
  supabaseAnonKey && supabaseAnonKey !== 'YOUR_SUPABASE_ANON_KEY' 
    ? supabaseAnonKey 
    : 'placeholder-anon-key'
);
