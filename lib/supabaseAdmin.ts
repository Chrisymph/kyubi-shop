
import 'server-only';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY;

if (!supabaseUrl || !supabaseSecretKey) {
  throw new Error(
    'Les variables SUPABASE_URL et SUPABASE_SECRET_KEY sont manquantes.'
  );
}

if (supabaseSecretKey.startsWith('sb_publishable_')) {
  throw new Error(
    'Une clé publique Supabase est utilisée à la place de la clé secrète serveur.'
  );
}

export const supabaseAdmin = createClient(
  supabaseUrl,
  supabaseSecretKey,
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  }
);
