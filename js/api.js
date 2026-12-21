/* Capa de datos: Supabase (datos reales) o Demo (localStorage). Misma interfaz. */
(function () {
  const cfg = window.APP_CONFIG || {};
  const configured = !!(cfg.SUPABASE_URL && cfg.SUPABASE_KEY && window.supabase);
  const MODE_KEY = 'ne_mode';
  const t5 = (t) => (t ? String(t).slice(0, 5) : null);

  // Deportes de serie (se crean la primera vez)
  const DEFAULT_SPORTS = [
    { nombre: 'CrossFit', color: '#ff3b6b' },
    { nombre: 'Grappling', color: '#3b82f6' },
    { nombre: 'Halterofilia', color: '#f5b700' },
    { nombre: 'Gym', color: '#8b3dff' },
    { nombre: 'Bici', color: '#22c55e' },
    { nombre: 'Correr', color: '#06b6d4' },
    { nombre: 'Otro', color: '#9ca3af' },
  ];
  const cleanWorkout = (w) => ({
    fecha: w.fecha, hora: w.hora || null, deporte_id: w.deporte_id,
    duracion_min: w.duracion_min || null, intensidad: w.intensidad || null,
    distancia_km: w.distancia_km || null, notas: w.notas || null,
    // plantilla_id solo si la app ya conoce los entrenos base (09_plantillas.sql ejecutado)
    ...('plantilla_id' in w ? { plantilla_id: w.plantilla_id || null } : {}),
  });

  // Entrenos base (plantillas). En Supabase se crean con 09_plantillas.sql; aquí, para el modo demo.
  const EMPUJE_1 = [
    { nombre: 'Press banca con barra', series: 4, reps: '6-8', rir: '2', descanso: "2:30-3'" },
    { nombre: 'Press inclinado con mancuernas (banco 30°)', series: 3, reps: '8-10', rir: '1-2', descanso: "2'" },
    { nombre: 'Press hombro en máquina PL090', series: 3, reps: '8-12', rir: '1', descanso: "2'" },
    { nombre: 'Fondos en paralelas', series: 3, reps: '8-12', rir: '1-2', descanso: "2'", nota: 'Con lastre si pasas de 12' },
    { nombre: 'Elevación lateral en polea a una mano', series: 3, reps: '12-15', rir: '0-1', descanso: '', ss: true },
    { nombre: 'Extensión de tríceps sobre la cabeza en polea con cuerda', series: 3, reps: '10-15', rir: '0-1', descanso: "1:15'" },
    { nombre: 'Cruce de poleas de alto a bajo', series: 2, reps: '12-15', rir: '0-1', descanso: "1'" },
  ];
  const TRACCION_1 = [
    { nombre: 'Dominadas pronas', series: 4, reps: '6-10', rir: '1-2', descanso: "2:30'", nota: 'Con lastre si pasas de 10; con banda si no llegas a 6' },
    { nombre: 'Remo en T con apoyo de pecho PL290', series: 3, reps: '8-10', rir: '1-2', descanso: "2'" },
    { nombre: 'Jalón a una mano en polea alta, de rodillas', series: 3, reps: '10-12', rir: '1', descanso: "1:30'", nota: 'Por brazo' },
    { nombre: 'Remo sentado iso-lateral PL300', series: 3, reps: '10-12', rir: '1', descanso: "1:30'" },
    { nombre: 'Face pull en polea con cuerda', series: 3, reps: '12-15', rir: '1', descanso: '', ss: true },
    { nombre: 'Curl inclinado con mancuernas', series: 3, reps: '10-12', rir: '0-1', descanso: "1:15'" },
    { nombre: 'Curl en banco Scott con barra Z', series: 2, reps: '8-12', rir: '0-1', descanso: "1:30'" },
  ];
  const TPL_NOTE = 'Hipertrofia tren superior, ~60 min. Calentamiento 5 min: movilidad de hombro y 2-3 series de aproximación. Progresión: cuando todas las series lleguen al tope de reps con el RIR indicado, sube peso.';
  const cleanTplEx = (e) => {
    const r = { nombre: String(e.nombre || '').trim().slice(0, 160), series: Math.max(1, Math.min(20, Math.round(+e.series) || 1)) };
    ['reps', 'rir', 'descanso', 'nota'].forEach((k) => { const v = String(e[k] == null ? '' : e[k]).trim().slice(0, k === 'nota' ? 200 : 20); if (v) r[k] = v; });
    if (e.ejercicio_id) r.ejercicio_id = e.ejercicio_id;
    if (e.ss) r.ss = true;
    return r;
  };
  const cleanTemplate = (t) => ({ nombre: String(t.nombre || '').trim().slice(0, 60), deporte_id: t.deporte_id || null,
    ejercicios: (t.ejercicios || []).filter((e) => e.nombre && String(e.nombre).trim()).map(cleanTplEx), notas: (t.notas || '').trim().slice(0, 2000) || null, activo: t.activo !== false });

  const MFIELDS = ['peso_kg', 'grasa_pct', 'cintura_cm', 'cadera_cm', 'pecho_cm', 'brazo_cm', 'muslo_cm'];
  const numify = (m) => { MFIELDS.forEach((k) => { if (m[k] != null) m[k] = +m[k]; }); return m; };
  const cleanMeasure = (m) => { const r = { fecha: m.fecha, nota: m.nota || null }; MFIELDS.forEach((k) => (r[k] = m[k] || null)); return r; };

  const numC = (c) => Object.assign(c, { objetivo: c.objetivo == null ? null : +c.objetivo });
  const cleanChallenge = (c) => ({ nombre: c.nombre, unidad: c.unidad || 'reps', mejor: c.mejor === 'menos' ? 'menos' : 'mas', objetivo: c.objetivo || null, color: c.color || '#b026ff', activo: c.activo !== false });

  const cleanExercise = (e) => ({
    nombre: String(e.nombre || '').trim().slice(0, 160), categorias: e.categorias || [], tags: (e.tags || []).map((t) => String(t).toLowerCase()),
    video: e.video && /^https:\/\//.test(e.video) ? e.video : null, mono: !!e.mono, fuente: e.fuente || null,
    fase: e.fase || null, nivel: e.nivel || null, series: e.series || null, descripcion: e.descripcion || null, tips: e.tips || null, ejecucion: e.ejecucion || null,
    favorito: !!e.favorito, notas: e.notas || null,
  });

  const numS = (x) => Object.assign(x, { kg: x.kg == null ? null : +x.kg, rpe: x.rpe == null ? null : +x.rpe });
  const cleanSet = (entrenoId, x) => ({ entreno_id: entrenoId, ejercicio_id: x.ejercicio_id || null, ejercicio_nombre: x.ejercicio_nombre, orden: x.orden || 0, serie: x.serie || 1,
    kg: x.kg == null || x.kg === '' ? null : x.kg, reps: x.reps == null || x.reps === '' ? null : x.reps, rpe: x.rpe == null || x.rpe === '' ? null : x.rpe, nota: x.nota || null });

  const cleanEval = (e) => {
    const datos = {};
    Object.keys(e.datos || {}).forEach((k) => { const v = e.datos[k]; if (v !== '' && v != null && (typeof v === 'number' ? isFinite(v) : String(v).length <= 200)) datos[k] = v; });
    return { fecha: e.fecha, numero: e.numero ? +e.numero : null, profesional: (e.profesional || '').trim() || null, datos, nota: (e.nota || '').trim() || null };
  };

  const cleanPhoto = (p) => ({ fecha: p.fecha, tipo: p.tipo || 'progreso', nota: (p.nota || '').trim() || null });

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
      async uid() { const u = await this.user(); if (!u) throw new Error('Sin sesión'); return u.id; },
      async signIn(email, password) {
        const { error } = await sb.auth.signInWithPassword({ email, password });
        if (error) throw new Error(/invalid/i.test(error.message) ? 'Email o contraseña incorrectos' : error.message);
      },
      async signOut() { await sb.auth.signOut(); },
      async getProfile() {
        const u = await this.user(); if (!u) return null;
        const row = ok(await sb.from('perfil').select('*').eq('user_id', u.id).maybeSingle());
        return row || { user_id: u.id, nombre: '', email: u.email, nutricion: false, tema: 'lila' };
      },
      async saveProfile(p) {
        const u = await this.user();
        const row = { user_id: u.id, nombre: p.nombre || null, altura_cm: p.altura_cm || null, fecha_nacimiento: p.fecha_nacimiento || null, objetivo: p.objetivo || null };
        return ok(await sb.from('perfil').upsert(row).select().single());
      },
      async saveTheme(tema) {
        const u = await this.user();
        return ok(await sb.from('perfil').upsert({ user_id: u.id, tema }).select().single());
      },
      // Deportes
      async sports() {
        const me = await this.uid();
        let list = ok(await sb.from('deportes').select('*').eq('user_id', me).order('orden').order('created_at'));
        if (!list.length) list = ok(await sb.from('deportes').insert(DEFAULT_SPORTS.map((s, i) => Object.assign({ orden: i }, s))).select().order('orden'));
        return list;
      },
      async saveSport(s) {
        const row = { nombre: s.nombre, color: s.color, orden: s.orden || 0, activo: s.activo !== false };
        return s.id ? ok(await sb.from('deportes').update(row).eq('id', s.id).select().single()) : ok(await sb.from('deportes').insert(row).select().single());
      },
      async deleteSport(id) {
        const { error } = await sb.from('deportes').delete().eq('id', id);
        if (error) throw new Error(/foreign key|violates/i.test(error.message) ? 'Tiene entrenos apuntados: desactívalo en vez de borrarlo' : error.message);
      },
      // Entrenos
      async workouts(from, to) {
        const me = await this.uid();
        return ok(await sb.from('entrenos').select('*').eq('user_id', me).gte('fecha', from).lte('fecha', to).order('fecha').order('hora', { nullsFirst: true }))
          .map((w) => Object.assign(w, { hora: t5(w.hora) }));
      },
      // Compartir (12_compartir.sql). Si aún no está ejecutado, todo esto devuelve vacío.
      async partners() {
        const { data, error } = await sb.rpc('companeros');
        return error ? [] : data || [];
      },
      async shareWith(email) { ok(await sb.rpc('compartir_con', { p_email: email })); },
      async stopSharing(viewer) { ok(await sb.from('compartir').delete().eq('owner', await this.uid()).eq('viewer', viewer)); },
      // Entrenos de otros que te los comparten, con su deporte (solo lectura)
      async sharedWorkouts(from, to) {
        const me = await this.uid();
        const { data, error } = await sb.from('entrenos').select('id, user_id, fecha, hora, duracion_min, intensidad, distancia_km, notas, deportes(nombre, color)')
          .neq('user_id', me).gte('fecha', from).lte('fecha', to).order('fecha').order('hora', { nullsFirst: true });
        if (error) return [];
        return data.map((w) => Object.assign(w, { hora: t5(w.hora), deporte: w.deportes || { nombre: 'Entreno', color: '#888888' } }));
      },
      async saveWorkout(w) {
        const row = cleanWorkout(w);
        return w.id ? ok(await sb.from('entrenos').update(row).eq('id', w.id).select().single()) : ok(await sb.from('entrenos').insert(row).select().single());
      },
      async deleteWorkout(id) { ok(await sb.from('entrenos').delete().eq('id', id)); },
      // Entrenos base (plantillas)
      async templates() { return ok(await sb.from('plantillas').select('*').order('created_at')); },
      async saveTemplate(t) {
        const row = cleanTemplate(t);
        return t.id ? ok(await sb.from('plantillas').update(row).eq('id', t.id).select().single()) : ok(await sb.from('plantillas').insert(row).select().single());
      },
      async deleteTemplate(id) { ok(await sb.from('plantillas').delete().eq('id', id)); },
      // Peso, grasa y medidas
      async measures() { return ok(await sb.from('medidas').select('*').order('fecha')).map(numify); },
      async saveMeasure(m) {
        const u = await this.user();
        const row = Object.assign({ user_id: u.id }, cleanMeasure(m));
        if (m.id) return ok(await sb.from('medidas').update(row).eq('id', m.id).select().single());
        return ok(await sb.from('medidas').upsert(row, { onConflict: 'user_id,fecha' }).select().single());
      },
      async deleteMeasure(id) { ok(await sb.from('medidas').delete().eq('id', id)); },
      // Evaluaciones antropométricas del nutricionista
      async evaluations() { return ok(await sb.from('evaluaciones').select('*').order('fecha')); },
      async saveEvaluation(e) {
        const row = cleanEval(e);
        if (e.id) return ok(await sb.from('evaluaciones').update(row).eq('id', e.id).select().single());
        return ok(await sb.from('evaluaciones').upsert(row, { onConflict: 'user_id,fecha' }).select().single());
      },
      async deleteEvaluation(id) { ok(await sb.from('evaluaciones').delete().eq('id', id)); },
      // Menús guardados (uno por día)
      async getMenu(fecha) { return ok(await sb.from('menus').select('*').eq('fecha', fecha).maybeSingle()); },
      async saveMenu(m) { return ok(await sb.from('menus').upsert({ fecha: m.fecha, datos: m.datos, resumen: m.resumen, completo: !!m.completo }, { onConflict: 'user_id,fecha' }).select().single()); },
      // Librería de menús por comida
      async libMenus() { return ok(await sb.from('menus_guardados').select('*').order('comida').order('created_at')); },
      async saveLibMenu(m) {
        const row = { comida: m.comida, nombre: String(m.nombre || '').slice(0, 80), items: m.items };
        return m.id ? ok(await sb.from('menus_guardados').update(row).eq('id', m.id).select().single()) : ok(await sb.from('menus_guardados').insert(row).select().single());
      },
      async deleteLibMenu(id) { ok(await sb.from('menus_guardados').delete().eq('id', id)); },
      // Fotos (bucket privado; se ven con enlaces firmados que caducan en 1 h)
      async photos() {
        const rows = ok(await sb.from('fotos').select('*').order('fecha', { ascending: false }).order('created_at', { ascending: false }));
        if (!rows.length) return [];
        const { data, error } = await sb.storage.from('fotos').createSignedUrls(rows.map((r) => r.path), 3600);
        if (error) throw new Error(error.message);
        return rows.map((r, i) => Object.assign(r, { url: data[i] && data[i].signedUrl }));
      },
      async addPhoto(meta, blob) {
        const u = await this.user();
        const path = u.id + '/' + (crypto.randomUUID ? crypto.randomUUID() : Date.now() + '-' + Math.random().toString(36).slice(2)) + '.jpg';
        const up = await sb.storage.from('fotos').upload(path, blob, { contentType: 'image/jpeg', upsert: false });
        if (up.error) throw new Error(up.error.message);
        try { return ok(await sb.from('fotos').insert(Object.assign(cleanPhoto(meta), { path })).select().single()); }
        catch (e) { await sb.storage.from('fotos').remove([path]); throw e; }
      },
      async savePhoto(p) { return ok(await sb.from('fotos').update(cleanPhoto(p)).eq('id', p.id).select().single()); },
      async deletePhoto(p) {
        const r = await sb.storage.from('fotos').remove([p.path]); if (r.error) throw new Error(r.error.message);
        ok(await sb.from('fotos').delete().eq('id', p.id));
      },
      // Retos
      async challenges() { return ok(await sb.from('retos').select('*').order('created_at')).map(numC); },
      async saveChallenge(c) {
        const row = cleanChallenge(c);
        return c.id ? ok(await sb.from('retos').update(row).eq('id', c.id).select().single()) : ok(await sb.from('retos').insert(row).select().single());
      },
      async deleteChallenge(id) { ok(await sb.from('retos').delete().eq('id', id)); },
      async challengeLogs(opts) {
        let q = sb.from('retos_registros').select('*').order('fecha');
        if (opts.reto_id) q = q.eq('reto_id', opts.reto_id);
        if (opts.from) q = q.gte('fecha', opts.from);
        if (opts.to) q = q.lte('fecha', opts.to);
        return ok(await q).map((l) => Object.assign(l, { valor: +l.valor }));
      },
      async saveLog(l) {
        const row = { reto_id: l.reto_id, fecha: l.fecha, valor: l.valor, nota: l.nota || null };
        if (l.id) return ok(await sb.from('retos_registros').update(row).eq('id', l.id).select().single());
        return ok(await sb.from('retos_registros').upsert(row, { onConflict: 'reto_id,fecha' }).select().single());
      },
      async deleteLog(id) { ok(await sb.from('retos_registros').delete().eq('id', id)); },
      // Biblioteca de ejercicios
      async exercises() {
        const all = []; const page = 1000;
        for (let i = 0; ; i += page) {
          const rows = ok(await sb.from('ejercicios').select('*').order('nombre').range(i, i + page - 1));
          all.push(...rows); if (rows.length < page) break;
        }
        return all;
      },
      async saveExercise(e) {
        const row = cleanExercise(e);
        return e.id ? ok(await sb.from('ejercicios').update(row).eq('id', e.id).select().single()) : ok(await sb.from('ejercicios').insert(row).select().single());
      },
      async deleteExercise(id) { ok(await sb.from('ejercicios').delete().eq('id', id)); },
      // Series de los entrenos
      async setsFor(ids) {
        if (!ids.length) return [];
        return ok(await sb.from('entreno_series').select('*').in('entreno_id', ids).order('orden').order('serie')).map(numS);
      },
      async replaceSets(entrenoId, sets) {
        ok(await sb.from('entreno_series').delete().eq('entreno_id', entrenoId));
        if (sets.length) ok(await sb.from('entreno_series').insert(sets.map((x) => cleanSet(entrenoId, x))));
      },
      // Última vez que hiciste un ejercicio (antes de una fecha)
      async lastSets(ejercicioId, nombre, beforeDate) {
        let q = sb.from('entreno_series').select('*, entrenos!inner(fecha)').lt('entrenos.fecha', beforeDate).or('kg.not.is.null,reps.not.is.null').order('created_at', { ascending: false }).limit(60);
        q = ejercicioId ? q.eq('ejercicio_id', ejercicioId) : q.eq('ejercicio_nombre', nombre);
        const rows = ok(await q).map(numS);
        if (!rows.length) return null;
        const last = rows.reduce((a, r) => (r.entrenos.fecha > a ? r.entrenos.fecha : a), '');
        const eid = rows.find((r) => r.entrenos.fecha === last).entreno_id;
        return { fecha: last, sets: rows.filter((r) => r.entreno_id === eid).sort((a, b) => a.serie - b.serie) };
      },
      // Importa en bloques; los que ya existen (mismo nombre) no se tocan
      async importExercises(list, onProgress) {
        const u = await this.user(); let done = 0;
        for (let i = 0; i < list.length; i += 300) {
          const chunk = list.slice(i, i + 300).map((e) => Object.assign({ user_id: u.id }, cleanExercise(e)));
          const { error } = await sb.from('ejercicios').upsert(chunk, { onConflict: 'user_id,nombre', ignoreDuplicates: true });
          if (error) throw new Error(error.message);
          done += chunk.length; if (onProgress) onProgress(done, list.length);
        }
      },
    };
  }

  // ---------------------------------------------------------------- DEMO
  function demoApi() {
    const KEY = 'ne_demo_data';
    const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } };
    const save = () => localStorage.setItem(KEY, JSON.stringify(d));
    const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);
    const iso = (dt) => dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');
    let d = load();
    if (!d) d = { perfil: { user_id: 'demo', nombre: 'Álex (demo)', altura_cm: 178, fecha_nacimiento: '1995-05-10', objetivo: 'ganar' } };
    if (!d.deportes) {
      d.deportes = DEFAULT_SPORTS.map((s, i) => Object.assign({ id: uid(), orden: i, activo: true }, s));
      // Unos entrenos de ejemplo en la semana actual
      const now = new Date(); const mon = new Date(now); mon.setDate(now.getDate() - ((now.getDay() + 6) % 7));
      const day = (n) => { const x = new Date(mon); x.setDate(mon.getDate() + n); return iso(x); };
      const sp = (name) => d.deportes.find((s) => s.nombre === name).id;
      d.entrenos = [
        { fecha: day(0), hora: '07:30', deporte_id: sp('CrossFit'), duracion_min: 60, intensidad: 8, notas: 'WOD + fuerza' },
        { fecha: day(1), hora: '19:00', deporte_id: sp('Grappling'), duracion_min: 90, intensidad: 7 },
        { fecha: day(2), hora: '08:00', deporte_id: sp('Correr'), duracion_min: 35, intensidad: 6, distancia_km: 6.2 },
        { fecha: day(2), hora: '19:30', deporte_id: sp('Halterofilia'), duracion_min: 75, intensidad: 8 },
        { fecha: day(4), hora: '18:00', deporte_id: sp('Gym'), duracion_min: 60, intensidad: 7 },
        { fecha: day(5), hora: '10:00', deporte_id: sp('Bici'), duracion_min: 120, intensidad: 5, distancia_km: 48 },
      ].map((w) => Object.assign({ id: uid() }, w));
    }
    if (!d.medidas) {
      // 4 meses de pesajes de ejemplo, uno por semana
      d.medidas = []; const now = new Date();
      for (let i = 17; i >= 0; i--) {
        const x = new Date(now); x.setDate(now.getDate() - i * 7);
        const t = 17 - i;
        d.medidas.push({ id: uid(), fecha: iso(x), peso_kg: Math.round((82.4 - t * 0.22 + Math.sin(t * 1.7) * 0.4) * 10) / 10,
          grasa_pct: Math.round((19.5 - t * 0.16 + Math.cos(t * 1.3) * 0.3) * 10) / 10, cintura_cm: t % 4 === 0 ? Math.round((86 - t * 0.2) * 10) / 10 : null });
      }
    }
    if (!d.ejercicios) {
      // Unos ejercicios genéricos de ejemplo (la biblioteca real se importa desde Ajustes)
      const E = (nombre, categorias, tags, extra) => Object.assign({ id: uid(), nombre, categorias, tags, video: null, mono: false, fuente: 'Demo', favorito: false }, extra || {});
      d.ejercicios = [
        E('Sentadilla con barra', ['Dominante rodilla'], ['barra', 'cuadriceps', 'rodilla', 'sentadilla']),
        E('Peso muerto rumano', ['Dominante cadera'], ['barra', 'cadera', 'isquios', 'pesomuerto'], { favorito: true }),
        E('Press banca', ['Empujes'], ['barra', 'pecho', 'press']),
        E('Dominadas', ['Tracciones'], ['dominada', 'espalda']),
        E('Plancha frontal', ['Abdomen'], ['core', 'isometrico']),
        E('Curl de bíceps con mancuernas', ['Brazo', 'Monoarticulares'], ['biceps', 'mancuerna', 'monoarticular'], { mono: true }),
        E('Elevación de talones a una pierna', ['Tobillo / pie'], ['gemelos', 'tobillo', 'unilateral']),
        E('Movilidad de tobillo en pared', ['Movilidad'], ['movilidad', 'tobillo']),
        E('Pogo jumps', ['Pliometría'], ['n1', 'pliometria', 'salto', 'tobillo'], { fase: 'Tobillo', nivel: 1, series: '3-4 series de 10-15 s, descanso 30-60 s', descripcion: 'Rebotes rápidos con rodillas casi fijas.' }),
        E('Box jump', ['Pliometría'], ['cajon', 'cea', 'explosivo', 'n1', 'pliometria', 'salto'], { fase: 'CEA', nivel: 1 }),
        E('Zancada búlgara', ['Dominante rodilla'], ['cuadriceps', 'mancuerna', 'rodilla', 'unilateral', 'zancada']),
        E('Face pull en polea', ['Hombro'], ['hombro', 'polea', 'espalda']),
      ];
    }
    if (!d.series) {
      d.series = [];
      const gym = d.entrenos.filter((w) => { const s = d.deportes.find((x) => x.id === w.deporte_id); return s && (s.nombre === 'Gym' || s.nombre === 'Halterofilia'); });
      const ex = (n) => d.ejercicios.find((e) => e.nombre === n);
      gym.forEach((w, wi) => [['Sentadilla con barra', 80 + wi * 5, 5], ['Peso muerto rumano', 70 + wi * 5, 8]].forEach(([n, kg, reps], oi) => {
        for (let k = 1; k <= 3; k++) d.series.push({ id: uid(), entreno_id: w.id, ejercicio_id: ex(n) && ex(n).id, ejercicio_nombre: n, orden: oi, serie: k, kg, reps, rpe: k === 3 ? 1 : 2 });
      }));
    }
    if (!d.retos) {
      const rid = uid(); d.retos = [{ id: rid, nombre: 'Flexiones', unidad: 'reps', mejor: 'mas', objetivo: 50, color: '#b026ff', activo: true }];
      d.logs = []; const now = new Date();
      for (let i = 40; i >= 0; i--) {
        if (i % 3 === 1) continue;
        const x = new Date(now); x.setDate(now.getDate() - i);
        d.logs.push({ id: uid(), reto_id: rid, fecha: iso(x), valor: Math.round(28 + (40 - i) * 0.45 + Math.sin(i) * 2) });
      }
    }
    if (!d.plantillas) {
      const gym = d.deportes.find((x) => x.nombre === 'Gym');
      d.plantillas = [['Empuje 1', EMPUJE_1], ['Tracción 1', TRACCION_1]].map(([nombre, ej]) => Object.assign({ id: uid() }, cleanTemplate({ nombre, deporte_id: gym && gym.id, ejercicios: ej, notas: TPL_NOTE })));
    }
    save();
    return {
      demo: true,
      configured,
      async user() { return { id: 'demo', email: 'demo@demo' }; },
      async signIn() {},
      async signOut() { localStorage.removeItem(MODE_KEY); },
      async getProfile() { return Object.assign({ email: 'demo@demo', nutricion: true, tema: 'lila' }, d.perfil); },
      async saveProfile(p) { d.perfil = Object.assign({}, d.perfil, p); save(); return d.perfil; },
      async saveTheme(tema) { d.perfil = Object.assign({}, d.perfil, { tema }); save(); return d.perfil; },
      // Compartir: en demo hay un compañero de ejemplo con unos entrenos fijos
      async partners() { return d.noShare ? [] : [{ user_id: 'amigo', nombre: 'Amigo (demo)', tema: d.perfil.tema === 'verde' ? 'lila' : 'verde', yo_comparto: true, me_comparte: true }]; },
      async shareWith() { throw new Error('En modo demo no se puede compartir'); },
      async stopSharing() { d.noShare = true; save(); },
      async sharedWorkouts(from, to) {
        if (d.noShare) return [];
        const out = [], m = new Date(); m.setDate(m.getDate() - ((m.getDay() + 6) % 7) - 28);
        const kinds = [['CrossFit', '#ff3b6b', 60, '19:00'], ['Correr', '#06b6d4', 40, '08:00'], ['Gym', '#8b3dff', 75, '18:30']];
        for (let i = 0; i < 70; i++) {
          if (![0, 2, 4, 5].includes(i % 7)) continue;
          const x = new Date(m); x.setDate(m.getDate() + i); const f = iso(x); if (f < from || f > to || f > iso(new Date())) continue;
          const k = kinds[i % 3];
          out.push({ id: 'amigo-' + f, user_id: 'amigo', fecha: f, hora: k[3], duracion_min: k[2], intensidad: 7, distancia_km: k[0] === 'Correr' ? 8 : null, notas: null, deporte: { nombre: k[0], color: k[1] } });
        }
        return out;
      },
      async sports() { return d.deportes.slice().sort((a, b) => a.orden - b.orden); },
      async saveSport(s) {
        if (s.id) { const x = d.deportes.find((y) => y.id === s.id); Object.assign(x, s); save(); return x; }
        const x = Object.assign({ id: uid(), activo: true }, s); d.deportes.push(x); save(); return x;
      },
      async deleteSport(id) {
        if (d.entrenos.some((w) => w.deporte_id === id)) throw new Error('Tiene entrenos apuntados: desactívalo en vez de borrarlo');
        d.deportes = d.deportes.filter((s) => s.id !== id); save();
      },
      async workouts(from, to) {
        return d.entrenos.filter((w) => w.fecha >= from && w.fecha <= to)
          .sort((a, b) => (a.fecha + (a.hora || '')).localeCompare(b.fecha + (b.hora || ''))).map((w) => Object.assign({}, w));
      },
      async saveWorkout(w) {
        const row = cleanWorkout(w);
        if (w.id) { const x = d.entrenos.find((y) => y.id === w.id); Object.assign(x, row); save(); return x; }
        const x = Object.assign({ id: uid() }, row); d.entrenos.push(x); save(); return x;
      },
      async deleteWorkout(id) { d.entrenos = d.entrenos.filter((w) => w.id !== id); save(); },
      async templates() { return d.plantillas.map((t) => JSON.parse(JSON.stringify(t))); },
      async saveTemplate(t) {
        const row = cleanTemplate(t);
        if (t.id) { const x = d.plantillas.find((y) => y.id === t.id); Object.assign(x, row); save(); return x; }
        const x = Object.assign({ id: uid() }, row); d.plantillas.push(x); save(); return x;
      },
      async deleteTemplate(id) { d.plantillas = d.plantillas.filter((t) => t.id !== id); d.entrenos.forEach((w) => { if (w.plantilla_id === id) w.plantilla_id = null; }); save(); },
      async measures() { return d.medidas.slice().sort((a, b) => a.fecha.localeCompare(b.fecha)).map((m) => Object.assign({}, m)); },
      async saveMeasure(m) {
        const row = cleanMeasure(m);
        const x = d.medidas.find((y) => (m.id && y.id === m.id) || (!m.id && y.fecha === row.fecha));
        if (x) Object.assign(x, row); else d.medidas.push(Object.assign({ id: uid() }, row));
        save(); return row;
      },
      async deleteMeasure(id) { d.medidas = d.medidas.filter((m) => m.id !== id); save(); },
      async evaluations() { return (d.evaluaciones || []).slice().sort((a, b) => a.fecha.localeCompare(b.fecha)).map((x) => JSON.parse(JSON.stringify(x))); },
      async saveEvaluation(e) {
        d.evaluaciones = d.evaluaciones || []; const row = cleanEval(e);
        const x = d.evaluaciones.find((y) => (e.id && y.id === e.id) || (!e.id && y.fecha === row.fecha));
        if (x) Object.assign(x, row); else d.evaluaciones.push(Object.assign({ id: uid() }, row));
        save(); return row;
      },
      async deleteEvaluation(id) { d.evaluaciones = (d.evaluaciones || []).filter((x) => x.id !== id); save(); },
      async getMenu(fecha) { return (d.menus || {})[fecha] || null; },
      async saveMenu(m) { d.menus = d.menus || {}; d.menus[m.fecha] = Object.assign({}, m); save(); return m; },
      async libMenus() { return JSON.parse(JSON.stringify(d.lib || [])); },
      async saveLibMenu(m) { d.lib = d.lib || []; const row = { comida: m.comida, nombre: m.nombre, items: m.items };
        if (m.id) { Object.assign(d.lib.find((x) => x.id === m.id), row); } else d.lib.push(Object.assign({ id: uid(), created_at: new Date().toISOString() }, row));
        save(); return row; },
      async deleteLibMenu(id) { d.lib = (d.lib || []).filter((x) => x.id !== id); save(); },
      async photos() { return (d.fotos || []).slice().sort((a, b) => b.fecha.localeCompare(a.fecha) || b.created_at.localeCompare(a.created_at)).map((x) => Object.assign({}, x)); },
      async addPhoto(meta, blob) {
        // En demo la foto se guarda reducida en este navegador
        const url = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(blob); });
        const x = Object.assign({ id: uid(), path: 'demo/' + uid() + '.jpg', url, created_at: new Date().toISOString() }, cleanPhoto(meta));
        d.fotos = d.fotos || []; d.fotos.push(x);
        try { save(); } catch (e) { d.fotos.pop(); throw new Error('En modo demo no caben más fotos en este navegador. Borra alguna.'); }
        return x;
      },
      async savePhoto(p) { const x = d.fotos.find((y) => y.id === p.id); Object.assign(x, cleanPhoto(p)); save(); return x; },
      async deletePhoto(p) { d.fotos = d.fotos.filter((x) => x.id !== p.id); save(); },
      async challenges() { return d.retos.map((c) => Object.assign({}, c)); },
      async saveChallenge(c) {
        const row = cleanChallenge(c);
        if (c.id) { const x = d.retos.find((y) => y.id === c.id); Object.assign(x, row); save(); return x; }
        const x = Object.assign({ id: uid() }, row); d.retos.push(x); save(); return x;
      },
      async deleteChallenge(id) { d.retos = d.retos.filter((c) => c.id !== id); d.logs = d.logs.filter((l) => l.reto_id !== id); save(); },
      async challengeLogs(o) {
        return d.logs.filter((l) => (!o.reto_id || l.reto_id === o.reto_id) && (!o.from || l.fecha >= o.from) && (!o.to || l.fecha <= o.to))
          .sort((a, b) => a.fecha.localeCompare(b.fecha)).map((l) => Object.assign({}, l));
      },
      async saveLog(l) {
        const row = { reto_id: l.reto_id, fecha: l.fecha, valor: l.valor, nota: l.nota || null };
        const x = d.logs.find((y) => (l.id && y.id === l.id) || (!l.id && y.reto_id === l.reto_id && y.fecha === l.fecha));
        if (x) Object.assign(x, row); else d.logs.push(Object.assign({ id: uid() }, row));
        save(); return row;
      },
      async deleteLog(id) { d.logs = d.logs.filter((l) => l.id !== id); save(); },
      async exercises() { return d.ejercicios.slice().sort((a, b) => a.nombre.localeCompare(b.nombre)).map((e) => Object.assign({}, e)); },
      async saveExercise(e) {
        const row = cleanExercise(e);
        if (e.id) { const x = d.ejercicios.find((y) => y.id === e.id); Object.assign(x, row); save(); return x; }
        const x = Object.assign({ id: uid() }, row); d.ejercicios.push(x); save(); return x;
      },
      async deleteExercise(id) { d.ejercicios = d.ejercicios.filter((e) => e.id !== id); save(); },
      async setsFor(ids) { return d.series.filter((x) => ids.includes(x.entreno_id)).sort((a, b) => a.orden - b.orden || a.serie - b.serie).map((x) => Object.assign({}, x)); },
      async replaceSets(entrenoId, sets) { d.series = d.series.filter((x) => x.entreno_id !== entrenoId).concat(sets.map((x) => Object.assign({ id: uid() }, cleanSet(entrenoId, x)))); save(); },
      async lastSets(ejercicioId, nombre, beforeDate) {
        const fechaOf = (eid) => (d.entrenos.find((w) => w.id === eid) || {}).fecha;
        const rows = d.series.filter((x) => (ejercicioId ? x.ejercicio_id === ejercicioId : x.ejercicio_nombre === nombre) && (x.kg != null || x.reps != null) && (fechaOf(x.entreno_id) || '9') < beforeDate);
        if (!rows.length) return null;
        const last = rows.reduce((a, r) => (fechaOf(r.entreno_id) > a ? fechaOf(r.entreno_id) : a), '');
        const eid = rows.find((r) => fechaOf(r.entreno_id) === last).entreno_id;
        return { fecha: last, sets: rows.filter((r) => r.entreno_id === eid).sort((a, b) => a.serie - b.serie) };
      },
      async importExercises(list, onProgress) {
        const names = new Set(d.ejercicios.map((e) => e.nombre));
        list.forEach((e) => { if (!names.has(e.nombre)) { d.ejercicios.push(Object.assign({ id: uid() }, cleanExercise(e))); names.add(e.nombre); } });
        try { save(); } catch (err) { throw new Error('No cabe en el almacenamiento del navegador'); }
        if (onProgress) onProgress(list.length, list.length);
      },
      reset() { localStorage.removeItem(KEY); },
    };
  }

  const wantDemo = !configured || localStorage.getItem(MODE_KEY) === 'demo';
  window.API = wantDemo ? demoApi() : supabaseApi();
  window.API.enterDemo = () => { localStorage.setItem(MODE_KEY, 'demo'); location.reload(); };
  window.API.exitDemo = () => { localStorage.removeItem(MODE_KEY); location.reload(); };
})();
