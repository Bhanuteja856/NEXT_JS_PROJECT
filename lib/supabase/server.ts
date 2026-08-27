import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

// Guard to prevent service role key from leaking to client bundle
if (typeof window !== 'undefined') {
  throw new Error('Supabase admin client can only be initialized on the server side.');
}

// Admin Supabase client (bypasses RLS, for server actions/API endpoints)
export const supabaseAdmin = (() => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  const isConfigured = 
    supabaseUrl && 
    supabaseServiceKey && 
    supabaseUrl !== 'your-supabase-project-url' && 
    supabaseServiceKey !== 'your-supabase-service-role-key';

  if (!isConfigured) {
    return new Proxy({} as any, {
      get(_, prop) {
        throw new Error(
          `Supabase Admin client accessed before configuration. Please create a .env.local file and set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.`
        );
      }
    });
  }

  return createClient(supabaseUrl!, supabaseServiceKey!, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
})();

