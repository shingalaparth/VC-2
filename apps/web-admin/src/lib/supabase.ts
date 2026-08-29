import type { SupabaseClient } from '@supabase/supabase-js';

import { createClient } from '@supabase/supabase-js';

import { appConfig } from 'src/provider/app-config/app-config-provider';

// ----------------------------------------------------------------------

const isSupabase = appConfig.auth.method === 'supabase';

const supabaseUrl = appConfig.supabase.url;
const supabaseKey = appConfig.supabase.key;

export const supabase = isSupabase
  ? createClient(supabaseUrl, supabaseKey)
  : ({} as SupabaseClient<any, 'public', any>);
