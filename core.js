// Paste your Supabase values here (Supabase > Project Settings > API).
// The anon key is designed to be public. NEVER put the service_role key in this file.
window.DINEOS_CONFIG = {
  SUPABASE_URL: "https://niyapcbhowxhoasfjnxy.supabase.co",
  SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5peWFwY2Job3d4aG9hc2Zqbnh5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYwODc5MDQsImV4cCI6MjExMTY2MzkwNH0.xQqyowunSLtJv0nb3-5D-qfaMHDMkDRaxYAuWhOIMk4"
};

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


(function(){var s=document.currentScript,d=s.dataset;function g(u){return fetch(u).then(function(r){return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).text()})}
function show(){document.body.style.visibility='visible'}setTimeout(show,6000);
var jobs=[d.css?g(d.css):0,d.html?g(d.html):0,d.js?g(d.js):0];
Promise.all(jobs).then(function(a){if(a[0]){var st=document.createElement('style');st.textContent=a[0];document.head.appendChild(st)}
if(a[1])document.body.insertAdjacentHTML('afterbegin',a[1]);
if(a[2]){var sc=document.createElement('script');sc.textContent=a[2];document.body.appendChild(sc)}show()}).catch(function(e){show();console.error(e)})})();
