// js/supabase-config.js

const SUPABASE_URL = "https://emlbbxopfblhosddheii.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_d1N1L0bw53QTm-Dr02p0xg_FGFOtNGF";

// The UMD build of supabase-js exposes the library as window.supabase
// We store the client in a different variable to avoid naming collision
const { createClient } = window.supabase;
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
