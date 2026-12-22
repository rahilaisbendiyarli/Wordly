
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://lebrfyxyhuvsygsxzlpu.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_bLvehGUbv9Om2M1agxXPzw_2Ueu668_";

export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);
