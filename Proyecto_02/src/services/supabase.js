import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://bjnvmoahnrogijalohoi.supabase.co';
const supabaseKey = 'sb_publishable_y_uyY5-frC5m2pdfKtFCJA_FZa57DJF';

export const supabase = createClient(supabaseUrl, supabaseKey);