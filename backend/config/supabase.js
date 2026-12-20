const { createClient } = require('@supabase/supabase-js');
const config = require('./env');

let supabase = null;

if (config.supabaseUrl && config.supabaseServiceRoleKey) {
  supabase = createClient(config.supabaseUrl, config.supabaseServiceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
} else {
  console.warn(
    '[Supabase] SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is missing in backend/.env. Database operations will fail until configured.'
  );
}

/**
 * Returns the initialized Supabase client or throws a clear configuration error.
 */
function getSupabase() {
  if (!supabase) {
    const err = new Error(
      'Database is not configured. Please set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in backend/.env and run supabase/schema.sql.'
    );
    err.statusCode = 503;
    throw err;
  }
  return supabase;
}

module.exports = { supabase, getSupabase };
