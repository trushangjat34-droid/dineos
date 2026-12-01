/* Supabase connection layer shared by every page. */
(function(){
  const C = window.DINEOS_CONFIG || {};
  const ok = !!(C.SUPABASE_URL && C.SUPABASE_ANON_KEY && window.supabase);
  if (!ok) { window.DB = null; return; }
  const sb = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });
  const fail = (r) => { if (r.error) throw new Error(r.error.message); return r.data; };
  window.DB = {
    sb,
    async session(){ return (await sb.auth.getSession()).data.session; },
    async login(email, password){ return fail(await sb.auth.signInWithPassword({ email, password })); },
    async register(email, password, meta){
      const d = fail(await sb.auth.signUp({ email, password, options: { data: meta, emailRedirectTo: location.origin + '/console.html' } }));
      return d; // d.session is null when email confirmation is required
    },
    async reset(email){ return fail(await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + '/console.html' })); },
    async setPassword(pw){ return fail(await sb.auth.updateUser({ password: pw })); },
    async logout(){ await sb.auth.signOut(); },
    async rpc(name, args){ return fail(await sb.rpc(name, args)); }
  };
})();
