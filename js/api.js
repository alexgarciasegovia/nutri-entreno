/* Capa de datos: Supabase (datos reales) o Demo (localStorage). Misma interfaz. */
(function () {
  const cfg = window.APP_CONFIG || {};
  const configured = !!(cfg.SUPABASE_URL && cfg.SUPABASE_KEY && window.supabase);
  const MODE_KEY = 'ne_mode';

  // ---------------------------------------------------------------- SUPABASE
  function supabaseApi() {
    // persistSession: la sesión queda guardada en el móvil y se renueva sola
    const sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, storageKey: 'ne_auth' },
    });
    const ok = ({ data, error }) => { if (error) throw new Error(error.message); return data; };
    return {
      demo: false,
      configured: true,
      async user() { const { data } = await sb.auth.getSession(); return data.session ? data.session.user : null; },
      async signIn(email, password) {
        const { error } = await sb.auth.signInWithPassword({ email, password });
        if (error) throw new Error(/invalid/i.test(error.message) ? 'Email o contraseña incorrectos' : error.message);
      },
      async signOut() { await sb.auth.signOut(); },
      async getProfile() {
        const u = await this.user(); if (!u) return null;
        const row = ok(await sb.from('perfil').select('*').eq('user_id', u.id).maybeSingle());
        return row || { user_id: u.id, nombre: '', email: u.email };
      },
      async saveProfile(p) {
        const u = await this.user();
        const row = { user_id: u.id, nombre: p.nombre || null, altura_cm: p.altura_cm || null, fecha_nacimiento: p.fecha_nacimiento || null, objetivo: p.objetivo || null };
        return ok(await sb.from('perfil').upsert(row).select().single());
      },
    };
  }

  // ---------------------------------------------------------------- DEMO
  function demoApi() {
    const KEY = 'ne_demo_data';
    const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } };
    const save = (d) => localStorage.setItem(KEY, JSON.stringify(d));
    let d = load();
    if (!d) { d = { perfil: { user_id: 'demo', nombre: 'Álex (demo)', altura_cm: 178, fecha_nacimiento: '1995-05-10', objetivo: 'ganar' } }; save(d); }
    return {
      demo: true,
      configured,
      async user() { return { id: 'demo', email: 'demo@demo' }; },
      async signIn() {},
      async signOut() { localStorage.removeItem(MODE_KEY); },
      async getProfile() { return Object.assign({ email: 'demo@demo' }, d.perfil); },
      async saveProfile(p) { d.perfil = Object.assign({}, d.perfil, p); save(d); return d.perfil; },
      reset() { localStorage.removeItem(KEY); },
    };
  }

  const wantDemo = !configured || localStorage.getItem(MODE_KEY) === 'demo';
  window.API = wantDemo ? demoApi() : supabaseApi();
  window.API.enterDemo = () => { localStorage.setItem(MODE_KEY, 'demo'); location.reload(); };
  window.API.exitDemo = () => { localStorage.removeItem(MODE_KEY); location.reload(); };
})();
