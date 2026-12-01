
import {
    createClient
} from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

// Copy these two values from your Supabase Dashboard.
const SUPABASE_URL = "https://vmwvnvnstlknonivhmiw.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_xcCnLG8XbrWnNyaMFifRBg_eV2u5xOi";

export const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);
