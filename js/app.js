/* Nutri Entreno · fase 1: base, login, PIN local, pestañas, perfil y ajustes */
(function () {
  const VERSION = '2.0 · fase 2';
  const $app = document.getElementById('app');
  const $sheet = document.getElementById('sheet-root');
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const on = (root, sel, ev, fn) => root.querySelectorAll(sel).forEach((el) => el.addEventListener(ev, () => fn(el)));

  // ---------------------------------------------------------------- ICONOS
  const I = {
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="17" rx="3"/><path d="M8 2v4M16 2v4M3 10h18"/></svg>',
    reto: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/></svg>',
    bib: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5z"/><path d="M4 19a2 2 0 0 1 2-2h13M9 7h6"/></svg>',
    perfil: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
    ajustes: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
    chev: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 6l6 6-6 6"/></svg>',
  };
  const LOGO = '<img class="logo" src="assets/icon-192.png" alt="">';
  const TABS = [
    { id: 'calendario', label: 'Calendario', ic: I.cal },
    { id: 'retos', label: 'Retos', ic: I.reto },
    { id: 'biblioteca', label: 'Biblioteca', ic: I.bib },
    { id: 'perfil', label: 'Perfil', ic: I.perfil },
    { id: 'ajustes', label: 'Ajustes', ic: I.ajustes },
  ];

  // ---------------------------------------------------------------- UTILIDADES UI
  let toastT;
  function toast(msg, err) {
    const t = document.getElementById('toast'); t.textContent = msg; t.className = 'toast show' + (err ? ' err' : '');
    clearTimeout(toastT); toastT = setTimeout(() => (t.className = 'toast'), 2600);
  }
  const fail = (e) => toast((e && e.message) || 'Algo ha fallado', true);
  function sheet(html, setup) {
    $sheet.innerHTML = `<div class="sheet-back"><div class="sheet">${html}</div></div>`;
    const back = $sheet.firstChild; back.addEventListener('click', (e) => { if (e.target === back) closeSheet(); });
    if (setup) setup(back.firstChild);
  }
  const closeSheet = () => ($sheet.innerHTML = '');

  // ---------------------------------------------------------------- PIN LOCAL
  // El PIN solo bloquea la app en este dispositivo. Se guarda como hash, nunca en claro.
  const PIN_KEY = 'ne_pin', LOCK_AFTER_MS = 5 * 60 * 1000;
  let unlocked = false, hiddenAt = 0;
  async function sha(text) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  const pinData = () => { try { return JSON.parse(localStorage.getItem(PIN_KEY)); } catch (e) { return null; } };
  async function setPin(pin) { const salt = crypto.getRandomValues(new Uint32Array(4)).join('-'); localStorage.setItem(PIN_KEY, JSON.stringify({ salt, hash: await sha(salt + pin) })); }
  async function checkPin(pin) { const p = pinData(); return !!p && p.hash === (await sha(p.salt + pin)); }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) hiddenAt = Date.now();
    else if (pinData() && unlocked && hiddenAt && Date.now() - hiddenAt > LOCK_AFTER_MS) { unlocked = false; renderLock(); }
  });

  // Teclado numérico reutilizable (bloqueo y crear PIN)
  function keypad(root, len, onDone) {
    let val = '';
    const dots = root.querySelector('.pin-dots');
    const paint = () => (dots.innerHTML = Array.from({ length: len }, (_, i) => `<i class="${i < val.length ? 'on' : ''}"></i>`).join(''));
    paint();
    on(root, '.keypad button', 'click', async (b) => {
      const k = b.dataset.k;
      if (k === 'del') val = val.slice(0, -1); else if (val.length < len) val += k;
      paint();
      if (val.length === len) { const v = val; val = ''; setTimeout(paint, 150); await onDone(v); }
    });
  }
  const KEYPAD = `<div class="pin-dots"></div><div class="keypad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button data-k="${n}">${n}</button>`).join('')}<button class="blank"></button><button data-k="0">0</button><button data-k="del" aria-label="Borrar">⌫</button></div>`;

  // ---------------------------------------------------------------- ARRANQUE
  async function boot() {
    try {
      const u = await API.user();
      if (!u) return renderLogin();
      if (pinData() && !unlocked) return renderLock();
      unlocked = true;
      renderShell();
    } catch (e) { fail(e); renderLogin(); }
  }

  // ---------------------------------------------------------------- LOGIN
  function renderLogin() {
    $app.innerHTML = `<div class="login">
      <img class="logo" src="assets/icon-512.png" alt="">
      <h1>Nutri <span class="neon">Entreno</span></h1>
      <p class="sub">Tu entreno, tus retos y tu progreso</p>
      <form id="f">
        <label class="field"><span>Email</span><input type="email" id="email" autocomplete="username" required></label>
        <label class="field"><span>Contraseña</span><input type="password" id="pw" autocomplete="current-password" required></label>
        <button class="btn primary block" id="go">Entrar</button>
      </form>
      <p class="or">o</p>
      <button class="btn ghost block" id="demo">Probar el modo demo</button>
      <p class="muted small" style="text-align:center;margin-top:18px">Solo existe un usuario. No se pueden crear cuentas nuevas.</p>
    </div>`;
    $app.querySelector('#demo').onclick = () => API.enterDemo();
    $app.querySelector('#f').onsubmit = async (e) => {
      e.preventDefault();
      const b = $app.querySelector('#go'); b.disabled = true; b.textContent = 'Entrando…';
      try { await API.signIn($app.querySelector('#email').value.trim(), $app.querySelector('#pw').value); unlocked = true; boot(); }
      catch (err) { fail(err); b.disabled = false; b.textContent = 'Entrar'; }
    };
  }

  function renderLock() {
    $app.innerHTML = `<div class="login"><img class="logo" src="assets/icon-512.png" alt=""><h1>Introduce tu PIN</h1>${KEYPAD}
      <button class="btn ghost block" id="forgot" style="margin-top:22px">He olvidado el PIN</button></div>`;
    keypad($app, pinData().len || 4, async (v) => {
      if (await checkPin(v)) { unlocked = true; renderShell(); } else toast('PIN incorrecto', true);
    });
    $app.querySelector('#forgot').onclick = () => sheet(`<h2>¿Has olvidado el PIN?</h2>
      <p class="muted">Cierra sesión y vuelve a entrar con tu email y contraseña. El PIN se borrará y podrás crear otro en Ajustes.</p>
      <button class="btn danger block" id="out">Cerrar sesión y quitar el PIN</button>`, (s) => {
      s.querySelector('#out').onclick = async () => { localStorage.removeItem(PIN_KEY); closeSheet(); await API.signOut(); unlocked = false; boot(); };
    });
  }

  // ---------------------------------------------------------------- ESTRUCTURA
  const currentTab = () => { const h = location.hash.slice(1); return TABS.some((t) => t.id === h) ? h : 'calendario'; };
  window.addEventListener('hashchange', () => { if (unlocked && document.querySelector('.tabbar')) renderShell(); });

  function renderShell() {
    const tab = currentTab(), t = TABS.find((x) => x.id === tab);
    $app.innerHTML = `<header class="topbar">${LOGO}<h1>${t.label}</h1>${API.demo ? '<span class="badge">Demo</span>' : ''}</header>
      <main class="main" id="main"></main>
      <nav class="tabbar">${TABS.map((x) => `<button data-t="${x.id}" class="${x.id === tab ? 'on' : ''}">${x.ic}<span>${x.label}</span></button>`).join('')}</nav>`;
    on($app, '.tabbar button', 'click', (b) => { location.hash = b.dataset.t; });
    const main = $app.querySelector('#main');
    ({ calendario: viewCalendar, retos: viewChallenges, biblioteca: viewLibrary, perfil: viewProfile, ajustes: viewSettings })[tab](main);
    window.scrollTo(0, 0);
  }

  const soon = (ic, title, text, fase) => `<div class="empty-state"><div class="ic">${ic}</div><h3 style="color:#fff;margin-bottom:6px">${title}</h3><p style="margin:0 0 10px">${text}</p><span class="badge">Llega en la fase ${fase}</span></div>`;
  const demoBanner = () => API.demo ? `<div class="demo-banner"><b>Modo demo.</b> Los datos de prueba se guardan solo en este navegador y no tocan tus datos reales.</div>` : '';

  function viewChallenges(main) {
    main.innerHTML = demoBanner() + soon(I.reto, 'Retos', 'Por ejemplo, flexiones: apunta cada día cuántas haces y mira tu gráfica de progreso.', 4);
  }
  function viewLibrary(main) {
    main.innerHTML = demoBanner() + soon(I.bib, 'Biblioteca de ejercicios', 'Unos 1.470 ejercicios con vídeo, buscador y hashtags combinables como #tobillo #pliometria.', 5);
  }

  // ---------------------------------------------------------------- FECHAS
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (dt) => dt.getFullYear() + '-' + pad(dt.getMonth() + 1) + '-' + pad(dt.getDate());
  const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const today = () => iso(new Date());
  const addDays = (s, n) => { const x = parse(s); x.setDate(x.getDate() + n); return iso(x); };
  const weekday = (s) => ((parse(s).getDay() + 6) % 7) + 1; // 1 = lunes
  const monday = (s) => addDays(s, 1 - weekday(s));
  const DAYS = ['', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  const DAYS_S = ['', 'L', 'M', 'X', 'J', 'V', 'S', 'D'];
  const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const fmtShort = (s) => { const x = parse(s); return x.getDate() + ' ' + MONTHS[x.getMonth()]; };
  const fmtLong = (s) => DAYS[weekday(s)] + ' ' + fmtShort(s);
  const hm = (min) => { min = Math.round(min || 0); const h = Math.floor(min / 60), m = min % 60; return h ? h + ' h' + (m ? ' ' + m + ' min' : '') : m + ' min'; };

  const hmShort = (min) => { min = Math.round(min || 0); const h = Math.floor(min / 60), m = min % 60; return h ? h + 'h' + (m ? ' ' + m + 'm' : '') : m + 'm'; };

  // ---------------------------------------------------------------- CALENDARIO
  const CAL = { date: today(), range: localStorage.getItem('ne_cal_range') || 'week' };
  let SPORTS = [];
  const sportById = (id) => SPORTS.find((s) => s.id === id) || { nombre: '¿?', color: '#555' };
  const abbr = (n) => n.length <= 4 ? n : n.slice(0, 3);

  async function viewCalendar(main) {
    const range = CAL.range, mon = monday(CAL.date), sun = addDays(mon, 6);
    let list = [];
    try { SPORTS = await API.sports(); list = await API.workouts(mon, sun); } catch (e) { fail(e); }
    const byDay = {}; list.forEach((w) => (byDay[w.fecha] = byDay[w.fecha] || []).push(w));
    const dates = Array.from({ length: 7 }, (_, i) => addDays(mon, i));
    const label = range === 'week' ? `${fmtShort(mon)} – ${fmtShort(sun)}` : fmtLong(CAL.date);
    let body;
    if (range === 'week') {
      body = `<div class="cal-week">${dates.map((d) => `<button class="h ${d === today() ? 'today' : ''} ${d === CAL.date ? 'sel' : ''}" data-day="${d}"><small>${DAYS_S[weekday(d)]}</small>${parse(d).getDate()}</button>`).join('')}
        ${dates.map((d) => `<div class="col" data-add="${d}">${(byDay[d] || []).map((w) => { const s = sportById(w.deporte_id); return `<button class="blk" data-w="${w.id}" style="--c:${esc(s.color)}"><b>${esc(abbr(s.nombre))}</b>${w.duracion_min ? `<span>${w.duracion_min}'</span>` : ''}</button>`; }).join('')}</div>`).join('')}</div>
        ${weekSummary(list)}`;
    } else {
      const day = byDay[CAL.date] || [];
      body = dayChips(dates) + (day.length ? `<div class="wlist">${day.map(workoutCard).join('')}</div>`
        : `<div class="empty-state" style="margin-top:12px">Sin entrenos este día.<br><span class="small">Pulsa «＋ Añadir» para apuntar uno.</span></div>`);
    }
    main.innerHTML = demoBanner() + `
      <div class="toolbar"><div class="seg" id="rng"><button data-r="day" class="${range === 'day' ? 'on' : ''}">Día</button><button data-r="week" class="${range === 'week' ? 'on' : ''}">Semana</button></div>
        <button class="btn sm primary" id="add">＋ Añadir</button></div>
      <div class="weeknav"><button class="icon-btn" data-nav="-1" aria-label="Anterior">‹</button><span class="label">${label}</span><button class="icon-btn" data-nav="1" aria-label="Siguiente">›</button></div>
      ${CAL.date !== today() ? '<button class="btn sm ghost block" id="hoy" style="margin-bottom:10px">Ir a hoy</button>' : ''}
      ${body}`;
    const rerender = () => viewCalendar(main);
    on(main, '#rng button', 'click', (b) => { CAL.range = b.dataset.r; localStorage.setItem('ne_cal_range', CAL.range); rerender(); });
    on(main, '[data-nav]', 'click', (b) => { CAL.date = addDays(CAL.date, (range === 'week' ? 7 : 1) * +b.dataset.nav); rerender(); });
    on(main, '[data-day]', 'click', (b) => { CAL.date = b.dataset.day; if (range === 'week') { CAL.range = 'day'; localStorage.setItem('ne_cal_range', 'day'); } rerender(); });
    on(main, '[data-w]', 'click', (b) => workoutSheet(list.find((w) => w.id === b.dataset.w), rerender));
    on(main, '.col[data-add]', 'click', (el) => { if (!el.children.length) { CAL.date = el.dataset.add; workoutSheet({ fecha: el.dataset.add }, rerender); } });
    main.querySelector('#add').onclick = () => workoutSheet({ fecha: CAL.date }, rerender);
    const h = main.querySelector('#hoy'); if (h) h.onclick = () => { CAL.date = today(); rerender(); };
  }

  function dayChips(dates) {
    return `<div class="daychips">${dates.map((d) => `<button data-day="${d}" class="${d === CAL.date ? 'on' : ''} ${d === today() ? 'today' : ''}"><small>${DAYS_S[weekday(d)]}</small>${parse(d).getDate()}</button>`).join('')}</div>`;
  }

  function workoutCard(w) {
    const s = sportById(w.deporte_id);
    const bits = [w.hora, w.duracion_min ? hm(w.duracion_min) : null, w.distancia_km ? (+w.distancia_km).toString().replace('.', ',') + ' km' : null, w.intensidad ? 'Intensidad ' + w.intensidad + '/10' : null].filter(Boolean);
    return `<button class="wcard" data-w="${w.id}" style="--c:${esc(s.color)}"><span class="bar"></span><span class="grow"><b>${esc(s.nombre)}</b>
      <span class="muted small">${esc(bits.join(' · ')) || 'Sin detalles'}</span>${w.notas ? `<span class="small note">${esc(w.notas)}</span>` : ''}</span><span class="chev">${I.chev}</span></button>`;
  }

  function weekSummary(list) {
    if (!list.length) return '<div class="empty-state" style="margin-top:14px">Sin entrenos esta semana.<br><span class="small">Toca un día vacío o «＋ Añadir» para apuntar uno.</span></div>';
    const total = list.reduce((a, w) => a + (w.duracion_min || 0), 0);
    const days = new Set(list.map((w) => w.fecha)).size;
    const by = {}; list.forEach((w) => { const x = (by[w.deporte_id] = by[w.deporte_id] || { n: 0, min: 0 }); x.n++; x.min += w.duracion_min || 0; });
    return `<div class="section-title">Resumen de la semana</div>
      <div class="stat-row" style="margin-top:0"><div class="stat"><b>${list.length}</b><span>entrenos</span></div><div class="stat"><b>${days}</b><span>días</span></div><div class="stat"><b>${esc(hmShort(total))}</b><span>en total</span></div></div>
      <div class="sumlist">${Object.entries(by).sort((a, b) => b[1].min - a[1].min).map(([id, x]) => { const s = sportById(id); return `<div class="sumrow"><i style="background:${esc(s.color)}"></i><span class="grow">${esc(s.nombre)}</span><span class="muted small">${x.n} · ${esc(hm(x.min))}</span></div>`; }).join('')}</div>`;
  }

  function workoutSheet(w, done) {
    w = Object.assign({}, w);
    const opts = SPORTS.filter((s) => s.activo || s.id === w.deporte_id);
    if (!w.deporte_id && opts[0]) w.deporte_id = null;
    sheet(`<h2>${w.id ? 'Editar entreno' : 'Nuevo entreno'}</h2><form id="f">
      <div class="field"><span>Deporte</span><div class="sportpick">${opts.map((s) => `<button type="button" data-s="${s.id}" class="${s.id === w.deporte_id ? 'on' : ''}" style="--c:${esc(s.color)}">${esc(s.nombre)}</button>`).join('')}</div></div>
      <div class="grid2">
        <label class="field"><span>Fecha</span><input type="date" id="fecha" value="${esc(w.fecha)}" required></label>
        <label class="field"><span>Hora (opcional)</span><input type="time" id="hora" value="${esc(w.hora || '')}"></label>
        <label class="field"><span>Duración (min)</span><input type="number" id="dur" inputmode="numeric" min="1" max="1440" value="${esc(w.duracion_min || '')}"></label>
        <label class="field"><span>Distancia (km)</span><input type="number" id="km" inputmode="decimal" step="0.01" min="0" value="${esc(w.distancia_km || '')}"></label>
      </div>
      <div class="field"><span>Intensidad <b id="ival">${w.intensidad ? w.intensidad + '/10' : '—'}</b></span><div class="intens">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => `<button type="button" data-i="${n}" class="${n === w.intensidad ? 'on' : ''}">${n}</button>`).join('')}</div></div>
      <label class="field"><span>Notas</span><textarea id="notas" rows="3" maxlength="1000">${esc(w.notas || '')}</textarea></label>
      <button class="btn primary block" id="save">Guardar</button>
      ${w.id ? '<button type="button" class="btn danger block" id="del" style="margin-top:8px">Borrar entreno</button>' : ''}
    </form>`, (s) => {
      on(s, '.sportpick button', 'click', (b) => { w.deporte_id = b.dataset.s; s.querySelectorAll('.sportpick button').forEach((x) => x.classList.toggle('on', x === b)); });
      on(s, '.intens button', 'click', (b) => {
        const n = +b.dataset.i; w.intensidad = w.intensidad === n ? null : n;
        s.querySelectorAll('.intens button').forEach((x) => x.classList.toggle('on', +x.dataset.i === w.intensidad));
        s.querySelector('#ival').textContent = w.intensidad ? w.intensidad + '/10' : '—';
      });
      s.querySelector('#f').onsubmit = async (e) => {
        e.preventDefault();
        if (!w.deporte_id) return toast('Elige un deporte', true);
        const b = s.querySelector('#save'); b.disabled = true;
        try {
          await API.saveWorkout(Object.assign(w, { fecha: s.querySelector('#fecha').value, hora: s.querySelector('#hora').value || null,
            duracion_min: +s.querySelector('#dur').value || null, distancia_km: +s.querySelector('#km').value || null, notas: s.querySelector('#notas').value.trim() || null }));
          CAL.date = w.fecha; closeSheet(); toast('Entreno guardado'); done();
        } catch (err) { fail(err); b.disabled = false; }
      };
      const del = s.querySelector('#del');
      if (del) del.onclick = () => confirmSheet('¿Borrar este entreno?', 'No se puede deshacer.', 'Borrar', async () => { await API.deleteWorkout(w.id); toast('Entreno borrado'); done(); });
    });
  }

  function confirmSheet(title, text, okLabel, action) {
    sheet(`<h2>${esc(title)}</h2><p class="muted">${esc(text)}</p><div class="row"><button class="btn grow" id="no">Cancelar</button><button class="btn danger grow" id="yes">${esc(okLabel)}</button></div>`, (s) => {
      s.querySelector('#no').onclick = closeSheet;
      s.querySelector('#yes').onclick = async () => { try { await action(); closeSheet(); } catch (e) { fail(e); } };
    });
  }

  // ---------------------------------------------------------------- DEPORTES (Ajustes)
  const PALETTE = ['#ff3b6b', '#f97316', '#f5b700', '#22c55e', '#06b6d4', '#3b82f6', '#8b3dff', '#d946ef', '#ec4899', '#9ca3af', '#ffffff', '#a3e635'];
  async function sportsSection(box) {
    try { SPORTS = await API.sports(); } catch (e) { fail(e); }
    box.innerHTML = SPORTS.map((s) => `<button class="list-item" data-sp="${s.id}"><i class="dot" style="background:${esc(s.color)}"></i><span class="grow">${esc(s.nombre)}${s.activo ? '' : ' <span class="muted small">(oculto)</span>'}</span><span class="chev">${I.chev}</span></button>`).join('')
      + '<button class="btn block" id="addsp">＋ Añadir deporte</button>';
    on(box, '[data-sp]', 'click', (b) => sportSheet(SPORTS.find((s) => s.id === b.dataset.sp), () => sportsSection(box)));
    box.querySelector('#addsp').onclick = () => sportSheet({ nombre: '', color: PALETTE[6], activo: true, orden: SPORTS.length }, () => sportsSection(box));
  }

  function sportSheet(sp, done) {
    sp = Object.assign({}, sp);
    const idx = SPORTS.findIndex((s) => s.id === sp.id);
    sheet(`<h2>${sp.id ? 'Editar deporte' : 'Nuevo deporte'}</h2><form id="f">
      <label class="field"><span>Nombre</span><input id="nombre" maxlength="40" value="${esc(sp.nombre)}" required></label>
      <div class="field"><span>Color</span><div class="swatches">${PALETTE.map((c) => `<button type="button" data-c="${c}" class="${c === sp.color ? 'on' : ''}" style="background:${c}" aria-label="${c}"></button>`).join('')}<label class="custom" title="Otro color"><input type="color" id="cc" value="${esc(sp.color)}">+</label></div></div>
      ${sp.id ? `<label class="check"><input type="checkbox" id="activo" ${sp.activo ? 'checked' : ''}> Mostrar al apuntar entrenos</label>
      <div class="row" style="margin:10px 0"><button type="button" class="btn sm grow" id="up" ${idx <= 0 ? 'disabled' : ''}>↑ Subir</button><button type="button" class="btn sm grow" id="down" ${idx >= SPORTS.length - 1 ? 'disabled' : ''}>↓ Bajar</button></div>` : ''}
      <button class="btn primary block" id="save">Guardar</button>
      ${sp.id ? '<button type="button" class="btn danger block" id="del" style="margin-top:8px">Borrar deporte</button>' : ''}</form>`, (s) => {
      const pick = (c) => { sp.color = c; s.querySelectorAll('.swatches button').forEach((x) => x.classList.toggle('on', x.dataset.c === c)); };
      on(s, '.swatches button', 'click', (b) => pick(b.dataset.c));
      s.querySelector('#cc').oninput = (e) => pick(e.target.value);
      const move = async (dir) => {
        const other = SPORTS[idx + dir]; if (!other) return;
        try { await API.saveSport(Object.assign({}, other, { orden: idx })); await API.saveSport(Object.assign({}, SPORTS[idx], { orden: idx + dir }));
          // Normaliza el orden del resto
          await Promise.all(SPORTS.map((x, i) => (i !== idx && i !== idx + dir && x.orden !== i) ? API.saveSport(Object.assign({}, x, { orden: i })) : null));
          closeSheet(); done(); } catch (e) { fail(e); }
      };
      if (s.querySelector('#up')) { s.querySelector('#up').onclick = () => move(-1); s.querySelector('#down').onclick = () => move(1); }
      s.querySelector('#f').onsubmit = async (e) => {
        e.preventDefault(); const b = s.querySelector('#save'); b.disabled = true;
        try {
          sp.nombre = s.querySelector('#nombre').value.trim();
          if (s.querySelector('#activo')) sp.activo = s.querySelector('#activo').checked;
          await API.saveSport(sp); closeSheet(); toast('Deporte guardado'); done();
        } catch (err) { fail(err); b.disabled = false; }
      };
      const del = s.querySelector('#del');
      if (del) del.onclick = () => confirmSheet('¿Borrar ' + sp.nombre + '?', 'Si ya tiene entrenos apuntados no se puede borrar: desmarca «Mostrar al apuntar entrenos» para ocultarlo.', 'Borrar', async () => { await API.deleteSport(sp.id); toast('Deporte borrado'); done(); });
    });
  }

  // ---------------------------------------------------------------- PERFIL
  const OBJ = { perder: 'Perder grasa', mantener: 'Mantener', ganar: 'Ganar músculo' };
  function age(d) { if (!d) return null; const b = new Date(d), n = new Date(); let a = n.getFullYear() - b.getFullYear(); if (n < new Date(n.getFullYear(), b.getMonth(), b.getDate())) a--; return a; }
  async function viewProfile(main) {
    main.innerHTML = '<div class="splash" style="min-height:40vh"><img src="assets/icon-192.png" alt="" style="width:56px"></div>';
    let p; try { p = await API.getProfile(); } catch (e) { fail(e); p = {}; }
    const name = p.nombre || 'Sin nombre';
    main.innerHTML = demoBanner() + `<div class="card"><div class="row" style="gap:14px">
        <div class="avatar">${esc((p.nombre || '?').trim().charAt(0).toUpperCase())}</div>
        <div class="grow"><h2 style="font-size:20px;overflow:hidden;text-overflow:ellipsis">${esc(name)}</h2>
        <div class="muted small" style="overflow:hidden;text-overflow:ellipsis">${esc(p.objetivo ? OBJ[p.objetivo] : 'Sin objetivo')}</div></div></div>
        <div class="stat-row">
          <div class="stat"><b>${p.altura_cm ? esc(p.altura_cm) : '–'}</b><span>cm</span></div>
          <div class="stat"><b>${age(p.fecha_nacimiento) ?? '–'}</b><span>años</span></div>
          <div class="stat"><b>–</b><span>kg</span></div>
        </div>
        <button class="btn block" id="edit" style="margin-top:12px">Editar perfil</button></div>
      <div class="section-title">Progreso</div>
      ${soon(I.perfil, 'Peso y % de grasa', 'Aquí verás la gráfica de tu peso, tu grasa corporal y tus retos.', 3)}`;
    main.querySelector('#edit').onclick = () => sheet(`<h2>Editar perfil</h2><form id="f">
        <label class="field"><span>Nombre</span><input id="nombre" value="${esc(p.nombre || '')}" maxlength="60"></label>
        <div class="grid2">
          <label class="field"><span>Altura (cm)</span><input id="altura" type="number" inputmode="numeric" min="100" max="250" value="${esc(p.altura_cm || '')}"></label>
          <label class="field"><span>Nacimiento</span><input id="nac" type="date" value="${esc(p.fecha_nacimiento || '')}"></label>
        </div>
        <label class="field"><span>Objetivo</span><select id="obj"><option value="">—</option>${Object.entries(OBJ).map(([k, v]) => `<option value="${k}" ${p.objetivo === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
        <button class="btn primary block" id="save">Guardar</button></form>`, (s) => {
      s.querySelector('#f').onsubmit = async (e) => {
        e.preventDefault(); const b = s.querySelector('#save'); b.disabled = true;
        try {
          await API.saveProfile({ nombre: s.querySelector('#nombre').value.trim(), altura_cm: +s.querySelector('#altura').value || null,
            fecha_nacimiento: s.querySelector('#nac').value || null, objetivo: s.querySelector('#obj').value || null });
          closeSheet(); toast('Perfil guardado'); viewProfile(main);
        } catch (err) { fail(err); b.disabled = false; }
      };
    });
  }

  // ---------------------------------------------------------------- AJUSTES
  async function viewSettings(main) {
    const u = await API.user().catch(() => null);
    const hasPin = !!pinData();
    main.innerHTML = demoBanner() + `
      <div class="section-title">Cuenta</div>
      <div class="card"><div class="muted small">Sesión iniciada como</div><div style="overflow-wrap:anywhere">${esc(API.demo ? 'Modo demo' : (u && u.email) || '')}</div></div>
      <div class="section-title">Seguridad en este móvil</div>
      <button class="list-item" id="pin"><span class="grow"><b>${hasPin ? 'Cambiar PIN' : 'Activar PIN'}</b><br><span class="muted small">${hasPin ? 'La app pide el PIN al abrirla' : 'Pide un PIN de 4 cifras al abrir la app'}</span></span><span class="chev">${I.chev}</span></button>
      ${hasPin ? '<button class="list-item" id="nopin"><span class="grow"><b>Quitar PIN</b></span><span class="chev">' + I.chev + '</span></button>' : ''}
      <div class="section-title">Deportes</div>
      <div id="sports"></div>
      <div class="section-title">Modo demo</div>
      ${API.demo
        ? (API.configured ? '<button class="btn block" id="exitdemo">Salir del modo demo</button>' : '<div class="card muted small">La app aún no está conectada a Supabase, así que funciona solo en modo demo.</div>') + '<button class="btn ghost block" id="resetdemo" style="margin-top:8px">Borrar datos de prueba</button>'
        : '<button class="btn block" id="demo">Probar el modo demo</button><p class="muted small">No toca tus datos reales.</p>'}
      ${!API.demo ? '<div class="section-title">Sesión</div><button class="btn danger block" id="logout">Cerrar sesión</button>' : ''}
      <p class="muted small" style="text-align:center;margin-top:24px">Nutri Entreno · v${VERSION}</p>`;
    const q = (s) => main.querySelector(s);
    sportsSection(q('#sports'));
    q('#pin').onclick = () => pinSetupSheet(() => viewSettings(main));
    if (q('#nopin')) q('#nopin').onclick = () => { localStorage.removeItem(PIN_KEY); toast('PIN quitado'); viewSettings(main); };
    if (q('#exitdemo')) q('#exitdemo').onclick = () => API.exitDemo();
    if (q('#demo')) q('#demo').onclick = () => API.enterDemo();
    if (q('#resetdemo')) q('#resetdemo').onclick = () => { API.reset(); location.reload(); };
    if (q('#logout')) q('#logout').onclick = async () => { await API.signOut(); unlocked = false; location.hash = ''; boot(); };
  }

  function pinSetupSheet(done) {
    let first = null;
    sheet(`<h2 id="pt" style="text-align:center">Elige un PIN de 4 cifras</h2>${KEYPAD}`, (s) => {
      keypad(s, 4, async (v) => {
        if (!first) { first = v; s.querySelector('#pt').textContent = 'Repite el PIN'; return; }
        if (v !== first) { first = null; s.querySelector('#pt').textContent = 'No coinciden. Elige un PIN de 4 cifras'; return toast('Los PIN no coinciden', true); }
        await setPin(v); closeSheet(); toast('PIN activado'); done();
      });
    });
  }

  // ---------------------------------------------------------------- SERVICE WORKER
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }

  boot();
})();
