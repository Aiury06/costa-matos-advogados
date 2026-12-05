
// ==========================================
// COSTA E MATOS ADVOGADOS
// CONEXÃO COM SUPABASE
// ==========================================

const SUPABASE_URL = "https://cuxvlujudihlncmdacsa.supabase.co";

const SUPABASE_KEY = "sb_publishable_rIxHDfVnQ9rwi21-ugcm7g_Oj4Rm6Ce";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);
