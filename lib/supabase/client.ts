import { createClient } from '@supabase/supabase-js';

// Browser-safe Supabase client (using anon key)
export const supabase = (() => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  const isConfigured = 
    supabaseUrl && 
    supabaseAnonKey && 
    supabaseUrl !== 'your-supabase-project-url' && 
    supabaseAnonKey !== 'your-supabase-anon-key';

  if (!isConfigured) {
    return new Proxy({} as any, {
      get(_, prop) {
        throw new Error(
          `Supabase Browser client accessed before configuration. Please create a .env.local file and set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.`
        );
      }
    });
  }

  return createClient(supabaseUrl!, supabaseAnonKey!);
})();

