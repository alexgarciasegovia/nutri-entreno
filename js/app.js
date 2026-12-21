/* Nutri Entreno · fase 1: base, login, PIN local, pestañas, perfil y ajustes */
(function () {
  const VERSION = '10.3 · compartir entrenos';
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
    nutri: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 7c-2-2-6-1.5-6.5 2.5S7 19 9.5 20c1 .4 1.7-.3 2.5-.3s1.5.7 2.5.3C17 19 19 13.5 18.5 9.5S14 5 12 7z"/><path d="M12 7c0-2 1-3.5 3-4"/></svg>',
    chev: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 6l6 6-6 6"/></svg>',
  };
  const LOGO = '<img class="logo" src="assets/icon-192.png" alt="">';
  const TABS = [
    { id: 'calendario', label: 'Calendario', ic: I.cal },
    { id: 'entrenos', label: 'Entrenos', ic: I.reto },
    { id: 'biblioteca', label: 'Biblioteca', ic: I.bib },
    { id: 'nutricion', label: 'Nutrición', ic: I.nutri },
    { id: 'perfil', label: 'Perfil', ic: I.perfil },
  ];

  // ---------------------------------------------------------------- USUARIO: secciones y color
  // perfil.nutricion = ve Nutrición y Evaluaciones · perfil.tema = 'lila' | 'verde'
  const ME = (() => { try { return Object.assign({ nutricion: true, tema: 'lila' }, JSON.parse(localStorage.getItem('ne_me'))); } catch (e) { return { nutricion: true, tema: 'lila' }; } })();
  const TEMA_C = { lila: '#b026ff', verde: '#39ff14' };
  const applyTheme = () => {
    document.documentElement.dataset.tema = ME.tema === 'verde' ? 'verde' : 'lila';
    localStorage.setItem('ne_me', JSON.stringify({ nutricion: ME.nutricion, tema: ME.tema }));
  };
  applyTheme();
  async function loadMe() {
    try { const p = await API.getProfile(); if (p) { ME.nutricion = p.nutricion !== false; ME.tema = p.tema || 'lila'; applyTheme(); } } catch (e) { /* sin conexión: se usa lo guardado */ }
  }
  const tabs = () => TABS.filter((t) => t.id !== 'nutricion' || ME.nutricion);
  const accent2 = () => getComputedStyle(document.documentElement).getPropertyValue('--accent-2').trim() || '#b026ff';

  // ---------------------------------------------------------------- UTILIDADES UI
  let toastT;
  function toast(msg, err) {
    const t = document.getElementById('toast'); t.textContent = msg; t.className = 'toast show' + (err ? ' err' : '');
    clearTimeout(toastT); toastT = setTimeout(() => (t.className = 'toast'), 2600);
  }
  const fail = (e) => toast((e && e.message) || 'Algo ha fallado', true);
  // Cabecera común de las ventanas: X arriba a la izquierda + asa para deslizar hacia abajo
  const SHEET_TOP = '<div class="sheet-top"><button type="button" class="sheet-x" aria-label="Cerrar">✕</button><i class="grab"></i></div>';
  function sheetControls(back, close) {
    const sh = back.firstChild;
    back.addEventListener('click', (e) => { if (e.target === back) close(); });
    sh.querySelector('.sheet-x').onclick = close;
    let y0 = null, dy = 0, drag = false;
    sh.addEventListener('touchstart', (e) => { if (e.touches.length !== 1) return; y0 = e.touches[0].clientY; dy = 0;
      drag = !!e.target.closest('.sheet-top') || sh.scrollTop <= 0; }, { passive: true });
    sh.addEventListener('touchmove', (e) => {
      if (y0 == null || !drag) return;
      dy = e.touches[0].clientY - y0;
      if (dy <= 0) { if (!e.target.closest('.sheet-top')) { drag = false; } sh.style.transform = ''; return; }
      if (sh.scrollTop > 0 && !e.target.closest('.sheet-top')) { drag = false; return; }
      e.preventDefault(); sh.style.transition = 'none'; sh.style.transform = `translateY(${dy}px)`;
    }, { passive: false });
    sh.addEventListener('touchend', () => {
      if (y0 == null) return; y0 = null;
      sh.style.transition = 'transform .2s';
      if (drag && dy > 90) { sh.style.transform = 'translateY(100%)'; setTimeout(close, 180); } else sh.style.transform = '';
      drag = false;
    });
  }
  function sheet(html, setup) {
    $sheet.innerHTML = `<div class="sheet-back"><div class="sheet">${SHEET_TOP}${html}</div></div>`;
    const back = $sheet.firstChild; sheetControls(back, closeSheet);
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
      await loadMe();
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
  const currentTab = () => { let h = location.hash.slice(1); if (h === 'retos') h = 'entrenos'; return h === 'ajustes' || tabs().some((t) => t.id === h) ? h : 'calendario'; };
  window.addEventListener('hashchange', () => { if (unlocked && document.querySelector('.tabbar')) renderShell(); });

  function renderShell() {
    const tab = currentTab(), isSet = tab === 'ajustes', t = isSet ? { label: 'Ajustes' } : TABS.find((x) => x.id === tab), navOn = isSet ? 'perfil' : tab;
    $app.innerHTML = `<header class="topbar">${isSet ? '<button class="icon-btn" id="back" aria-label="Volver al perfil">‹</button>' : LOGO}<h1>${t.label}</h1>${API.demo ? '<span class="badge">Demo</span>' : ''}</header>
      <main class="main" id="main"></main>
      <nav class="tabbar">${tabs().map((x) => `<button data-t="${x.id}" class="${x.id === navOn ? 'on' : ''}">${x.ic}<span>${x.label}</span></button>`).join('')}</nav>`;
    if (isSet) $app.querySelector('#back').onclick = () => { location.hash = 'perfil'; };
    on($app, '.tabbar button', 'click', (b) => { RETO.open = null; if (location.hash.slice(1) === b.dataset.t) renderShell(); else location.hash = b.dataset.t; });
    const main = $app.querySelector('#main');
    ({ calendario: viewCalendar, entrenos: viewTraining, biblioteca: viewLibrary, nutricion: viewNutrition, perfil: viewProfile, ajustes: viewSettings })[tab](main);
    window.scrollTo(0, 0);
  }

  const soon = (ic, title, text, fase) => `<div class="empty-state"><div class="ic">${ic}</div><h3 style="color:#fff;margin-bottom:6px">${title}</h3><p style="margin:0 0 10px">${text}</p><span class="badge">Llega en la fase ${fase}</span></div>`;
  const demoBanner = () => API.demo ? `<div class="demo-banner"><b>Modo demo.</b> Los datos de prueba se guardan solo en este navegador y no tocan tus datos reales.</div>` : '';

  // ---------------------------------------------------------------- NUTRICIÓN (plan de Jon, solo consulta)
  // Orden de las listas de alimentos: tocar el mismo botón cambia entre ascendente y descendente
  const SORT = (() => { try { return JSON.parse(localStorage.getItem('ne_sort')) || { k: '', d: 1 }; } catch (e) { return { k: '', d: 1 }; } })();
  const amountNum = (v) => { const t = String(v || '').replace(',', '.'); const n = parseFloat(t); if (!isFinite(n)) return Infinity; return /\bL\b/.test(t) ? n * 1000 : n; };
  const sortBar = () => `<div class="sortbar"><span class="muted small">Ordenar:</span>${[['az', 'A-Z'], ['peso', 'Peso']].map(([k, l]) => `<button class="chip ${SORT.k === k ? 'on' : ''}" data-sort="${k}">${l}${SORT.k === k ? (SORT.d > 0 ? ' ↑' : ' ↓') : ''}</button>`).join('')}</div>`;
  const sortRows = (rows, name, amt) => { const a = rows.map((r, i) => [r, i]); if (!SORT.k) return a;
    return a.sort((x, y) => SORT.d * (SORT.k === 'az' ? name(x[0]).localeCompare(name(y[0]), 'es') : (amountNum(amt(x[0])) - amountNum(amt(y[0]))) || name(x[0]).localeCompare(name(y[0]), 'es'))); };
  const bindSort = (root, redraw) => root.querySelectorAll('[data-sort]').forEach((b) => { b.onclick = () => {
    const k = b.dataset.sort; if (SORT.k === k) SORT.d = -SORT.d; else { SORT.k = k; SORT.d = 1; }
    localStorage.setItem('ne_sort', JSON.stringify(SORT)); redraw(); }; });
  const NUT = { g: 'hc', m: 1 };
  const multsOf = (max) => { const a = []; for (let x = 1; x <= max; x += 0.5) a.push(x); return a; };
  const fmtX = (x) => 'x' + String(x).replace('.', ',');
  const infoBtn = (k) => `<button class="info-btn" data-info="${k}" aria-label="Ver apuntes">i</button>`;
  function showInfo(k) {
    const N = window.PLAN_NUTRI.notas[k];
    sheet(`<h2>${esc(N.t)}</h2>${N.n.map((b) => `<div class="note"><b>${esc(b[0])}</b><ul>${b.slice(1).map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div>`).join('')}`);
  }
  function showCrudo() {
    const P = window.PLAN_NUTRI;
    sheet(`<h2>Crudo vs cocido ${infoBtn('crudo')}</h2>
      <div class="cc-list">${P.crudoCocido.map((c, i) => `<button class="cc ${i === 0 ? 'on' : ''}" data-i="${i}"><span>${esc(c[1])}</span><b>${fmtX(c[3])}</b><span>${esc(c[2])}</span></button>`).join('')}</div>
      <div class="cc-calc"><label class="field"><span>Gramos en crudo</span><input id="cr" type="text" inputmode="decimal" value="100"></label><span class="cc-eq">=</span><label class="field"><span>Gramos cocinado</span><input id="co" type="text" inputmode="decimal"></label></div>
      <p class="muted small" id="ccl"></p>`, (s) => {
      let i = 0;
      const num = (v) => parseFloat(String(v).replace(',', '.'));
      const r1 = (v) => isFinite(v) ? String(Math.round(v)) : '';
      const lab = () => { s.querySelector('#ccl').textContent = P.crudoCocido[i][0] + ': cocinado = crudo ' + fmtX(P.crudoCocido[i][3]); };
      const fromCr = () => { s.querySelector('#co').value = r1(num(s.querySelector('#cr').value) * P.crudoCocido[i][3]); lab(); };
      s.querySelector('#cr').oninput = fromCr;
      s.querySelector('#co').oninput = () => { s.querySelector('#cr').value = r1(num(s.querySelector('#co').value) / P.crudoCocido[i][3]); };
      on(s, '.cc', 'click', (b) => { i = +b.dataset.i; s.querySelectorAll('.cc').forEach((x) => x.classList.toggle('on', x === b)); fromCr(); });
      on(s, '.info-btn', 'click', (b) => { showInfoTop(b.dataset.info); });
      fromCr();
    });
  }
  // Apuntes encima de otra ventana abierta
  function showInfoTop(k) {
    const N = window.PLAN_NUTRI.notas[k], d = document.createElement('div');
    d.innerHTML = `<div class="sheet-back top"><div class="sheet">${SHEET_TOP}<h2>${esc(N.t)}</h2>${N.n.map((b) => `<div class="note"><b>${esc(b[0])}</b><ul>${b.slice(1).map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div>`).join('')}</div></div>`;
    const back = d.firstChild; $sheet.appendChild(back); sheetControls(back, () => back.remove());
  }

  // ---------------------------------------------------------------- CREA TU MENÚ (se guarda solo en este móvil, por día)
  const MENU_G = ['hc', 'pm', 'pg', 'g'];
  const menuKey = () => 'ne_menu_' + today();
  const menuLoad = () => { try { return JSON.parse(localStorage.getItem(menuKey())) || {}; } catch (e) { return {}; } };
  const menuSave = (m) => localStorage.setItem(menuKey(), JSON.stringify(m));
  const sumG = (items, g) => (items || []).filter((x) => x.g === g).reduce((a, x) => a + x.x, 0);
  const tagCls = (s, o) => s >= o && s > 0 ? 'ok' : 'miss';
  const nb = (v) => String(Math.round(v * 10) / 10).replace('.', ',');
  // Totales del día: objetivo vs puesto, contando 1 P. grasa = 1 P. magra + 1 grasa
  function menuStatus(menu) {
    const P = window.PLAN_NUTRI, all = [].concat(...P.comidas.map((c, i) => menu[i] || []));
    const obj = {}, put = {}; MENU_G.forEach((g) => { obj[g] = P.comidas.reduce((a, c) => a + (c.b[g] || 0), 0); put[g] = sumG(all, g); });
    let conv = 0; // >0: P. grasa que falta cubierta con magra + grasa de más · <0: P. grasa de más que cubre magra + grasa
    const pgFalta = obj.pg - put.pg;
    if (pgFalta > 0) conv = Math.min(pgFalta, Math.max(0, put.pm - obj.pm), Math.max(0, put.g - obj.g));
    else if (pgFalta < 0) conv = -Math.min(-pgFalta, Math.max(0, obj.pm - put.pm), Math.max(0, obj.g - put.g));
    const eff = { hc: put.hc, pm: put.pm - conv, pg: put.pg + conv, g: put.g - conv };
    return { obj, put, eff, conv, fruta: (menu.f || []).length, lacteo: (menu.l || []).length };
  }
  // Llama a fn cuando se cierre la ventana abierta (X, Listo, tocar fuera o deslizar)
  function onSheetClosed(fn) {
    const mo = new MutationObserver(() => { if (!$sheet.querySelector('.sheet-back')) { mo.disconnect(); fn(); } });
    mo.observe($sheet, { childList: true });
  }
  function menuCard(box) {
    const P = window.PLAN_NUTRI, G = P.grupos, menu = menuLoad(), st = menuStatus(menu);
    const mealLine = (c, i) => { const it = menu[i] || [];
      const parts = MENU_G.filter((g) => c.b[g] || sumG(it, g)).map((g) => { const s = sumG(it, g), o = c.b[g] || 0;
        return `<span class="mtag ${tagCls(s, o)}">${G[g].corto} ${nb(s)}/${o}</span>`; }).join('');
      return `<button class="menu-meal" data-i="${i}"><span class="grow"><b>${esc(c.nombre)}</b><span class="mtags">${parts}</span></span><span class="chev">${I.chev}</span></button>`; };
    const msgs = MENU_G.map((g) => { const d = st.obj[g] - st.eff[g];
      return d > 0 ? `<li class="warn">Te faltan <b>${nb(d)}</b> ${d === 1 ? 'bloque' : 'bloques'} de ${G[g].nombre} por colocar en alguna comida.</li>`
        : d < 0 ? `<li class="warn">Te sobran <b>${nb(-d)}</b> ${d === -1 ? 'bloque' : 'bloques'} de ${G[g].nombre}.</li>` : ''; }).join('')
      + (st.fruta < 2 ? `<li class="warn">Te ${2 - st.fruta === 1 ? 'falta 1 ración' : 'faltan 2 raciones'} de fruta.</li>` : '')
      + (st.lacteo < 1 ? '<li class="warn">Te falta la ración de lácteo.</li>' : '');
    box.innerHTML = `<div class="card menu-card">
      <p class="muted small" style="margin:0 0 8px">Elige comida, rellena cada grupo con el alimento y los bloques, y abajo verás lo que falta del total del día.</p>
      ${P.comidas.map(mealLine).join('')}
      <button class="menu-meal" data-i="fl"><span class="grow"><b>Fruta y lácteo</b><span class="mtags"><span class="mtag ${tagCls(st.fruta, 2)}">Fruta ${st.fruta}/2</span><span class="mtag ${tagCls(st.lacteo, 1)}">Lácteo ${st.lacteo}/1</span></span></span><span class="chev">${I.chev}</span></button>
      <div class="menu-tot">${MENU_G.map((g) => `<div class="${st.eff[g] === st.obj[g] ? 'ok' : 'miss'}"><b>${nb(st.put[g])}/${st.obj[g]}</b><span>${G[g].corto}</span></div>`).join('')}</div>
      ${st.conv ? `<p class="muted small" style="margin:6px 0 0">Contando 1 P. grasa = 1 P. magra + 1 grasa (${nb(Math.abs(st.conv))} ${Math.abs(st.conv) === 1 ? 'bloque convertido' : 'bloques convertidos'}).</p>` : ''}
      ${msgs ? '' : '<p class="menu-done">✓ Menú completo: cumples el total del día.</p>'}
      <div class="menu-btns"><button class="btn sm" id="mview">Ver menú</button><button class="btn sm primary" id="msave">Guardar</button><button class="btn sm ghost" id="mclear">Vaciar</button></div>
      <p class="muted small" id="msaved" style="margin:6px 0 0;text-align:center"></p></div>`;
    on(box, '.menu-meal', 'click', (b) => b.dataset.i === 'fl' ? menuExtras(() => menuCard(box)) : menuMeal(+b.dataset.i, () => menuCard(box)));
    box.querySelector('#mclear').onclick = () => confirmSheet('¿Vaciar el menú de hoy?', 'Se borra lo que has elegido hoy.', 'Vaciar', async () => { menuSave({}); menuCard(box); });
    box.querySelector('#mview').onclick = () => menuView(menu);
    box.querySelector('#msave').onclick = () => saveSheet(menu, box);
    const saved = localStorage.getItem(menuKey() + '_saved');
    box.querySelector('#msaved').textContent = saved == null ? '' : saved === JSON.stringify(menu) ? '✓ Guardado' : 'Tienes cambios sin guardar';
  }
  const foodAmount = (g, it) => { const ms = multsOf(window.PLAN_NUTRI.grupos[g].max); const r = window.PLAN_FOODS[g][it.f]; return r ? (r[ms.indexOf(it.x) + 1] || '–') : '–'; };
  function menuText(menu) {
    const P = window.PLAN_NUTRI, F = window.PLAN_FOODS, G = P.grupos, L = [];
    P.comidas.forEach((c, i) => { const its = MENU_G.flatMap((g) => (menu[i] || []).filter((x) => x.g === g));
      L.push(c.nombre + ':' + (its.length ? '' : ' (vacío)')); its.forEach((x) => L.push('- ' + F[x.g][x.f][0] + ' · ' + G[x.g].corto + ' ' + fmtX(x.x) + ' · ' + foodAmount(x.g, x))); });
    L.push('Fruta y lácteo:'); (menu.f || []).forEach((k) => L.push('- Fruta ' + P.frutas[k][0].toLowerCase() + ' (' + P.frutas[k][1] + ') · ' + P.frutas[k][2]));
    (menu.l || []).forEach((k) => L.push('- ' + F.l[k][1] + ' · ' + F.l[k][2]));
    const st = menuStatus(menu); L.push('Total: ' + MENU_G.map((g) => G[g].corto + ' ' + nb(st.put[g]) + '/' + st.obj[g]).join(', ') + ', Fruta ' + st.fruta + '/2, Lácteo ' + st.lacteo + '/1');
    return L.join('\n').slice(0, 5000);
  }
  const menuComplete = (menu) => { const st = menuStatus(menu); return MENU_G.every((g) => st.eff[g] === st.obj[g]) && st.fruta >= 2 && st.lacteo >= 1; };
  function menuView(menu) {
    const P = window.PLAN_NUTRI, F = window.PLAN_FOODS, G = P.grupos;
    const block = (title, rows) => `<div class="section-title">${esc(title)}</div>${rows.length ? rows.join('') : '<p class="muted small">Sin elegir.</p>'}`;
    sheet(`<h2>Mi menú de hoy</h2>${P.comidas.map((c, i) => block(c.nombre, MENU_G.flatMap((g) => (menu[i] || []).filter((x) => x.g === g)
      .map((x) => `<div class="food"><span>${esc(F[g][x.f][0])} <span class="muted small">· ${G[g].corto} ${fmtX(x.x)}</span></span><b>${esc(foodAmount(g, x))}</b></div>`)))).join('')}
      ${block('Fruta y lácteo', [].concat((menu.f || []).map((k) => { const r = P.frutas[k]; return `<div class="food"><span>${esc(r[1])} <span class="muted small">· ${esc(r[0])}</span></span><b>${esc(r[2])}</b></div>`; }),
        (menu.l || []).map((k) => { const r = F.l[k]; return `<div class="food"><span>${esc(r[1])}</span><b>${esc(r[2])}</b></div>`; })))}`);
  }
  // Lista completa de alimentos del grupo con los gramos según los bloques elegidos
  function foodPicker(g, x, sel, pick, ctx) {
    const G = window.PLAN_NUTRI.grupos, F = window.PLAN_FOODS, ms = multsOf(G[g].max), d = document.createElement('div');
    d.innerHTML = `<div class="sheet-back top"><div class="sheet">${SHEET_TOP}<h2>${esc(G[g].nombre)}</h2>
      ${ctx ? `<div class="need"><span>${esc(ctx.meal)}: <b>${nb(ctx.mp)} / ${nb(ctx.mo)} B</b></span><span>Día: <b>${nb(ctx.dp)} / ${nb(ctx.do)} B</b></span></div>` : ''}
      <p class="muted small" style="margin-top:-6px">Elige los bloques y toca el alimento. Cantidades en crudo.</p>
      <div class="mults"></div><div class="sortbox"></div><div class="plist"></div></div></div>`;
    const back = d.firstChild; $sheet.appendChild(back);
    const close = () => back.remove(); sheetControls(back, close);
    const draw = () => {
      const idx = ms.indexOf(x);
      back.querySelector('.mults').innerHTML = ms.map((m) => `<button class="chip ${m === x ? 'on' : ''}" data-x="${m}">${fmtX(m)}</button>`).join('');
      back.querySelector('.sortbox').innerHTML = sortBar(); bindSort(back.querySelector('.sortbox'), draw);
      back.querySelector('.plist').innerHTML = sortRows(F[g], (r) => r[0], (r) => r[idx + 1]).map(([r, fi]) => `<button class="food pf ${fi === sel ? 'on' : ''}" data-f="${fi}"><span>${esc(r[0])}</span><b>${esc(r[idx + 1] || '–')}</b></button>`).join('');
      back.querySelectorAll('.mults .chip').forEach((b) => { b.onclick = () => { x = +b.dataset.x; draw(); }; });
      back.querySelectorAll('.pf').forEach((b) => { b.onclick = () => { if (!(F[g][+b.dataset.f][idx + 1])) return toast('No hay cantidad para ' + fmtX(x), true); pick(+b.dataset.f, x); close(); }; });
      const on1 = back.querySelector('.mults .on'); if (on1) on1.scrollIntoView({ block: 'nearest', inline: 'center' });
    };
    draw();
  }
  // Editor de una comida: grupos en orden, alimento y bloques. Lo usan el menú de hoy y la librería.
  // opts: { day (menú del día para contar totales), top (html extra), setupTop(s, redraw), okLabel, onOk(items, s), done }
  function mealEditor(i, items, save, opts) {
    const P = window.PLAN_NUTRI, F = window.PLAN_FOODS, G = P.grupos, c = P.comidas[i];
    const dayOf = () => opts.day ? Object.assign({}, opts.day, { [i]: items }) : null;
    const ctxOf = (g) => { const d = dayOf(), st = d && menuStatus(d); return { meal: c.nombre, mp: sumG(items, g), mo: c.b[g] || 0, dp: st ? st.put[g] : null, do: st ? st.obj[g] : null }; };
    const draw = (s) => {
      const shown = MENU_G.filter((g) => c.b[g] || items.some((x) => x.g === g) || s._extra === g);
      const d = dayOf(), st = d && menuStatus(d);
      s.querySelector('#body').innerHTML = shown.map((g) => { const its = items.map((x, k) => [x, k]).filter(([x]) => x.g === g), sum = sumG(items, g), o = c.b[g] || 0;
        const left = st ? st.obj[g] - st.eff[g] : 0;
        return `<div class="mg"><div class="mg-head"><b>${esc(G[g].nombre)}</b><span class="mtag ${tagCls(sum, o)}">${nb(sum)} / ${o} B</span></div>
          ${its.map(([x, k]) => `<div class="mi pick"><button class="mi-btn" data-k="${k}"><span class="grow">${esc(F[g][x.f][0])}</span><span class="mi-x">${fmtX(x.x)}</span><b class="mg-g">${esc(foodAmount(g, x))}</b></button><button class="icon-btn mdel" data-k="${k}" aria-label="Quitar">✕</button></div>`).join('')}
          <button class="btn sm ghost block madd" data-g="${g}">＋ ${its.length ? 'Combinar con otro alimento' : 'Elegir alimento'}</button>
          ${left !== 0 ? `<p class="muted small" style="margin:6px 0 0">En el día: ${left > 0 ? 'faltan ' + nb(left) : 'sobran ' + nb(-left)} B de ${esc(G[g].corto)}.</p>` : ''}</div>`; }).join('')
        + (MENU_G.some((g) => !shown.includes(g)) ? `<div class="muted small" style="margin:10px 0 6px">Mover bloques de otro grupo a esta comida:</div><div class="chips">${MENU_G.filter((g) => !shown.includes(g)).map((g) => `<button class="chip mextra-g" data-g="${g}">＋ ${G[g].corto}</button>`).join('')}</div>` : '');
      on(s, '.mi-btn', 'click', (b) => { const it = items[+b.dataset.k]; foodPicker(it.g, it.x, it.f, (f, x) => { it.f = f; it.x = x; save(items); draw(s); }, ctxOf(it.g)); });
      on(s, '.mdel', 'click', (b) => { items.splice(+b.dataset.k, 1); save(items); draw(s); });
      on(s, '.madd', 'click', (b) => { const g = b.dataset.g, rest = (c.b[g] || 0) - sumG(items, g), ms = multsOf(G[g].max);
        const x = ms.includes(rest) ? rest : rest > ms[ms.length - 1] ? ms[ms.length - 1] : 1;
        foodPicker(g, x, null, (f, xx) => { items.push({ g, f, x: xx }); save(items); draw(s); }, ctxOf(g)); });
      on(s, '.mextra-g', 'click', (b) => { s._extra = b.dataset.g; draw(s); });
    };
    $sheet.innerHTML = '';
    sheet(`<h2>${esc(opts.title || c.nombre)} ${infoBtn('comidas')}</h2><p class="muted small" style="margin-top:-6px">Plan: ${MENU_G.filter((g) => c.b[g]).map((g) => c.b[g] + 'B ' + G[g].corto).join(' + ')}. Cantidades en crudo.</p>
      ${opts.top || ''}<div id="body"></div>
      <button class="btn primary block" id="ok" style="margin-top:12px">${esc(opts.okLabel || 'Listo')}</button>`, (s) => {
      draw(s);
      s.querySelector('h2 .info-btn').onclick = () => showInfoTop('comidas');
      if (opts.setupTop) opts.setupTop(s, (newItems) => { items = newItems; save(items); draw(s); });
      s.querySelector('#ok').onclick = async () => { if (opts.onOk && (await opts.onOk(items, s)) === false) return; closeSheet(); };
      if (opts.done) onSheetClosed(opts.done);
    });
  }
  function menuMeal(i, done) {
    const menu = menuLoad();
    mealEditor(i, (menu[i] || []).slice(), (its) => { menu[i] = its; menuSave(menu); }, {
      day: menu, done,
      top: '<button class="btn sm block" id="lload" style="margin-bottom:10px">📚 Cargar un menú guardado</button>',
      setupTop: (s, set) => { s.querySelector('#lload').onclick = () => libPicker(i, (m) => { set(m.items.map((x) => Object.assign({}, x))); toast('Cargado: ' + m.nombre); }); }
    });
  }

  // ---------------------------------------------------------------- LIBRERÍA DE MENÚS
  let LIB = null;
  async function libLoad() { try { LIB = await API.libMenus(); } catch (e) { LIB = LIB || []; fail(e); } return LIB; }
  const libSummary = (m) => MENU_G.filter((g) => sumG(m.items, g)).map((g) => window.PLAN_NUTRI.grupos[g].corto + ' ' + nb(sumG(m.items, g))).join(' · ');
  const libItemsHtml = (m) => MENU_G.flatMap((g) => m.items.filter((x) => x.g === g)).map((x) => `<div class="lib-it"><span>${esc(window.PLAN_FOODS[x.g][x.f][0])} <span class="muted">${fmtX(x.x)}</span></span><b>${esc(foodAmount(x.g, x))}</b></div>`).join('');
  function libPicker(i, pick) {
    const list = (LIB || []).filter((m) => m.comida === i), d = document.createElement('div');
    d.innerHTML = `<div class="sheet-back top"><div class="sheet">${SHEET_TOP}<h2>${esc(window.PLAN_NUTRI.comidas[i].nombre)} guardados</h2>
      ${list.length ? list.map((m, k) => `<button class="lib-card pickable" data-k="${k}"><b>${esc(m.nombre)}</b><span class="muted small">${esc(libSummary(m))}</span>${libItemsHtml(m)}</button>`).join('') : '<p class="muted">Aún no has guardado ningún menú de esta comida.</p>'}</div></div>`;
    const back = d.firstChild; $sheet.appendChild(back); const close = () => back.remove(); sheetControls(back, close);
    back.querySelectorAll('.lib-card').forEach((b) => { b.onclick = () => { pick(list[+b.dataset.k]); close(); }; });
  }
  function libSection(box) {
    const P = window.PLAN_NUTRI;
    const draw = () => { box.innerHTML = `<div class="lib-grid">${P.comidas.map((c, i) => { const n = (LIB || []).filter((m) => m.comida === i).length;
      return `<button class="lib-btn" data-i="${i}"><b>${esc(c.nombre)}</b><span>${LIB ? n + (n === 1 ? ' menú' : ' menús') : '…'}</span></button>`; }).join('')}</div>`;
      on(box, '.lib-btn', 'click', (b) => libList(+b.dataset.i, draw)); };
    draw(); libLoad().then(draw);
    box._redraw = () => libLoad().then(draw);
  }
  function libList(i, done) {
    const c = window.PLAN_NUTRI.comidas[i];
    const list = (LIB || []).filter((m) => m.comida === i);
    sheet(`<h2>${esc(c.nombre)} · menús guardados</h2>
      ${list.length ? list.map((m, k) => `<div class="lib-card"><div class="row"><b class="grow">${esc(m.nombre)}</b></div><span class="muted small">${esc(libSummary(m))}</span>${libItemsHtml(m)}
        <div class="lib-acts"><button class="btn sm" data-use="${k}">Usar hoy</button><button class="btn sm" data-edit="${k}">Editar</button><button class="btn sm danger" data-del="${k}">Borrar</button></div></div>`).join('')
        : '<p class="muted">Aún no hay menús de esta comida. Créalos en «Crea tu menú de hoy» y pulsa Guardar.</p>'}
      <button class="btn block" id="lnew" style="margin-top:10px">＋ Crear menú de ${esc(c.nombre.toLowerCase())}</button>`, (s) => {
      on(s, '[data-use]', 'click', (b) => { const m = list[+b.dataset.use], menu = menuLoad(); menu[i] = m.items.map((x) => Object.assign({}, x)); menuSave(menu); toast(c.nombre + ' de hoy: ' + m.nombre); closeSheet(); done(); const mb = document.getElementById('menu'); if (mb) menuCard(mb); });
      on(s, '[data-edit]', 'click', (b) => libEdit(list[+b.dataset.edit], done));
      on(s, '[data-del]', 'click', (b) => { const m = list[+b.dataset.del]; confirmSheet('¿Borrar «' + m.nombre + '»?', 'Se quita de tus menús guardados.', 'Borrar', async () => { await API.deleteLibMenu(m.id); toast('Menú borrado'); await libLoad(); done(); }); });
      s.querySelector('#lnew').onclick = () => libEdit({ comida: i, nombre: c.nombre + ' ' + (LIB.filter((m) => m.comida === i).length + 1), items: [] }, done);
    });
  }
  function libEdit(m, done) {
    m = JSON.parse(JSON.stringify(m)); let items = m.items;
    mealEditor(m.comida, items, (its) => { items = its; }, {
      title: m.id ? 'Editar menú' : 'Nuevo menú',
      top: `<label class="field"><span>Nombre</span><input id="lname" maxlength="80" value="${esc(m.nombre)}"></label>`,
      okLabel: 'Guardar menú',
      onOk: async (its, s) => {
        const nombre = s.querySelector('#lname').value.trim(); if (!nombre) { toast('Ponle un nombre', true); return false; }
        if (!its.length) { toast('Elige al menos un alimento', true); return false; }
        try { await API.saveLibMenu({ id: m.id, comida: m.comida, nombre, items: its }); toast('Menú guardado'); await libLoad(); done(); } catch (e) { fail(e); return false; }
      }
    });
  }
  function saveSheet(menu, box) {
    const P = window.PLAN_NUTRI, d = new Date(), tag = d.getDate() + '/' + (d.getMonth() + 1);
    const meals = P.comidas.map((c, i) => [c, i]).filter(([c, i]) => (menu[i] || []).length);
    sheet(`<h2>Guardar menú</h2>
      <p class="muted small" style="margin-top:-6px">El menú de hoy se guarda siempre. Marca las comidas que quieras añadir a tus menús guardados y ponles nombre.</p>
      ${meals.length ? meals.map(([c, i]) => `<div class="save-row"><label class="tick"><input type="checkbox" data-i="${i}" checked><span>${esc(c.nombre)}</span></label>
        <input class="save-name" data-n="${i}" maxlength="80" value="${esc(c.nombre + ' ' + tag)}"><span class="muted small">${esc(libSummary({ items: menu[i] }))}</span></div>`).join('') : '<p class="muted">Aún no has elegido alimentos en ninguna comida.</p>'}
      <button class="btn primary block" id="sv" style="margin-top:12px">Guardar</button>`, (s) => {
      s.querySelector('#sv').onclick = async (ev) => {
        const b = ev.currentTarget; b.disabled = true;
        try {
          await API.saveMenu({ fecha: today(), datos: menu, resumen: menuText(menu), completo: menuComplete(menu) });
          localStorage.setItem(menuKey() + '_saved', JSON.stringify(menu));
          const sel = [...s.querySelectorAll('input[type=checkbox]:checked')].map((x) => +x.dataset.i);
          for (const i of sel) {
            const nombre = s.querySelector(`[data-n="${i}"]`).value.trim() || P.comidas[i].nombre + ' ' + tag;
            await API.saveLibMenu({ comida: i, nombre, items: menu[i] });
          }
          closeSheet(); toast(sel.length ? 'Guardado: menú de hoy + ' + sel.length + (sel.length === 1 ? ' comida' : ' comidas') : 'Menú de hoy guardado');
          menuCard(box); const lb = document.getElementById('libbox'); if (lb && lb._redraw) lb._redraw();
        } catch (e) { fail(e); b.disabled = false; }
      };
    });
  }
  function listPicker(title, rows, sel, pick) {
    const d = document.createElement('div');
    d.innerHTML = `<div class="sheet-back top"><div class="sheet">${SHEET_TOP}<h2>${esc(title)}</h2><div class="sortbox"></div><div class="plist"></div></div></div>`;
    const back = d.firstChild; $sheet.appendChild(back); const close = () => back.remove(); sheetControls(back, close);
    const draw = () => {
      back.querySelector('.sortbox').innerHTML = sortBar(); bindSort(back.querySelector('.sortbox'), draw);
      back.querySelector('.plist').innerHTML = sortRows(rows, (r) => r[0], (r) => r[1]).map(([r, i]) => `<button class="food pf ${i === sel ? 'on' : ''}" data-i="${i}"><span>${esc(r[0])}${r[2] ? `<br><span class="muted small">${esc(r[2])}</span>` : ''}</span><b>${esc(r[1])}</b></button>`).join('');
      back.querySelectorAll('.pf').forEach((b) => { b.onclick = () => { pick(+b.dataset.i); close(); }; });
    };
    draw();
  }
  function menuExtras(done) {
    const P = window.PLAN_NUTRI, F = window.PLAN_FOODS, menu = menuLoad();
    menu.f = menu.f || []; menu.l = menu.l || [];
    const draw = (s) => {
      const fr = P.frutas.map((r) => [r[1], r[2], r[0] + ' · ' + r[3]]), la = F.l.map((r) => [r[1], r[2], 'Lácteo ' + r[0].toLowerCase()]);
      const item = (cls, n, r) => `<div class="mi pick"><button class="mi-btn ${cls}" data-n="${n}"><span class="grow">${esc(r[0])}<br><span class="muted small">${esc(r[2])}</span></span><b class="mg-g">${esc(r[1])}</b></button><button class="icon-btn ${cls}-del" data-n="${n}" aria-label="Quitar">✕</button></div>`;
      s.querySelector('#body').innerHTML = `<div class="mg"><div class="mg-head"><b>Fruta</b><span class="mtag ${tagCls(menu.f.length, 2)}">${menu.f.length} / 2 R</span></div>
          ${menu.f.map((k, n) => item('ff', n, fr[k])).join('')}
          ${menu.f.length < 2 ? '<button class="btn sm ghost block" id="fadd">＋ Añadir fruta</button>' : ''}</div>
        <div class="mg"><div class="mg-head"><b>Lácteo</b><span class="mtag ${tagCls(menu.l.length, 1)}">${menu.l.length} / 1 R</span></div>
          ${menu.l.map((k, n) => item('lf', n, la[k])).join('')}
          ${!menu.l.length ? '<button class="btn sm ghost block" id="ladd">＋ Elegir lácteo</button>' : ''}</div>`;
      const sv = () => { menuSave(menu); draw(s); };
      on(s, '.ff', 'click', (b) => listPicker('Fruta', fr, menu.f[+b.dataset.n], (i) => { menu.f[+b.dataset.n] = i; sv(); }));
      on(s, '.ff-del', 'click', (b) => { menu.f.splice(+b.dataset.n, 1); sv(); });
      on(s, '.lf', 'click', (b) => listPicker('Lácteo (1R)', la, menu.l[+b.dataset.n], (i) => { menu.l[+b.dataset.n] = i; sv(); }));
      on(s, '.lf-del', 'click', (b) => { menu.l.splice(+b.dataset.n, 1); sv(); });
      const fa = s.querySelector('#fadd'); if (fa) fa.onclick = () => listPicker('Fruta', fr, null, (i) => { menu.f.push(i); sv(); });
      const lb = s.querySelector('#ladd'); if (lb) lb.onclick = () => listPicker('Lácteo (1R)', la, null, (i) => { menu.l.push(i); sv(); });
    };
    sheet(`<h2>Fruta y lácteo</h2><p class="muted small" style="margin-top:-6px">En cualquier momento del día.</p><div id="body"></div><button class="btn primary block" id="ok" style="margin-top:12px">Listo</button>`, (s) => {
      draw(s);
      s.querySelector('#ok').onclick = closeSheet;
      onSheetClosed(done);
    });
  }

  function viewNutrition(main) {
    const P = window.PLAN_NUTRI, F = window.PLAN_FOODS, G = P.grupos;
    const cols = ['hc', 'pm', 'pg', 'g'];
    const tot = (k) => P.comidas.reduce((a, c) => a + (c.b[k] || 0), 0);
    const cell = (k, v) => v ? `<button class="bk g-${k}" data-g="${k}" data-m="${v}">${v}</button>` : '<span class="bk empty">–</span>';
    const groupInfo = { hc: 'tablas', pm: 'proteina', pg: 'proteina', g: 'grasas', l: 'lacteos', f: 'fruta' };
    main.innerHTML = demoBanner() + `
      <div class="card plan-head"><div><h3>${esc(P.titulo)}</h3><p class="muted small" style="margin:0">${esc(P.autor)}</p></div>${infoBtn('general')}</div>
      <div class="row nut-actions"><button class="btn sm" id="crudo">Crudo ↔ cocido</button><button class="btn sm" id="indic">Indicaciones</button></div>
      <div class="section-title row" style="justify-content:space-between">Comidas del día ${infoBtn('comidas')}</div>
      <div class="card meals">
        <div class="mrow mhead"><span></span>${cols.map((k) => `<span>${G[k].corto}</span>`).join('')}</div>
        ${P.comidas.map((c) => `<div class="mrow"><span class="mname">${esc(c.nombre)}</span>${cols.map((k) => cell(k, c.b[k])).join('')}</div>`).join('')}
        <div class="mrow mtot"><span class="mname">Total</span>${cols.map((k) => `<span>${tot(k)}</span>`).join('')}</div>
        ${P.extras.map((e) => `<button class="mextra" data-g="${e[3]}"><b>${esc(e[0])} · ${e[1]}</b><span class="muted small">${esc(e[2])}</span></button>`).join('')}
        <p class="muted small" style="margin:8px 0 0">Toca un número para ver los gramos de cada alimento.</p>
      </div>
      <div class="section-title">Otras observaciones</div>
      <div class="card"><ul class="obs">${P.observaciones.map((o) => `<li>${esc(o)}</li>`).join('')}</ul></div>
      <div class="section-title">Crea tu menú de hoy</div>
      <div id="menu"></div>
      <div class="section-title">Menús guardados</div>
      <div id="libbox"></div>
      <div class="section-title row" style="justify-content:space-between" id="tablas">Tablas de equivalencias <span id="ginfo">${infoBtn(groupInfo[NUT.g])}</span></div>
      <div class="chips grp">${Object.keys(G).map((k) => `<button class="chip ${k === NUT.g ? 'on' : ''}" data-k="${k}">${G[k].corto}</button>`).join('')}</div>
      <div id="tabla"></div>`;

    const renderTable = () => {
      const k = NUT.g, box = main.querySelector('#tabla');
      main.querySelector('#ginfo').innerHTML = infoBtn(groupInfo[k]);
      main.querySelector('#ginfo .info-btn').onclick = () => showInfo(groupInfo[k]);
      if (k === 'l') {
        box.innerHTML = `<p class="muted small">Cada opción equivale a 1R de lácteos. Pautado entero, pero vale cualquiera, también desnatado.</p>
          ${sortBar()}${['Entero', 'Desnatado'].map((t) => `<div class="section-title">${t}</div>${sortRows(F.l.filter((r) => r[0] === t), (r) => r[1], (r) => r[2]).map(([r]) => `<div class="food"><span>${esc(r[1])}</span><b>${esc(r[2])}</b></div>`).join('')}`).join('')}`;
        bindSort(box, renderTable);
        return;
      }
      if (k === 'f') {
        box.innerHTML = `<p class="muted small">2 raciones al día, en cualquier momento.</p>${P.frutas.map((r) => `<div class="food fruit"><div><b class="fz">${esc(r[0])}</b><span>${esc(r[1])}</span><span class="muted small">${esc(r[3])}</span></div><b>${esc(r[2])}</b></div>`).join('')}`;
        return;
      }
      const ms = multsOf(G[k].max); if (!ms.includes(NUT.m)) NUT.m = ms[ms.length - 1] < NUT.m ? ms[ms.length - 1] : 1;
      const idx = ms.indexOf(NUT.m);
      box.innerHTML = `<div class="mults">${ms.map((x) => `<button class="chip ${x === NUT.m ? 'on' : ''}" data-x="${x}">${fmtX(x)}</button>`).join('')}</div>
        <p class="muted small" style="margin:2px 0 8px">${esc(G[k].nombre)} · ${String(NUT.m).replace('.', ',')} ${NUT.m === 1 ? 'bloque' : 'bloques'} · en crudo</p>
        ${sortBar()}${sortRows(F[k], (r) => r[0], (r) => r[idx + 1]).map(([r]) => `<div class="food"><span>${esc(r[0])}</span><b>${esc(r[idx + 1] || '–')}</b></div>`).join('')}`;
      bindSort(box, renderTable);
      on(box, '.mults .chip', 'click', (b) => { NUT.m = +b.dataset.x; renderTable(); });
      const sel = box.querySelector('.mults .on'); if (sel) sel.scrollIntoView({ block: 'nearest', inline: 'center' });
    };
    const pick = (k, m) => {
      NUT.g = k; if (m) NUT.m = m;
      main.querySelectorAll('.grp .chip').forEach((c) => c.classList.toggle('on', c.dataset.k === k));
      renderTable();
    };
    on(main, '.grp .chip', 'click', (b) => pick(b.dataset.k));
    on(main, '.bk[data-g], .mextra', 'click', (b) => { pick(b.dataset.g, b.dataset.m ? +b.dataset.m : 0); main.querySelector('#tablas').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    on(main, '.plan-head .info-btn, .section-title > .info-btn', 'click', (b) => showInfo(b.dataset.info));
    main.querySelector('#crudo').onclick = showCrudo;
    main.querySelector('#indic').onclick = () => showInfo('indicaciones');
    const mbox = main.querySelector('#menu'); menuCard(mbox);
    libSection(main.querySelector('#libbox'));
    if (!localStorage.getItem(menuKey())) API.getMenu(today()).then((r) => { if (r && r.datos && !localStorage.getItem(menuKey())) { menuSave(r.datos); localStorage.setItem(menuKey() + '_saved', JSON.stringify(r.datos)); if (mbox.isConnected) menuCard(mbox); } }).catch(() => {});
    renderTable();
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
  let SPORTS = [], TPLS = [];
  const sportById = (id) => SPORTS.find((s) => s.id === id) || { nombre: '¿?', color: '#555' };
  const abbr = (n) => n.length <= 4 ? n : n.slice(0, 3);

  async function viewCalendar(main) {
    const range = CAL.range, hid = calFilter();
    let from, to, label;
    if (range === 'month') {
      const first = CAL.date.slice(0, 8) + '01', x = parse(first);
      const last = iso(new Date(x.getFullYear(), x.getMonth() + 1, 0));
      from = monday(first); to = addDays(monday(last), 6);
      label = MONTHS_L[x.getMonth()] + ' ' + x.getFullYear();
    } else {
      from = monday(CAL.date); to = addDays(from, 6);
      label = range === 'week' ? `${fmtShort(from)} – ${fmtShort(to)}` : fmtLong(CAL.date);
    }
    let list = [], logs = [], chs = [], plist = [];
    const pReq = Promise.all([API.partners(), API.sharedWorkouts(from, to)]).catch(() => [[], []]);
    try { [SPORTS, list, logs, chs] = await Promise.all([API.sports(), API.workouts(from, to), API.challengeLogs({ from, to }), API.challenges()]); } catch (e) { fail(e); }
    CHS = chs;
    const [partners, shared] = await pReq;
    PARTNERS = partners.filter((x) => x.me_comparte);
    if (!hid.amigos) plist = shared.filter((w) => PARTNERS.some((x) => x.user_id === w.user_id));
    const byDayP = {}; plist.forEach((w) => (byDayP[w.fecha] = byDayP[w.fecha] || []).push(w));
    try { TPLS = await API.templates(); } catch (e) { TPLS = []; }
    list = list.filter((w) => !hid.sports.includes(w.deporte_id));
    logs = hid.retos ? [] : logs.filter((l) => chs.some((c) => c.id === l.reto_id));
    const byDay = {}; list.forEach((w) => (byDay[w.fecha] = byDay[w.fecha] || []).push(w));
    const logsDay = {}; logs.forEach((l) => (logsDay[l.fecha] = logsDay[l.fecha] || []).push(l));
    const dates = Array.from({ length: 7 }, (_, i) => addDays(monday(CAL.date), i));
    const filtered = hid.sports.length || hid.retos || hid.amigos;
    let body;
    if (range === 'month') {
      const month = CAL.date.slice(0, 7), cells = [];
      for (let d = from; d <= to; d = addDays(d, 1)) cells.push(d);
      body = `<div class="cal-month">${[1, 2, 3, 4, 5, 6, 7].map((i) => `<div class="mh">${DAYS_S[i]}</div>`).join('')}
        ${cells.map((d) => { const ws = byDay[d] || [], ls = logsDay[d] || [];
          return `<button class="mc ${d.slice(0, 7) !== month ? 'out' : ''} ${d === today() ? 'today' : ''}" data-day="${d}"><span class="n">${parse(d).getDate()}</span>
          <span class="dots">${ws.slice(0, 4).map((w) => `<i style="background:${esc(sportById(w.deporte_id).color)}"></i>`).join('')}${(byDayP[d] || []).slice(0, 3).map((w) => `<i class="pt" style="--c:${pColor(w.user_id)}"></i>`).join('')}${ls.length ? '<i class="star">★</i>' : ''}</span></button>`; }).join('')}</div>
        ${periodSummary(list.filter((w) => w.fecha.slice(0, 7) === month), 'del mes', logs.filter((l) => l.fecha.slice(0, 7) === month))}${partnerSummary(plist.filter((w) => w.fecha.slice(0, 7) === month))}`;
    } else if (range === 'week') {
      body = `<div class="cal-week">${dates.map((d) => `<button class="h ${d === today() ? 'today' : ''}" data-day="${d}"><small>${DAYS_S[weekday(d)]}</small>${parse(d).getDate()}</button>`).join('')}
        ${dates.map((d) => `<div class="col" data-add="${d}">${(byDay[d] || []).map((w) => { const s = sportById(w.deporte_id); const t = w.plantilla_id && TPLS.find((x) => x.id === w.plantilla_id); return `<button class="blk" data-w="${w.id}" style="--c:${esc(s.color)}"><b>${esc(abbr(t ? t.nombre : s.nombre))}</b>${w.duracion_min ? `<span>${w.duracion_min}'</span>` : ''}</button>`; }).join('')}
          ${(logsDay[d] || []).map((l) => { const c = chById(l.reto_id); return `<button class="blk reto" data-l="${l.id}" style="--c:${esc(c.color)}"><b>★ ${esc(abbr(c.nombre))}</b><span>${esc(fmtVal(l.valor))}</span></button>`; }).join('')}
          ${(byDayP[d] || []).map((w) => `<button class="blk amigo" data-pw="${esc(w.id)}" style="--c:${pColor(w.user_id)}"><b>${esc(abbr(w.deporte.nombre))}</b><span>${esc(pInitial(w.user_id))}</span></button>`).join('')}</div>`).join('')}</div>
        ${periodSummary(list, 'de la semana', logs)}${partnerSummary(plist)}`;
    } else {
      const day = byDay[CAL.date] || [], dl = logsDay[CAL.date] || [], dp = byDayP[CAL.date] || [];
      DAYSETS = {}; try { (await API.setsFor(day.map((w) => w.id))).forEach((x) => (DAYSETS[x.entreno_id] = DAYSETS[x.entreno_id] || []).push(x)); } catch (e) { /* sin tabla de series todavía */ }
      body = dayChips(dates) + (day.length || dl.length || dp.length ? `<div class="wlist">${day.map(workoutCard).join('')}${dl.map(logCard).join('')}${dp.map(partnerCard).join('')}</div>`
        : `<div class="empty-state" style="margin-top:12px">Sin entrenos este día.<br><span class="small">Pulsa «＋ Añadir» para apuntar uno.</span></div>`);
    }
    main.innerHTML = demoBanner() + `
      <div class="toolbar"><div class="seg" id="rng"><button data-r="day" class="${range === 'day' ? 'on' : ''}">Día</button><button data-r="week" class="${range === 'week' ? 'on' : ''}">Semana</button><button data-r="month" class="${range === 'month' ? 'on' : ''}">Mes</button></div>
        <button class="btn sm primary" id="add">＋ Añadir</button></div>
      <div class="weeknav"><button class="icon-btn" data-nav="-1" aria-label="Anterior">‹</button><span class="label">${esc(label)}</span><button class="icon-btn" data-nav="1" aria-label="Siguiente">›</button></div>
      <div class="row" style="margin-bottom:10px"><button class="btn sm ${filtered ? 'primary' : 'ghost'} grow" id="filt">${filtered ? 'Filtro activo' : 'Filtrar'}</button>${CAL.date !== today() ? '<button class="btn sm ghost grow" id="hoy">Ir a hoy</button>' : ''}</div>
      ${PARTNERS.length && !hid.amigos ? `<div class="legend"><span><i style="background:${esc(TEMA_C[ME.tema] || TEMA_C.lila)}"></i>Tú</span>${PARTNERS.map((x) => `<span><i class="pt" style="--c:${pColor(x.user_id)}"></i>${esc(x.nombre)}</span>`).join('')}</div>` : ''}
      ${body}`;
    const rerender = () => viewCalendar(main);
    on(main, '[data-pw]', 'click', (b) => partnerSheet(plist.find((w) => w.id === b.dataset.pw)));
    on(main, '#rng button', 'click', (b) => { CAL.range = b.dataset.r; localStorage.setItem('ne_cal_range', CAL.range); rerender(); });
    on(main, '[data-nav]', 'click', (b) => {
      const n = +b.dataset.nav;
      if (range === 'month') { const x = parse(CAL.date); CAL.date = iso(new Date(x.getFullYear(), x.getMonth() + n, 1)); }
      else CAL.date = addDays(CAL.date, (range === 'week' ? 7 : 1) * n);
      rerender();
    });
    on(main, '[data-day]', 'click', (b) => { CAL.date = b.dataset.day; if (range !== 'day') { CAL.range = 'day'; localStorage.setItem('ne_cal_range', 'day'); } rerender(); });
    on(main, '[data-w]', 'click', (b) => workoutSheet(list.find((w) => w.id === b.dataset.w), rerender));
    on(main, '[data-l]', 'click', (b) => { const l = logs.find((x) => x.id === b.dataset.l); logSheet(chById(l.reto_id), l, rerender); });
    on(main, '.col[data-add]', 'click', (el) => { if (!el.children.length) { CAL.date = el.dataset.add; addChooser(el.dataset.add, rerender); } });
    main.querySelector('#add').onclick = () => addChooser(CAL.date, rerender);
    main.querySelector('#filt').onclick = () => filterSheet(rerender);
    const h = main.querySelector('#hoy'); if (h) h.onclick = () => { CAL.date = today(); rerender(); };
  }

  const MONTHS_L = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  let CHS = [];
  const chById = (id) => CHS.find((c) => c.id === id) || { nombre: 'Reto', unidad: '', color: '#b026ff' };
  const fmtVal = (v) => (+v).toString().replace('.', ',');
  const calFilter = () => { try { return Object.assign({ sports: [], retos: false, amigos: false }, JSON.parse(localStorage.getItem('ne_cal_filter'))); } catch (e) { return { sports: [], retos: false, amigos: false }; } };

  // ---- Entrenos de compañeros que te los comparten (solo lectura)
  let PARTNERS = [];
  const partnerOf = (id) => PARTNERS.find((x) => x.user_id === id) || { nombre: 'Compañero', tema: 'verde' };
  // Su color de app; si coincide con el tuyo, el otro, para distinguirlos
  const pColor = (id) => { const t = partnerOf(id).tema; return TEMA_C[t === ME.tema ? (ME.tema === 'verde' ? 'lila' : 'verde') : t] || TEMA_C.verde; };
  const pInitial = (id) => (partnerOf(id).nombre || '?').trim().charAt(0).toUpperCase();
  const pBits = (w) => [w.hora, w.duracion_min ? hm(w.duracion_min) : null, w.distancia_km ? (+w.distancia_km).toString().replace('.', ',') + ' km' : null, w.intensidad ? 'Intensidad ' + w.intensidad + '/10' : null].filter(Boolean);
  function partnerCard(w) {
    const c = pColor(w.user_id);
    return `<button class="wcard amigo" data-pw="${esc(w.id)}" style="--c:${c}"><span class="bar"></span><span class="grow"><b><span class="who" style="--c:${c}">${esc(partnerOf(w.user_id).nombre)}</span>${esc(w.deporte.nombre)}</b>
      <span class="muted small">${esc(pBits(w).join(' · ')) || 'Sin detalles'}</span>${w.notas ? `<span class="small note">${esc(w.notas)}</span>` : ''}</span><span class="chev">${I.chev}</span></button>`;
  }
  function partnerSheet(w) {
    if (!w) return;
    const p = partnerOf(w.user_id), c = pColor(w.user_id);
    sheet(`<h2><span class="who" style="--c:${c}">${esc(p.nombre)}</span>${esc(w.deporte.nombre)}</h2>
      <p class="muted small" style="margin-top:-6px">${esc(fmtLong(w.fecha))}${w.hora ? ' · ' + esc(w.hora) : ''}</p>
      <div><div class="sumlist">${[['Duración', w.duracion_min ? hm(w.duracion_min) : null], ['Distancia', w.distancia_km ? (+w.distancia_km).toString().replace('.', ',') + ' km' : null], ['Intensidad', w.intensidad ? w.intensidad + '/10' : null]].filter((x) => x[1]).map((x) => `<div class="sumrow"><span class="grow">${x[0]}</span><b>${esc(x[1])}</b></div>`).join('') || '<div class="muted small">Sin detalles</div>'}</div>
      ${w.notas ? `<p class="small note" style="margin:10px 0 0;white-space:pre-wrap">${esc(w.notas)}</p>` : ''}</div>
      <p class="muted small">Es un entreno de ${esc(p.nombre)}: solo puedes verlo.</p>`);
  }
  function partnerSummary(plist) {
    if (!PARTNERS.length || !plist.length) return '';
    return `<div class="sumlist" style="margin-top:8px">${PARTNERS.map((x) => { const l = plist.filter((w) => w.user_id === x.user_id); if (!l.length) return '';
      return `<div class="sumrow"><i style="background:transparent;border:2px solid ${pColor(x.user_id)};box-sizing:border-box"></i><span class="grow">${esc(x.nombre)}</span><span class="muted small">${l.length} · ${esc(hm(l.reduce((a, w) => a + (w.duracion_min || 0), 0)))}</span></div>`; }).join('')}</div>`;
  }

  function logCard(l) {
    const c = chById(l.reto_id);
    return `<button class="wcard" data-l="${l.id}" style="--c:${esc(c.color)}"><span class="bar"></span><span class="grow"><b>★ ${esc(c.nombre)}</b>
      <span class="muted small">${esc(fmtVal(l.valor))} ${esc(c.unidad)} · Reto</span>${l.nota ? `<span class="small note">${esc(l.nota)}</span>` : ''}</span><span class="chev">${I.chev}</span></button>`;
  }

  // ＋ Añadir: entreno o, si hay retos, también apuntar un reto
  function addChooser(fecha, done) {
    const active = CHS.filter((c) => c.activo);
    if (!active.length) return workoutSheet({ fecha }, done);
    sheet(`<h2>¿Qué quieres apuntar?</h2><p class="muted small" style="margin-top:-6px">${esc(fmtLong(fecha))}</p>
      <button class="list-item" id="w"><span class="grow"><b>Entreno</b><br><span class="muted small">CrossFit, gym, correr…</span></span><span class="chev">${I.chev}</span></button>
      ${active.map((c) => `<button class="list-item" data-c="${c.id}"><i class="dot" style="background:${esc(c.color)}"></i><span class="grow"><b>★ ${esc(c.nombre)}</b><br><span class="muted small">Reto · ${esc(c.unidad)}</span></span><span class="chev">${I.chev}</span></button>`).join('')}`, (s) => {
      s.querySelector('#w').onclick = () => workoutSheet({ fecha }, done);
      on(s, '[data-c]', 'click', (b) => logSheet(chById(b.dataset.c), { fecha }, done));
    });
  }

  function filterSheet(done) {
    const f = calFilter();
    sheet(`<h2>Qué ver en el calendario</h2>
      ${SPORTS.map((s) => `<label class="check fl"><input type="checkbox" data-s="${s.id}" ${f.sports.includes(s.id) ? '' : 'checked'}><i class="dot" style="background:${esc(s.color)}"></i>${esc(s.nombre)}</label>`).join('')}
      <label class="check fl"><input type="checkbox" id="fr" ${f.retos ? '' : 'checked'}><i class="dot" style="background:#fff"></i>★ Retos</label>
      ${PARTNERS.length ? `<label class="check fl"><input type="checkbox" id="fa" ${f.amigos ? '' : 'checked'}><i class="dot" style="background:transparent;border:2px solid ${pColor(PARTNERS[0].user_id)};box-sizing:border-box"></i>Entrenos de ${esc(PARTNERS.map((x) => x.nombre).join(' y '))}</label>` : ''}
      <div class="row" style="margin-top:14px"><button class="btn grow" id="all">Ver todo</button><button class="btn primary grow" id="ok">Aplicar</button></div>`, (s) => {
      s.querySelector('#all').onclick = () => { localStorage.removeItem('ne_cal_filter'); closeSheet(); done(); };
      s.querySelector('#ok').onclick = () => {
        const nf = { sports: [...s.querySelectorAll('[data-s]')].filter((c) => !c.checked).map((c) => c.dataset.s), retos: !s.querySelector('#fr').checked, amigos: !!(s.querySelector('#fa') && !s.querySelector('#fa').checked) };
        localStorage.setItem('ne_cal_filter', JSON.stringify(nf)); closeSheet(); done();
      };
    });
  }

  function dayChips(dates) {

    return `<div class="daychips">${dates.map((d) => `<button data-day="${d}" class="${d === CAL.date ? 'on' : ''} ${d === today() ? 'today' : ''}"><small>${DAYS_S[weekday(d)]}</small>${parse(d).getDate()}</button>`).join('')}</div>`;
  }

  function workoutCard(w) {
    const s = sportById(w.deporte_id);
    const bits = [w.hora, w.duracion_min ? hm(w.duracion_min) : null, w.distancia_km ? (+w.distancia_km).toString().replace('.', ',') + ' km' : null, w.intensidad ? 'Intensidad ' + w.intensidad + '/10' : null].filter(Boolean);
    const t = w.plantilla_id && TPLS.find((x) => x.id === w.plantilla_id);
    return `<button class="wcard" data-w="${w.id}" style="--c:${esc(s.color)}"><span class="bar"></span><span class="grow"><b>${esc(s.nombre)}${t ? ' · ' + esc(t.nombre) : ''}</b>
      <span class="muted small">${esc(bits.join(' · ')) || 'Sin detalles'}</span>${exSummary(w.id)}${w.notas ? `<span class="small note">${esc(w.notas)}</span>` : ''}</span><span class="chev">${I.chev}</span></button>`;
  }

  function periodSummary(list, what, logs) {
    logs = logs || [];
    if (!list.length && !logs.length) return `<div class="empty-state" style="margin-top:14px">Sin entrenos ${what === 'del mes' ? 'este mes' : 'esta semana'}.<br><span class="small">Pulsa «＋ Añadir» para apuntar uno.</span></div>`;
    return `<div class="section-title">Resumen ${what}</div>` + statsBlock(list) + (logs.length ? `<div class="sumlist" style="margin-top:8px">${Object.entries(logs.reduce((a, l) => ((a[l.reto_id] = (a[l.reto_id] || 0) + 1), a), {})).map(([id, n]) => { const c = chById(id); return `<div class="sumrow"><i style="background:${esc(c.color)}"></i><span class="grow">★ ${esc(c.nombre)}</span><span class="muted small">${n} ${n === 1 ? 'día' : 'días'}</span></div>`; }).join('')}</div>` : '');
  }

  function statsBlock(list) {
    const total = list.reduce((a, w) => a + (w.duracion_min || 0), 0);
    const days = new Set(list.map((w) => w.fecha)).size;
    const by = {}; list.forEach((w) => { const x = (by[w.deporte_id] = by[w.deporte_id] || { n: 0, min: 0 }); x.n++; x.min += w.duracion_min || 0; });
    return `<div class="stat-row" style="margin-top:0"><div class="stat"><b>${list.length}</b><span>entrenos</span></div><div class="stat"><b>${days}</b><span>días</span></div><div class="stat"><b>${esc(hmShort(total))}</b><span>en total</span></div></div>
      ${list.length ? `<div class="sumlist">${Object.entries(by).sort((a, b) => b[1].n - a[1].n || b[1].min - a[1].min).map(([id, x]) => { const s = sportById(id); return `<div class="sumrow"><i style="background:${esc(s.color)}"></i><span class="grow">${esc(s.nombre)}</span><span class="muted small">${x.n} · ${esc(hm(x.min))}</span></div>`; }).join('')}</div>` : ''}`;
  }

  // La distancia solo se pide al correr
  const isRun = (id) => /^corr/.test(norm(sportById(id).nombre));
  function workoutSheet(w, done) {
    w = Object.assign({}, w);
    const opts = SPORTS.filter((s) => s.activo || s.id === w.deporte_id);
    if (!w.deporte_id && opts[0]) w.deporte_id = null;
    sheet(`<h2>${w.id ? 'Editar entreno' : 'Nuevo entreno'}</h2><form id="wf">
      <div class="field"><span>Deporte</span><div class="sportpick">${opts.map((s) => `<button type="button" data-s="${s.id}" class="${s.id === w.deporte_id ? 'on' : ''}" style="--c:${esc(s.color)}">${esc(s.nombre)}</button>`).join('')}</div></div>
      <div class="field" id="tplf" hidden><span>Entreno</span><div class="sportpick" id="tplpick"></div><div id="tplmsg" class="small" style="margin-top:6px"></div></div>
      <div class="grid2">
        <label class="field"><span>Fecha</span><input type="date" id="fecha" value="${esc(w.fecha)}" required></label>
        <label class="field"><span>Hora (opcional)</span><input type="time" id="hora" value="${esc(w.hora || '')}"></label>
        <label class="field"><span>Duración (min)</span><input type="number" id="dur" inputmode="numeric" min="1" max="1440" value="${esc(w.duracion_min || '')}"></label>
        <label class="field" id="kmf" ${isRun(w.deporte_id) ? '' : 'hidden'}><span>Distancia (km)</span><input type="text" id="km" inputmode="decimal" autocomplete="off" pattern="[0-9]+([.,][0-9]+)?" value="${w.distancia_km ? esc(String(w.distancia_km).replace('.', ',')) : ''}"></label>
      </div>
      <div class="field"><span>Intensidad <b id="ival">${w.intensidad ? w.intensidad + '/10' : '—'}</b></span><div class="intens">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => `<button type="button" data-i="${n}" class="${n === w.intensidad ? 'on' : ''}">${n}</button>`).join('')}</div></div>
      <div class="field"><span>Ejercicios y series</span><div id="exbox"><div class="muted small">Cargando…</div></div></div>
      <label class="field"><span>Notas</span><textarea id="notas" rows="3" maxlength="1000">${esc(w.notas || '')}</textarea></label>
      ${w.id ? '<button type="button" class="btn danger block" id="del" style="margin-top:8px">Borrar entreno</button>' : ''}
    </form>`, (s) => {
      // Guardar siempre visible arriba, en la cabecera fija de la ventana
      s.querySelector('.sheet-top').insertAdjacentHTML('beforeend', '<button class="btn primary sm top-save" id="save" form="wf">Guardar entreno</button>');
      const exs = exerciseEditor(s.querySelector('#exbox'), w, () => s.querySelector('#fecha').value);
      // Entreno base: los del deporte elegido, o ninguno
      let tpls = null;
      const paintTpl = () => {
        const f = s.querySelector('#tplf'), own = (tpls || []).filter((t) => t.deporte_id === w.deporte_id && (t.activo || t.id === w.plantilla_id));
        f.hidden = !tpls || !w.deporte_id || !own.length;
        const c = esc(sportById(w.deporte_id).color);
        s.querySelector('#tplpick').innerHTML = `<button type="button" data-t="" class="${!w.plantilla_id ? 'on' : ''}" style="--c:${c}">Ninguno</button>` + own.map((t) => `<button type="button" data-t="${t.id}" class="${t.id === w.plantilla_id ? 'on' : ''}" style="--c:${c}">${esc(t.nombre)}</button>`).join('');
      };
      const pickTpl = (id) => {
        w.plantilla_id = id || null; paintTpl();
        const t = tpls.find((x) => x.id === w.plantilla_id), msg = s.querySelector('#tplmsg');
        msg.innerHTML = '';
        if (!t) return exs.setTpl(null);
        if (exs.setTpl(t)) return;
        msg.innerHTML = `<button type="button" class="link" id="tplload">Cambiar mis ejercicios por los de ${esc(t.nombre)}</button>`;
        msg.querySelector('#tplload').onclick = () => { exs.setTpl(t, true); msg.innerHTML = ''; };
      };
      s.querySelector('#tplpick').addEventListener('click', (ev) => { const b = ev.target.closest('button'); if (b) pickTpl(b.dataset.t); });
      (async () => {
        try { tpls = await API.templates(); TPLS = tpls; w.plantilla_id = w.plantilla_id || null; } catch (e) { tpls = null; delete w.plantilla_id; }
        paintTpl();
        const t = tpls && tpls.find((x) => x.id === w.plantilla_id);
        if (t) exs.setTpl(t, !w.id);
      })();
      on(s, '.sportpick:not(#tplpick) button', 'click', (b) => {
        w.deporte_id = b.dataset.s; s.querySelectorAll('.sportpick:not(#tplpick) button').forEach((x) => x.classList.toggle('on', x === b)); s.querySelector('#kmf').hidden = !isRun(w.deporte_id);
        if (tpls) { const t = tpls.find((x) => x.id === w.plantilla_id); if (t && t.deporte_id !== w.deporte_id) pickTpl(''); else paintTpl(); }
      });
      on(s, '.intens button', 'click', (b) => {
        const n = +b.dataset.i; w.intensidad = w.intensidad === n ? null : n;
        s.querySelectorAll('.intens button').forEach((x) => x.classList.toggle('on', +x.dataset.i === w.intensidad));
        s.querySelector('#ival').textContent = w.intensidad ? w.intensidad + '/10' : '—';
      });
      s.querySelector('#wf').onsubmit = async (e) => {
        e.preventDefault();
        if (!w.deporte_id) return toast('Elige un deporte', true);
        const b = s.querySelector('#save'); b.disabled = true;
        try {
          const saved = await API.saveWorkout(Object.assign(w, { fecha: s.querySelector('#fecha').value, hora: s.querySelector('#hora').value || null,
            duracion_min: +s.querySelector('#dur').value || null, distancia_km: isRun(w.deporte_id) ? +s.querySelector('#km').value.replace(',', '.') || null : null, notas: s.querySelector('#notas').value.trim() || null }));
          w.id = w.id || (saved && saved.id);
          if (exs.ready()) await API.replaceSets(w.id, exs.rows());
          CAL.date = w.fecha; closeSheet(); toast('Entreno guardado'); done();
        } catch (err) { fail(err); b.disabled = false; }
      };
      const del = s.querySelector('#del');
      if (del) del.onclick = () => confirmSheet('¿Borrar este entreno?', 'No se puede deshacer.', 'Borrar', async () => { await API.deleteWorkout(w.id); toast('Entreno borrado'); done(); });
    });
  }

  // ---------------------------------------------------------------- EJERCICIOS Y SERIES DEL ENTRENO
  let DAYSETS = {};
  function exSummary(id) {
    const rows = DAYSETS[id]; if (!rows || !rows.length) return '';
    const names = [...new Set(rows.map((x) => x.ejercicio_nombre))];
    return `<span class="small exsum">🏋 ${names.length} ${names.length === 1 ? 'ejercicio' : 'ejercicios'} · ${rows.length} ${rows.length === 1 ? 'serie' : 'series'}<br><span class="muted">${esc(names.slice(0, 3).join(', '))}${names.length > 3 ? '…' : ''}</span></span>`;
  }
  const dec = (v) => (v == null || v === '' ? '' : String(v).replace('.', ','));
  const toNum = (v) => { v = String(v == null ? '' : v).trim().replace(',', '.'); return v === '' || isNaN(+v) ? null : +v; };
  const setTxt = (x) => (x.kg != null ? dec(x.kg) + ' kg' : '') + (x.kg != null && x.reps != null ? ' × ' : '') + (x.reps != null ? x.reps : '') + (x.rpe != null && x.rpe !== '' ? ' · RIR ' + dec(x.rpe) : '') || '—';

  // Pauta de un ejercicio del entreno base: «4 × 6-8 · RIR 2 · 2'»
  const pautaTxt = (p) => [(p.series || 1) + ' × ' + (p.reps || '?'), p.rir ? 'RIR ' + p.rir : '', p.descanso ? 'desc. ' + p.descanso : '', p.ss ? 'superserie con el siguiente' : '', p.nota || ''].filter(Boolean).join(' · ');
  // Doble progresión: si la última vez todas las series llegaron al tope del rango de reps, toca subir peso
  const toca = (p, sets) => { const m = String(p.reps || '').match(/(\d+)\D*$/); if (!m) return false; const top = +m[1], done = sets.filter((x) => x.reps != null);
    return done.length >= (p.series || 1) && done.every((x) => x.reps >= top); };
  // Editor de ejercicios dentro de la ficha del entreno. Devuelve { ready, rows, setTpl }.
  function exerciseEditor(box, w, getFecha) {
    let list = [], ready = false, pendingTpl = null;
    const paint = () => {
      box.innerHTML = list.map((e, i) => `<div class="exb" data-e="${i}">
        ${e.ssPrev ? '<div class="ssmark small">↳ superserie con el anterior</div>' : ''}
        <div class="exh"><b class="grow">${esc(e.ejercicio_nombre)}</b>${e.video ? `<a class="yt sm" href="${esc(e.video)}" target="_blank" rel="noopener" aria-label="Vídeo">${YT}</a>` : ''}<button type="button" class="icon-btn sm" data-rm="${i}" aria-label="Quitar ejercicio">✕</button></div>
        ${e.pauta ? `<div class="pauta small">${esc(pautaTxt(e.pauta))}</div>` : ''}
        ${e.last ? `<div class="last small"><span class="muted">Última vez (${esc(fmtShort(e.last.fecha))}):</span> ${esc(e.last.sets.map(setTxt).join(' · '))} <button type="button" class="link" data-copy="${i}">Copiar</button>${e.pauta && toca(e.pauta, e.last.sets) ? '<br><b class="up">↑ Llegaste al tope de reps: toca subir peso</b>' : ''}</div>` : ''}
        <div class="setrow head"><span>#</span><span>kg</span><span>reps</span><span>RIR</span><span></span></div>
        ${e.sets.map((x, j) => `<div class="setrow"><span class="n">${j + 1}</span>
          <input type="text" inputmode="decimal" autocomplete="off" data-f="kg" data-j="${j}" value="${esc(dec(x.kg))}" aria-label="kg serie ${j + 1}">
          <input type="text" inputmode="numeric" autocomplete="off" data-f="reps" data-j="${j}" value="${esc(x.reps == null ? '' : x.reps)}" aria-label="reps serie ${j + 1}">
          <input type="text" inputmode="decimal" autocomplete="off" data-f="rpe" data-j="${j}" value="${esc(dec(x.rpe))}" aria-label="RIR serie ${j + 1}">
          <button type="button" class="icon-btn sm" data-rs="${j}" aria-label="Quitar serie">−</button></div>`).join('')}
        <button type="button" class="btn sm ghost block" data-adds="${i}">＋ Serie</button></div>`).join('')
        + `<button type="button" class="btn sm block" id="addex">＋ Añadir ejercicio</button>`;
    };
    const loadLast = async (e) => { try { e.last = await API.lastSets(e.ejercicio_id, e.ejercicio_nombre, getFecha() || today()); } catch (err) { e.last = null; } };
    box.addEventListener('input', (ev) => {
      const t = ev.target, b = t.closest('.exb'); if (!b || !t.dataset.f) return;
      list[+b.dataset.e].sets[+t.dataset.j][t.dataset.f] = t.value;
    });
    box.addEventListener('click', async (ev) => {
      const t = ev.target.closest('button'); if (!t) return;
      const b = t.closest('.exb'), e = b ? list[+b.dataset.e] : null;
      if (t.id === 'addex') return exercisePicker(async (pick) => { const ne = Object.assign(pick, { sets: [{}] }); list.push(ne); paint(); await loadLast(ne); paint(); });
      if (t.dataset.rm != null) { list.splice(+t.dataset.rm, 1); paint(); }
      else if (t.dataset.rs != null) { e.sets.splice(+t.dataset.rs, 1); if (!e.sets.length) e.sets.push({}); paint(); }
      else if (t.dataset.adds != null) { const l = e.sets[e.sets.length - 1] || {}; e.sets.push({ kg: l.kg, reps: l.reps }); paint(); }
      else if (t.dataset.copy != null) { e.sets = e.last.sets.map((x) => ({ kg: x.kg, reps: x.reps, rpe: x.rpe })); paint(); }
    });
    (async () => {
      try {
        const rows = w.id ? await API.setsFor([w.id]) : [];
        rows.forEach((x) => {
          let e = list.find((y) => y.orden === x.orden && y.ejercicio_nombre === x.ejercicio_nombre);
          if (!e) { const lib = (BIB.list || []).find((y) => y.id === x.ejercicio_id); list.push((e = { ejercicio_id: x.ejercicio_id, ejercicio_nombre: x.ejercicio_nombre, orden: x.orden, video: lib && lib.video, sets: [] })); }
          e.sets.push({ kg: x.kg, reps: x.reps, rpe: x.rpe });
        });
        if (!BIB.list) { try { BIB.list = await API.exercises(); } catch (e) { BIB.list = []; } }
        ready = true; paint();
        if (pendingTpl) { setTpl(pendingTpl[0], pendingTpl[1]); pendingTpl = null; }
        await Promise.all(list.map(loadLast)); paint();
      } catch (err) { box.innerHTML = '<div class="muted small">Las series aún no están disponibles (falta ejecutar 06_series.sql).</div>'; }
    })();
    const libMatch = (n) => (BIB.list || []).find((y) => norm(y.nombre) === norm(n));
    // Pone la pauta del entreno base. Si no hay ejercicios (o force), carga sus ejercicios. Devuelve true si los cargó.
    const setTpl = (t, force) => {
      const blank = (x) => [x.kg, x.reps, x.rpe].every((v) => v == null || v === '');
      const empty = list.every((e) => e.sets.every(blank));
      if (!t) { list.forEach((e) => { e.pauta = null; e.ssPrev = false; }); paint(); return true; }
      const ej = t.ejercicios || [];
      if (force || empty) {
        list = ej.map((p, i) => { const lib = p.ejercicio_id ? (BIB.list || []).find((y) => y.id === p.ejercicio_id) : libMatch(p.nombre);
          return { ejercicio_id: lib ? lib.id : null, ejercicio_nombre: p.nombre, video: lib && lib.video, pauta: p, ssPrev: !!(ej[i - 1] && ej[i - 1].ss), sets: Array.from({ length: p.series || 1 }, () => ({})) }; });
        paint(); Promise.all(list.map(loadLast)).then(paint);
        return true;
      }
      list.forEach((e) => { const k = ej.findIndex((p) => norm(p.nombre) === norm(e.ejercicio_nombre)); e.pauta = k >= 0 ? ej[k] : null; e.ssPrev = k > 0 && !!ej[k - 1].ss; });
      paint(); return false;
    };
    return {
      setTpl: (t, force) => { if (!ready) { pendingTpl = [t, force]; return true; } return setTpl(t, force); },
      ready: () => ready,
      rows: () => {
        const out = [];
        list.forEach((e, i) => {
          const sets = e.sets.map((x) => ({ kg: toNum(x.kg), reps: toNum(x.reps) == null ? null : Math.round(toNum(x.reps)), rpe: toNum(x.rpe) })).filter((x) => x.kg != null || x.reps != null || x.rpe != null);
          (sets.length ? sets : [{}]).forEach((x, j) => out.push(Object.assign({ ejercicio_id: e.ejercicio_id || null, ejercicio_nombre: e.ejercicio_nombre, orden: i, serie: j + 1 }, x)));
        });
        return out;
      },
    };
  }

  // Selector de ejercicio (se abre encima de la ficha del entreno)
  async function exercisePicker(onPick) {
    const root = document.createElement('div'); document.body.appendChild(root);
    const close = () => root.remove();
    root.innerHTML = `<div class="sheet-back top"><div class="sheet">${SHEET_TOP}<h2 style="margin:0">Añadir ejercicio</h2>
      <input id="q" type="search" placeholder="Busca por nombre o #hashtag" autocomplete="off" style="margin:12px 0 8px">
      <div id="res" class="picklist"><div class="muted small">Cargando biblioteca…</div></div></div></div>`;
    sheetControls(root.firstChild, close);
    if (!BIB.list) { try { BIB.list = await API.exercises(); } catch (e) { BIB.list = []; } }
    const q = root.querySelector('#q'), res = root.querySelector('#res');
    const draw = () => {
      const { tags, words } = parseQuery(q.value);
      let found = BIB.list.filter((e) => { const et = (e.tags || []).map(norm), n = norm(e.nombre);
        return tags.every((t, i) => et.some((x) => x === t || (i === tags.length - 1 && x.startsWith(t)))) && words.every((w) => n.includes(w) || et.includes(w)); });
      if (!q.value.trim()) found = found.filter((e) => e.favorito).concat(found.filter((e) => !e.favorito));
      const free = q.value.trim().replace(/#\S*/g, '').trim();
      res.innerHTML = found.slice(0, 40).map((e) => `<button type="button" class="list-item" data-id="${e.id}">${e.favorito ? '★ ' : ''}<span class="grow">${esc(e.nombre)}<br><span class="muted small">${esc((e.tags || []).slice(0, 4).map((t) => '#' + t).join(' '))}</span></span>${e.video ? '<span class="muted small">▶</span>' : ''}</button>`).join('')
        + (free && !BIB.list.some((e) => norm(e.nombre) === norm(free)) ? `<button type="button" class="list-item" data-free="1"><span class="grow">＋ Usar «${esc(free)}»<br><span class="muted small">Ejercicio libre, sin guardarlo en la biblioteca</span></span></button>` : '')
        + (!found.length && !free ? '<div class="muted small">Sin resultados.</div>' : '')
        + (found.length > 40 ? `<div class="muted small" style="padding:8px 0">${found.length - 40} más: afina la búsqueda.</div>` : '');
    };
    q.oninput = draw; draw();
    res.addEventListener('click', (ev) => {
      const b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.free) { onPick({ ejercicio_id: null, ejercicio_nombre: q.value.trim().replace(/#\S*/g, '').trim().slice(0, 160) }); }
      else { const e = BIB.list.find((x) => x.id === b.dataset.id); onPick({ ejercicio_id: e.id, ejercicio_nombre: e.nombre.slice(0, 160), video: e.video }); }
      close();
    });
    setTimeout(() => q.focus(), 50);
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

  // ---------------------------------------------------------------- BIBLIOTECA
  const BIB = { q: '', cat: '', fav: false, vid: false, limit: 60, list: null };
  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const YT = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';

  function parseQuery(q) {
    const tags = [], words = [];
    norm(q).split(/\s+/).filter(Boolean).forEach((t) => { if (t.startsWith('#')) { if (t.length > 1) tags.push(t.slice(1)); } else words.push(t); });
    return { tags, words };
  }
  function filterExercises(list) {
    const { tags, words } = parseQuery(BIB.q);
    return list.filter((e) => {
      if (BIB.fav && !e.favorito) return false;
      if (BIB.vid && !e.video) return false;
      if (BIB.cat && !(e.categorias || []).includes(BIB.cat)) return false;
      const et = (e.tags || []).map(norm);
      // Varios hashtags = el ejercicio tiene que tenerlos TODOS (un # a medio escribir vale como prefijo)
      if (!tags.every((t, i) => et.some((x) => x === t || (i === tags.length - 1 && x.startsWith(t))))) return false;
      const n = norm(e.nombre);
      return words.every((w) => n.includes(w) || et.includes(w));
    });
  }

  async function viewLibrary(main) {
    if (!BIB.list) { main.innerHTML = '<div class="splash" style="min-height:40vh"><img src="assets/icon-192.png" alt="" style="width:56px"></div>'; try { BIB.list = await API.exercises(); } catch (e) { fail(e); BIB.list = []; } }
    const all = BIB.list;
    if (!all.length) {
      main.innerHTML = demoBanner() + `<div class="empty-state"><div class="ic">${I.bib}</div><h3 style="color:#fff;margin-bottom:6px">Tu biblioteca está vacía</h3>
        <p style="margin:0 0 12px">Importa el archivo <b>importar_biblioteca.json</b> con tus 1.472 ejercicios, o crea los tuyos.</p>
        <button class="btn primary" id="imp">Importar biblioteca</button> <button class="btn" id="newx" style="margin-top:8px">＋ Ejercicio</button></div>`;
      main.querySelector('#imp').onclick = () => importLibrary(() => viewLibrary(main));
      main.querySelector('#newx').onclick = () => exerciseSheet({ categorias: [], tags: [] }, () => viewLibrary(main));
      return;
    }
    const cats = [...new Set(all.flatMap((e) => e.categorias || []))].sort((a, b) => a.localeCompare(b));
    main.innerHTML = demoBanner() + `<div class="searchbox"><input id="q" type="search" placeholder="Busca o escribe #tobillo #pliometria" value="${esc(BIB.q)}" autocomplete="off" autocapitalize="none" spellcheck="false"><button id="clr" class="${BIB.q ? '' : 'hidden'}" aria-label="Borrar búsqueda">✕</button></div>
      <div class="tagsug" id="sug"></div>
      <div class="row filters"><select id="cat"><option value="">Todas las categorías</option>${cats.map((c) => `<option ${c === BIB.cat ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>
        <button class="chip ${BIB.fav ? 'on' : ''}" id="fav">★ Favoritos</button><button class="chip ${BIB.vid ? 'on' : ''}" id="vid">${YT} Vídeo</button></div>
      <div class="row" style="justify-content:space-between;margin:6px 0 8px"><span class="muted small" id="count"></span><button class="btn sm ghost" id="newx">＋ Ejercicio</button></div>
      <div id="res"></div>`;
    const $q = main.querySelector('#q'), $res = main.querySelector('#res'), $sug = main.querySelector('#sug');
    const tagCount = {}; all.forEach((e) => (e.tags || []).forEach((t) => (tagCount[t] = (tagCount[t] || 0) + 1)));
    const popular = Object.keys(tagCount).sort((a, b) => tagCount[b] - tagCount[a]);
    const renderSug = () => {
      const last = BIB.q.split(/\s+/).pop() || '';
      const used = parseQuery(BIB.q).tags;
      const pref = last.startsWith('#') ? norm(last.slice(1)) : null;
      // Sugerencias: si escribes #to… muestra los que empiezan así; si no, los hashtags más usados en los resultados
      let opts;
      if (pref !== null) opts = popular.filter((t) => norm(t).startsWith(pref) && norm(t) !== pref && !used.includes(t));
      else { const cnt = {}; filterExercises(all).forEach((e) => (e.tags || []).forEach((t) => { if (!used.includes(t)) cnt[t] = (cnt[t] || 0) + 1; })); opts = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]); }
      $sug.innerHTML = opts.slice(0, 14).map((t) => `<button data-tag="${esc(t)}">#${esc(t)}</button>`).join('');
      on($sug, '[data-tag]', 'click', (b) => {
        const parts = BIB.q.split(/\s+/).filter(Boolean);
        if (parts.length && parts[parts.length - 1].startsWith('#')) parts.pop();
        parts.push('#' + b.dataset.tag); BIB.q = parts.join(' ') + ' '; $q.value = BIB.q; BIB.limit = 60; refresh(); $q.focus();
      });
    };
    const renderRes = () => {
      const res = filterExercises(all);
      main.querySelector('#count').textContent = res.length === 1 ? '1 ejercicio' : res.length.toLocaleString('es-ES') + ' ejercicios';
      $res.innerHTML = res.length ? `<div class="exlist">${res.slice(0, BIB.limit).map(exRow).join('')}</div>${res.length > BIB.limit ? `<button class="btn ghost block" id="more" style="margin-top:8px">Ver más (${res.length - BIB.limit})</button>` : ''}`
        : '<div class="empty-state">Ningún ejercicio coincide.<br><span class="small">Prueba con menos hashtags o quita filtros.</span></div>';
      on($res, '[data-x]', 'click', (b) => exerciseSheet(all.find((e) => e.id === b.dataset.x), () => viewLibrary(main)));
      on($res, '[data-fv]', 'click', async (b) => {
        const e = all.find((x) => x.id === b.dataset.fv); e.favorito = !e.favorito; b.classList.toggle('on', e.favorito);
        try { await API.saveExercise(e); } catch (err) { e.favorito = !e.favorito; b.classList.toggle('on', e.favorito); fail(err); }
      });
      const m = $res.querySelector('#more'); if (m) m.onclick = () => { BIB.limit += 60; renderRes(); };
    };
    const refresh = () => { main.querySelector('#clr').classList.toggle('hidden', !BIB.q); renderSug(); renderRes(); };
    let t; $q.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { BIB.q = $q.value; BIB.limit = 60; refresh(); }, 120); });
    main.querySelector('#clr').onclick = () => { BIB.q = ''; $q.value = ''; refresh(); };
    main.querySelector('#cat').onchange = (e) => { BIB.cat = e.target.value; BIB.limit = 60; refresh(); };
    main.querySelector('#fav').onclick = (e) => { BIB.fav = !BIB.fav; e.currentTarget.classList.toggle('on', BIB.fav); refresh(); };
    main.querySelector('#vid').onclick = (e) => { BIB.vid = !BIB.vid; e.currentTarget.classList.toggle('on', BIB.vid); refresh(); };
    main.querySelector('#newx').onclick = () => exerciseSheet({ categorias: [], tags: [] }, () => viewLibrary(main));
    refresh();
  }

  function exRow(e) {
    return `<div class="exrow"><button class="exmain" data-x="${e.id}"><b>${esc(e.nombre)}</b><span class="tags">${(e.tags || []).slice(0, 5).map((t) => `<i>#${esc(t)}</i>`).join('')}</span></button>
      ${e.video ? `<a class="yt" href="${esc(e.video)}" target="_blank" rel="noopener" aria-label="Ver vídeo">${YT}</a>` : ''}
      <button class="fv ${e.favorito ? 'on' : ''}" data-fv="${e.id}" aria-label="Favorito">★</button></div>`;
  }

  function exerciseSheet(e, done) {
    e = Object.assign({}, e, { tags: (e.tags || []).slice(), categorias: (e.categorias || []).slice() });
    const plio = e.fase || e.series || e.descripcion || e.tips || e.ejecucion;
    const paintTags = (s) => { s.querySelector('#tg').innerHTML = e.tags.map((t) => `<button type="button" class="tagx" data-rm="${esc(t)}">#${esc(t)} ✕</button>`).join('') || '<span class="muted small">Sin hashtags</span>';
      on(s, '[data-rm]', 'click', (b) => { e.tags = e.tags.filter((x) => x !== b.dataset.rm); paintTags(s); }); };
    sheet(`<h2>${e.id ? 'Ejercicio' : 'Nuevo ejercicio'}</h2><form id="f">
      <label class="field"><span>Nombre</span><input id="nombre" maxlength="160" value="${esc(e.nombre || '')}" required></label>
      ${e.video ? `<a class="btn block ytbtn" href="${esc(e.video)}" target="_blank" rel="noopener">${YT} Ver vídeo en YouTube</a>` : ''}
      <label class="field" style="margin-top:12px"><span>Enlace de vídeo (opcional)</span><input id="video" type="url" inputmode="url" placeholder="https://youtu.be/…" value="${esc(e.video || '')}"></label>
      ${e.categorias.length ? `<p class="small muted" style="margin:0 0 10px">Categorías: ${esc(e.categorias.join(' · '))}</p>` : ''}
      <div class="field"><span>Hashtags</span><div class="tagwrap" id="tg"></div>
        <div class="row" style="margin-top:8px"><input id="newtag" class="grow inp" placeholder="añadir hashtag" autocapitalize="none"><button type="button" class="btn sm" id="addtag">Añadir</button></div></div>
      ${plio ? `<div class="plio">${e.fase ? `<p><span class="badge">${esc(e.fase)}</span> ${e.nivel ? `<span class="badge">Nivel ${e.nivel}</span>` : ''}</p>` : ''}
        ${e.descripcion ? `<p>${esc(e.descripcion)}</p>` : ''}${e.series ? `<p><b>Series y descanso:</b> ${esc(e.series)}</p>` : ''}
        ${e.tips ? `<p><b>Tips:</b> ${esc(e.tips)}</p>` : ''}${e.ejecucion ? `<p><b>Cómo hacerlo:</b> ${esc(e.ejecucion)}</p>` : ''}</div>` : ''}
      <label class="field"><span>Mis notas</span><textarea id="notas" rows="3" maxlength="2000" placeholder="Ej.: evitar si molesta el hombro">${esc(e.notas || '')}</textarea></label>
      <label class="check"><input type="checkbox" id="fav" ${e.favorito ? 'checked' : ''}> ★ Favorito</label>
      <button class="btn primary block" id="save" style="margin-top:10px">Guardar</button>
      ${e.id ? '<button type="button" class="btn danger block" id="del" style="margin-top:8px">Borrar ejercicio</button>' : ''}</form>`, (s) => {
      paintTags(s);
      const add = () => { const v = norm(s.querySelector('#newtag').value).replace(/^#/, '').replace(/[^a-z0-9ñ_-]/g, ''); if (v && !e.tags.includes(v)) e.tags.push(v); s.querySelector('#newtag').value = ''; paintTags(s); };
      s.querySelector('#addtag').onclick = add;
      s.querySelector('#newtag').onkeydown = (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); add(); } };
      s.querySelector('#f').onsubmit = async (ev) => {
        ev.preventDefault();
        const v = s.querySelector('#video').value.trim();
        if (v && !/^https:\/\//.test(v)) return toast('El enlace debe empezar por https://', true);
        if (s.querySelector('#newtag').value.trim()) add();
        const b = s.querySelector('#save'); b.disabled = true;
        try {
          await API.saveExercise(Object.assign(e, { nombre: s.querySelector('#nombre').value.trim(), video: v || null, notas: s.querySelector('#notas').value.trim() || null, favorito: s.querySelector('#fav').checked, fuente: e.fuente || 'Propio' }));
          BIB.list = null; closeSheet(); toast('Ejercicio guardado'); done();
        } catch (err) { fail(err); b.disabled = false; }
      };
      const del = s.querySelector('#del');
      if (del) del.onclick = () => confirmSheet('¿Borrar ' + e.nombre + '?', 'Se quitará de tu biblioteca.', 'Borrar', async () => { await API.deleteExercise(e.id); BIB.list = null; toast('Ejercicio borrado'); done(); });
    });
  }

  function importLibrary(done) {
    sheet(`<h2>Importar biblioteca</h2><p class="muted">Elige el archivo <b>importar_biblioteca.json</b>. Los ejercicios que ya tengas con el mismo nombre no se tocan.</p>
      <label class="btn primary block"><input type="file" id="file" accept=".json,application/json" hidden>Elegir archivo</label><p class="small muted" id="st" style="margin-top:10px"></p>`, (s) => {
      s.querySelector('#file').onchange = async (ev) => {
        const f = ev.target.files[0]; if (!f) return;
        const st = s.querySelector('#st');
        try {
          const data = JSON.parse(await f.text());
          const list = Array.isArray(data) ? data : data.ejercicios;
          if (!Array.isArray(list) || !list.length || !list[0].nombre) throw new Error('El archivo no tiene el formato esperado');
          st.textContent = 'Importando…';
          await API.importExercises(list, (n, t) => (st.textContent = `Importando ${n} de ${t}…`));
          BIB.list = null; closeSheet(); toast(list.length + ' ejercicios importados'); done();
        } catch (err) { st.textContent = ''; fail(err); }
      };
    });
  }

  // ---------------------------------------------------------------- ENTRENOS (entrenos base + retos)
  const TRN = { sp: localStorage.getItem('ne_trn_sp') || '' };
  const tplCount = (t) => { const ej = t.ejercicios || []; const n = ej.reduce((a, e) => a + (+e.series || 0), 0); return ej.length + (ej.length === 1 ? ' ejercicio' : ' ejercicios') + ' · ' + n + (n === 1 ? ' serie' : ' series'); };
  async function viewTraining(main) {
    if (RETO.open) return viewChallenges(main);
    let tpls = null;
    try { SPORTS = await API.sports(); } catch (e) { fail(e); }
    try { tpls = await API.templates(); TPLS = tpls; } catch (e) { tpls = null; }
    const rerender = () => viewTraining(main);
    const used = SPORTS.filter((s) => (tpls || []).some((t) => t.deporte_id === s.id));
    if (TRN.sp && !used.some((s) => s.id === TRN.sp)) TRN.sp = '';
    const vis = (tpls || []).filter((t) => t.activo && (!TRN.sp || t.deporte_id === TRN.sp)), arch = (tpls || []).filter((t) => !t.activo);
    const groups = SPORTS.map((s) => [s, vis.filter((t) => t.deporte_id === s.id)]).filter((g) => g[1].length);
    const noSp = vis.filter((t) => !SPORTS.some((s) => s.id === t.deporte_id));
    const card = (t) => { const s = sportById(t.deporte_id); return `<button class="wcard" data-t="${t.id}" style="--c:${esc(s.color)}"><span class="bar"></span><span class="grow"><b>${esc(t.nombre)}</b><span class="muted small">${esc(tplCount(t))}</span></span><span class="chev">${I.chev}</span></button>`; };
    main.innerHTML = demoBanner() + `<div class="row" style="justify-content:space-between;margin-bottom:12px;gap:10px"><span class="muted small grow">Tus entrenos base para ponerlos en el calendario, y tus retos.</span><button class="btn sm primary" id="new">＋ Nuevo</button></div>
      ${tpls == null ? '<div class="card small">Para crear entrenos base falta ejecutar <b>09_plantillas.sql</b> en Supabase.</div>' : `
      ${used.length > 1 ? `<div class="chips trn-f"><button data-f="" class="${!TRN.sp ? 'on' : ''}">Todos</button>${used.map((s) => `<button data-f="${s.id}" class="${TRN.sp === s.id ? 'on' : ''}" style="--c:${esc(s.color)}">${esc(s.nombre)}</button>`).join('')}</div>` : ''}
      ${groups.map(([s, ts]) => `<div class="section-title">${esc(s.nombre)}</div><div class="wlist">${ts.map(card).join('')}</div>`).join('')}
      ${noSp.length ? `<div class="section-title">Sin deporte</div><div class="wlist">${noSp.map(card).join('')}</div>` : ''}
      ${!vis.length ? `<div class="empty-state" style="margin-top:8px">Aún no tienes entrenos base${TRN.sp ? ' de este deporte' : ''}.<br><span class="small">Pulsa «＋ Nuevo» para crear uno.</span></div>` : ''}
      ${arch.length && !TRN.sp ? `<div class="section-title">Entrenos archivados</div>${arch.map((t) => `<button class="list-item" data-t="${t.id}"><i class="dot" style="background:${esc(sportById(t.deporte_id).color)}"></i><span class="grow">${esc(t.nombre)}</span><span class="chev">${I.chev}</span></button>`).join('')}` : ''}`}
      <div id="chbox"></div>`;
    on(main, '[data-f]', 'click', (b) => { TRN.sp = b.dataset.f; localStorage.setItem('ne_trn_sp', TRN.sp); rerender(); });
    on(main, '[data-t]', 'click', (b) => templateView(tpls.find((t) => t.id === b.dataset.t), rerender));
    main.querySelector('#new').onclick = () => sheet(`<h2>¿Qué quieres crear?</h2>
      <button class="list-item" id="nt" ${tpls == null ? 'disabled' : ''}><span class="grow"><b>Entreno base</b><br><span class="muted small">Ejercicios con series, reps y descansos, de un deporte</span></span><span class="chev">${I.chev}</span></button>
      <button class="list-item" id="nr"><span class="grow"><b>★ Reto</b><br><span class="muted small">Un resultado que apuntas cada día (dominadas, flexiones…)</span></span><span class="chev">${I.chev}</span></button>`, (s) => {
      s.querySelector('#nt').onclick = () => templateSheet({ nombre: '', deporte_id: TRN.sp || null, ejercicios: [], activo: true }, rerender);
      s.querySelector('#nr').onclick = () => challengeSheet({ unidad: 'reps', mejor: 'mas', color: '#b026ff', activo: true }, rerender);
    });
    viewChallenges(main, main.querySelector('#chbox'));
  }

  // Ficha de un entreno base: la pauta para seguirla en el gimnasio
  function templateView(t, done) {
    const s = sportById(t.deporte_id), ej = t.ejercicios || [];
    sheet(`<h2>${esc(t.nombre)}</h2><p class="muted small" style="margin-top:-6px"><i class="dot" style="background:${esc(s.color)};display:inline-block;vertical-align:middle;margin-right:6px"></i>${esc(s.nombre)} · ${esc(tplCount(t))}</p>
      ${t.notas ? `<p class="small tplnote">${esc(t.notas)}</p>` : ''}
      <ol class="tpl-list">${ej.map((e, i) => `<li>${ej[i - 1] && ej[i - 1].ss ? '<span class="ssmark small">↳ superserie con el anterior</span>' : ''}<b>${esc(e.nombre)}</b><span class="pauta small">${esc(pautaTxt(Object.assign({}, e, { ss: false })))}</span></li>`).join('') || '<li class="muted">Sin ejercicios</li>'}</ol>
      <button class="btn primary block" id="use">＋ Apuntar en el calendario (hoy)</button>
      <button class="btn block" id="edit" style="margin-top:8px">Editar entreno</button>`, (sh) => {
      sh.querySelector('#use').onclick = () => workoutSheet({ fecha: today(), deporte_id: t.deporte_id, plantilla_id: t.id }, () => { location.hash = 'calendario'; });
      sh.querySelector('#edit').onclick = () => templateSheet(t, done);
    });
  }

  // Crear o editar un entreno base
  function templateSheet(t, done) {
    t = JSON.parse(JSON.stringify(t)); t.ejercicios = t.ejercicios || [];
    const opts = SPORTS.filter((s) => s.activo || s.id === t.deporte_id);
    sheet(`<h2>${t.id ? 'Editar entreno base' : 'Nuevo entreno base'}</h2><form id="f">
      <label class="field"><span>Nombre</span><input id="nombre" maxlength="60" value="${esc(t.nombre || '')}" placeholder="Ej.: Empuje 1" required></label>
      <div class="field"><span>Deporte</span><div class="sportpick" id="sp">${opts.map((s) => `<button type="button" data-s="${s.id}" class="${s.id === t.deporte_id ? 'on' : ''}" style="--c:${esc(s.color)}">${esc(s.nombre)}</button>`).join('')}</div></div>
      <div class="field"><span>Ejercicios</span><div id="tex"></div></div>
      <label class="field"><span>Notas</span><textarea id="notas" rows="3" maxlength="2000" placeholder="Calentamiento, progresión…">${esc(t.notas || '')}</textarea></label>
      ${t.id ? `<label class="check"><input type="checkbox" id="activo" ${t.activo ? 'checked' : ''}> Entreno activo (si lo desmarcas, se archiva)</label>` : ''}
      <button class="btn primary block" id="save" style="margin-top:10px">Guardar</button>
      ${t.id ? '<button type="button" class="btn danger block" id="del" style="margin-top:8px">Borrar entreno base</button>' : ''}</form>`, (s) => {
      const box = s.querySelector('#tex'), ej = t.ejercicios;
      const paint = () => {
        box.innerHTML = ej.map((e, i) => `<div class="exb tplex" data-i="${i}">
          <div class="exh"><b class="grow">${i + 1}. ${esc(e.nombre)}</b><button type="button" class="icon-btn sm" data-up="${i}" aria-label="Subir" ${i ? '' : 'disabled'}>↑</button><button type="button" class="icon-btn sm" data-rm="${i}" aria-label="Quitar ejercicio">✕</button></div>
          <div class="tplgrid"><label><span>Series</span><input type="text" inputmode="numeric" data-k="series" value="${esc(e.series || '')}"></label>
            <label><span>Reps</span><input type="text" data-k="reps" maxlength="20" value="${esc(e.reps || '')}" placeholder="8-12"></label>
            <label><span>RIR</span><input type="text" data-k="rir" maxlength="20" value="${esc(e.rir || '')}" placeholder="1-2"></label>
            <label><span>Desc.</span><input type="text" data-k="descanso" maxlength="20" value="${esc(e.descanso || '')}" placeholder="2'"></label></div>
          <input type="text" class="inp" data-k="nota" maxlength="200" value="${esc(e.nota || '')}" placeholder="Nota (opcional)">
          ${i < ej.length - 1 ? `<label class="check small"><input type="checkbox" data-ss="${i}" ${e.ss ? 'checked' : ''}> Superserie con el siguiente</label>` : ''}</div>`).join('')
          + '<button type="button" class="btn sm block" id="addex">＋ Añadir ejercicio</button>';
      };
      paint();
      box.addEventListener('input', (ev) => { const x = ev.target, b = x.closest('.tplex'); if (b && x.dataset.k) ej[+b.dataset.i][x.dataset.k] = x.value; });
      box.addEventListener('change', (ev) => { const x = ev.target; if (x.dataset.ss != null) ej[+x.dataset.ss].ss = x.checked; });
      box.addEventListener('click', (ev) => {
        const b = ev.target.closest('button'); if (!b) return;
        if (b.id === 'addex') return exercisePicker((pick) => { ej.push({ nombre: pick.ejercicio_nombre, ejercicio_id: pick.ejercicio_id || undefined, series: 3, reps: '8-12', rir: '1-2', descanso: "2'" }); paint(); });
        if (b.dataset.rm != null) { ej.splice(+b.dataset.rm, 1); paint(); }
        else if (b.dataset.up != null) { const i = +b.dataset.up; [ej[i - 1], ej[i]] = [ej[i], ej[i - 1]]; paint(); }
      });
      on(s, '#sp button', 'click', (b) => { t.deporte_id = b.dataset.s; s.querySelectorAll('#sp button').forEach((x) => x.classList.toggle('on', x === b)); });
      s.querySelector('#f').onsubmit = async (e) => {
        e.preventDefault();
        if (!t.deporte_id) return toast('Elige un deporte', true);
        if (ej.some((x) => !(+x.series >= 1))) return toast('Pon cuántas series tiene cada ejercicio', true);
        const b = s.querySelector('#save'); b.disabled = true;
        try {
          await API.saveTemplate(Object.assign(t, { nombre: s.querySelector('#nombre').value.trim(), notas: s.querySelector('#notas').value, activo: s.querySelector('#activo') ? s.querySelector('#activo').checked : true }));
          closeSheet(); toast('Entreno guardado'); done();
        } catch (err) { fail(err); b.disabled = false; }
      };
      const del = s.querySelector('#del');
      if (del) del.onclick = () => confirmSheet('¿Borrar ' + t.nombre + '?', 'Los entrenos que ya apuntaste en el calendario se quedan, pero sin este entreno base. Si solo quieres dejar de verlo, desmarca «Entreno activo».', 'Borrar', async () => { await API.deleteTemplate(t.id); toast('Entreno borrado'); done(); });
    });
  }

  // ---------------------------------------------------------------- RETOS
  const RETO = { open: null };
  const UNITS = ['reps', 'segundos', 'minutos', 'km', 'kg', 'metros'];
  const bestOf = (c, logs) => logs.length ? logs.reduce((b, l) => (c.mejor === 'menos' ? l.valor < b.valor : l.valor > b.valor) ? l : b) : null;

  async function viewChallenges(main, box) {
    let chs = [], logs = [];
    try { [chs, logs] = await Promise.all([API.challenges(), API.challengeLogs({})]); } catch (e) { fail(e); }
    CHS = chs;
    const rerender = () => viewTraining(main);
    if (RETO.open && chs.some((c) => c.id === RETO.open)) return challengeDetail(main, chs.find((c) => c.id === RETO.open), logs.filter((l) => l.reto_id === RETO.open), rerender);
    RETO.open = null;
    if (!box) return viewTraining(main);
    const vis = chs.filter((c) => c.activo), hidden = chs.filter((c) => !c.activo);
    const card = (c) => {
      const ls = logs.filter((l) => l.reto_id === c.id), best = bestOf(c, ls), last = ls[ls.length - 1], doneToday = ls.some((l) => l.fecha === today());
      const pct = c.objetivo && best ? Math.min(100, Math.round((c.mejor === 'menos' ? c.objetivo / best.valor : best.valor / c.objetivo) * 100)) : null;
      return `<div class="card reto-card" style="--c:${esc(c.color)}"><button class="reto-open" data-open="${c.id}"><span class="row"><b class="grow" style="font-size:17px">★ ${esc(c.nombre)}</b><span class="chev">${I.chev}</span></span>
        <span class="stat-row" style="margin-top:8px"><span class="stat"><b>${best ? esc(fmtVal(best.valor)) : '–'}</b><span>mejor</span></span><span class="stat"><b>${last ? esc(fmtVal(last.valor)) : '–'}</b><span>último</span></span><span class="stat"><b>${ls.length}</b><span>días</span></span></span>
        ${pct != null ? `<span class="pbar"><i style="width:${pct}%"></i></span><span class="muted small">${pct}% del objetivo (${esc(fmtVal(c.objetivo))} ${esc(c.unidad)})</span>` : ''}</button>
        <button class="btn sm ${doneToday ? '' : 'primary'} block" data-log="${c.id}" style="margin-top:10px">${doneToday ? '✓ Hecho hoy · editar' : '＋ Apuntar hoy'}</button></div>`;
    };
    main = box;
    main.innerHTML = `<div class="section-title">★ Retos</div><p class="muted small" style="margin-top:-4px">Apunta cada día tu resultado y mira cómo mejoras.</p>
      ${vis.length ? vis.map(card).join('') : `<div class="empty-state"><div class="ic">${I.reto}</div><h3 style="color:#fff;margin-bottom:6px">Aún no tienes retos</h3><p style="margin:0 0 12px">Por ejemplo: flexiones máximas cada día.</p><button class="btn primary" id="flex">Crear reto de flexiones</button></div>`}
      ${hidden.length ? `<div class="section-title">Retos archivados</div>${hidden.map((c) => `<button class="list-item" data-open="${c.id}"><i class="dot" style="background:${esc(c.color)}"></i><span class="grow">${esc(c.nombre)}</span><span class="chev">${I.chev}</span></button>`).join('')}` : ''}`;
    const fx = main.querySelector('#flex'); if (fx) fx.onclick = () => challengeSheet({ nombre: 'Flexiones', unidad: 'reps', mejor: 'mas', color: '#b026ff', activo: true }, rerender);
    on(main, '[data-open]', 'click', (b) => { RETO.open = b.dataset.open; rerender(); });
    on(main, '[data-log]', 'click', (b) => { const c = chById(b.dataset.log); const l = logs.find((x) => x.reto_id === c.id && x.fecha === today()); logSheet(c, l || { fecha: today() }, rerender); });
  }

  function challengeDetail(main, c, ls, rerender) {
    const best = bestOf(c, ls), last = ls[ls.length - 1], first = ls[0];
    const dl = first && last && ls.length > 1 ? last.valor - first.valor : null;
    const hist = ls.slice().reverse();
    main.innerHTML = demoBanner() + `<div class="row" style="margin-bottom:12px"><button class="icon-btn" id="back" aria-label="Volver a entrenos">‹</button><h2 class="grow" style="font-size:20px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">★ ${esc(c.nombre)}</h2><button class="icon-btn" id="cfg" aria-label="Editar reto">${I.ajustes}</button></div>
      <div class="stat-row" style="margin-top:0"><div class="stat"><b>${best ? esc(fmtVal(best.valor)) : '–'}</b><span>mejor (${esc(c.unidad)})</span></div><div class="stat"><b>${last ? esc(fmtVal(last.valor)) : '–'}</b><span>último</span></div><div class="stat"><b>${ls.length}</b><span>días</span></div></div>
      <button class="btn primary block" id="log" style="margin:12px 0">＋ Apuntar resultado</button>
      <div class="card chart-card"><div class="row"><span class="grow"><span class="muted small">Progresión</span>${best ? `<br><span class="small">Mejor: ${esc(fmtVal(best.valor))} ${esc(c.unidad)} el ${esc(fmtShort(best.fecha))}</span>` : ''}</span>${dl != null ? `<span class="delta">${dl > 0 ? '+' : dl < 0 ? '−' : '±'}${esc(fmtVal(Math.abs(Math.round(dl * 100) / 100)))}</span>` : ''}</div><div class="chart" id="ch"></div></div>
      ${c.objetivo ? `<p class="muted small">Objetivo: ${esc(fmtVal(c.objetivo))} ${esc(c.unidad)} (${c.mejor === 'menos' ? 'cuanto menos, mejor' : 'cuanto más, mejor'})</p>` : ''}
      <div class="section-title">Historial</div>
      ${hist.length ? `<div class="wlist">${hist.map((l) => `<button class="wcard" data-l="${l.id}" style="--c:${esc(c.color)}"><span class="bar"></span><span class="grow"><b>${esc(fmtVal(l.valor))} ${esc(c.unidad)}${best && l.id === best.id ? ' · 🏆' : ''}</b><span class="muted small">${esc(fmtLong(l.fecha))}</span>${l.nota ? `<span class="small note">${esc(l.nota)}</span>` : ''}</span><span class="chev">${I.chev}</span></button>`).join('')}</div>` : '<div class="empty-state">Aún no has apuntado nada.</div>'}`;
    main.querySelector('#back').onclick = () => { RETO.open = null; rerender(); };
    main.querySelector('#cfg').onclick = () => challengeSheet(c, rerender);
    main.querySelector('#log').onclick = () => logSheet(c, ls.find((l) => l.fecha === today()) || { fecha: today() }, rerender);
    on(main, '[data-l]', 'click', (b) => logSheet(c, ls.find((l) => l.id === b.dataset.l), rerender));
    lineChart(main.querySelector('#ch'), ls.map((l) => ({ x: l.fecha, y: l.valor })), c.unidad, c.color);
  }

  function logSheet(c, l, done) {
    l = Object.assign({ reto_id: c.id }, l);
    sheet(`<h2>★ ${esc(c.nombre)}</h2><form id="f">
      <div class="grid2"><label class="field"><span>Fecha</span><input type="date" id="fecha" value="${esc(l.fecha)}" required></label>
      <label class="field"><span>Resultado (${esc(c.unidad)})</span><input id="valor" type="text" inputmode="decimal" autocomplete="off" required value="${l.valor != null ? esc(fmtVal(l.valor)) : ''}"></label></div>
      <label class="field"><span>Nota</span><input id="nota" maxlength="500" value="${esc(l.nota || '')}"></label>
      <button class="btn primary block" id="save">Guardar</button>
      ${l.id ? '<button type="button" class="btn danger block" id="del" style="margin-top:8px">Borrar</button>' : ''}</form>`, (s) => {
      setTimeout(() => s.querySelector('#valor').focus(), 80);
      s.querySelector('#f').onsubmit = async (e) => {
        e.preventDefault();
        const v = +s.querySelector('#valor').value.replace(',', '.');
        if (!(v >= 0) || s.querySelector('#valor').value.trim() === '') return toast('Escribe un número', true);
        const b = s.querySelector('#save'); b.disabled = true;
        try { await API.saveLog(Object.assign(l, { fecha: s.querySelector('#fecha').value, valor: v, nota: s.querySelector('#nota').value.trim() || null })); closeSheet(); toast('Apuntado'); done(); }
        catch (err) { fail(err); b.disabled = false; }
      };
      const del = s.querySelector('#del');
      if (del) del.onclick = () => confirmSheet('¿Borrar este resultado?', 'No se puede deshacer.', 'Borrar', async () => { await API.deleteLog(l.id); toast('Borrado'); done(); });
    });
  }

  function challengeSheet(c, done) {
    c = Object.assign({}, c);
    sheet(`<h2>${c.id ? 'Editar reto' : 'Nuevo reto'}</h2><form id="f">
      <label class="field"><span>Nombre</span><input id="nombre" maxlength="60" value="${esc(c.nombre || '')}" placeholder="Ej.: Flexiones" required></label>
      <div class="grid2"><label class="field"><span>Unidad</span><select id="unidad">${UNITS.concat(UNITS.includes(c.unidad) ? [] : [c.unidad]).map((u) => `<option ${u === c.unidad ? 'selected' : ''}>${esc(u)}</option>`).join('')}</select></label>
      <label class="field"><span>Objetivo (opcional)</span><input id="obj" type="text" inputmode="decimal" value="${c.objetivo ? esc(fmtVal(c.objetivo)) : ''}"></label></div>
      <label class="field"><span>¿Qué es mejor?</span><select id="mejor"><option value="mas" ${c.mejor !== 'menos' ? 'selected' : ''}>Más (repeticiones, tiempo aguantando…)</option><option value="menos" ${c.mejor === 'menos' ? 'selected' : ''}>Menos (tiempo en hacer algo…)</option></select></label>
      <div class="field"><span>Color</span><div class="swatches">${PALETTE.map((x) => `<button type="button" data-c="${x}" class="${x === c.color ? 'on' : ''}" style="background:${x}" aria-label="${x}"></button>`).join('')}</div></div>
      ${c.id ? `<label class="check"><input type="checkbox" id="activo" ${c.activo ? 'checked' : ''}> Reto activo (si lo desmarcas, se archiva)</label>` : ''}
      <button class="btn primary block" id="save" style="margin-top:10px">Guardar</button>
      ${c.id ? '<button type="button" class="btn danger block" id="del" style="margin-top:8px">Borrar reto</button>' : ''}</form>`, (s) => {
      on(s, '.swatches button', 'click', (b) => { c.color = b.dataset.c; s.querySelectorAll('.swatches button').forEach((x) => x.classList.toggle('on', x === b)); });
      s.querySelector('#f').onsubmit = async (e) => {
        e.preventDefault(); const b = s.querySelector('#save'); b.disabled = true;
        try {
          const saved = await API.saveChallenge(Object.assign(c, { nombre: s.querySelector('#nombre').value.trim(), unidad: s.querySelector('#unidad').value,
            objetivo: +s.querySelector('#obj').value.replace(',', '.') || null, mejor: s.querySelector('#mejor').value, activo: s.querySelector('#activo') ? s.querySelector('#activo').checked : true }));
          if (!c.id && saved && saved.id) RETO.open = saved.id;
          closeSheet(); toast('Reto guardado'); done();
        } catch (err) { fail(err); b.disabled = false; }
      };
      const del = s.querySelector('#del');
      if (del) del.onclick = () => confirmSheet('¿Borrar ' + c.nombre + '?', 'Se borrarán también todos sus resultados. Si solo quieres dejar de verlo, desmarca «Reto activo».', 'Borrar', async () => { await API.deleteChallenge(c.id); RETO.open = null; toast('Reto borrado'); done(); });
    });
  }

  // ---------------------------------------------------------------- PERFIL
  const OBJ = { perder: 'Perder grasa', mantener: 'Mantener', ganar: 'Ganar músculo' };
  function age(d) { if (!d) return null; const b = new Date(d), n = new Date(); let a = n.getFullYear() - b.getFullYear(); if (n < new Date(n.getFullYear(), b.getMonth(), b.getDate())) a--; return a; }
  const num = (v, dec) => v == null ? '–' : (+v).toFixed(dec).replace('.', ',');
  const RANGES = [['1m', '1M', 31], ['3m', '3M', 92], ['6m', '6M', 183], ['1a', '1A', 366], ['todo', 'Todo', 0]];
  const PROF = { range: localStorage.getItem('ne_prof_range') || '3m', per: localStorage.getItem('ne_prof_per') || 'mes', all: false };
  const MEAS = [['peso_kg', 'Peso', 'kg', 1], ['grasa_pct', 'Grasa', '%', 1], ['cintura_cm', 'Cintura', 'cm', 1], ['cadera_cm', 'Cadera', 'cm', 1], ['pecho_cm', 'Pecho', 'cm', 1], ['brazo_cm', 'Brazo', 'cm', 1], ['muslo_cm', 'Muslo', 'cm', 1]];

  // ---------------------------------------------------------------- FOTOS (privadas en Supabase Storage)
  const FOTO = { tipo: 'todas', list: [] };
  const TIPOS = { progreso: 'Progreso', comida: 'Comida', otro: 'Otro' };
  async function photosSection(box, addBtn) {
    const draw = () => {
      const list = FOTO.list.filter((f) => FOTO.tipo === 'todas' || f.tipo === FOTO.tipo);
      box.innerHTML = (FOTO.list.length ? `<div class="chips" id="ft">${['todas', 'progreso', 'comida', 'otro'].map((k) => `<button data-t="${k}" class="chip ${k === FOTO.tipo ? 'on' : ''}">${k === 'todas' ? 'Todas' : TIPOS[k]}</button>`).join('')}</div>` : '')
        + (list.length ? `<div class="pgrid">${list.map((f) => `<button class="ph" data-f="${f.id}"><img src="${esc(f.url || '')}" alt="Foto ${esc(fmtShort(f.fecha))}" loading="lazy"><span>${esc(fmtShort(f.fecha))}</span></button>`).join('')}</div>`
          : `<div class="empty-state">${FOTO.list.length ? 'No hay fotos de este tipo.' : 'Aún no hay fotos.<br><span class="small">Pulsa «＋ Foto» para subir una. Solo las ves tú.</span>'}</div>`);
      on(box, '#ft button', 'click', (b) => { FOTO.tipo = b.dataset.t; draw(); });
      on(box, '[data-f]', 'click', (b) => { const vis = FOTO.list.filter((f) => FOTO.tipo === 'todas' || f.tipo === FOTO.tipo); photoViewer(vis, vis.findIndex((f) => f.id === b.dataset.f), reload); });
    };
    const reload = async () => {
      try { FOTO.list = await API.photos(); draw(); }
      catch (e) { box.innerHTML = '<div class="muted small">Las fotos aún no están disponibles (falta ejecutar 07_fotos.sql).</div>'; addBtn.disabled = true; }
    };
    addBtn.onclick = () => {
      const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.hidden = true; document.body.appendChild(inp);
      inp.onchange = () => { const f = inp.files[0]; inp.remove(); if (f) photoAddSheet(f, reload); };
      inp.click();
    };
    await reload();
  }

  // Reduce la foto antes de subirla (ahorra espacio y datos)
  async function shrink(file, max, q) {
    let img;
    try { img = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
    catch (e) { img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('No se ha podido leer la imagen')); i.src = URL.createObjectURL(file); }); }
    const W = img.width, H = img.height, k = Math.min(1, max / Math.max(W, H));
    const c = document.createElement('canvas'); c.width = Math.round(W * k); c.height = Math.round(H * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return new Promise((res) => c.toBlob(res, 'image/jpeg', q));
  }

  async function photoAddSheet(file, done) {
    let blob;
    try { blob = await shrink(file, API.demo ? 800 : 1600, API.demo ? 0.7 : 0.85); } catch (e) { return fail(e); }
    const url = URL.createObjectURL(blob), f = { fecha: today(), tipo: FOTO.tipo === 'todas' ? 'progreso' : FOTO.tipo };
    sheet(`<h2>Nueva foto</h2><img class="phprev" src="${url}" alt="Vista previa"><form id="f">
      <div class="field"><span>Tipo</span><div class="chips" id="tp">${Object.keys(TIPOS).map((k) => `<button type="button" data-t="${k}" class="chip ${k === f.tipo ? 'on' : ''}">${TIPOS[k]}</button>`).join('')}</div></div>
      <label class="field"><span>Fecha</span><input type="date" id="fecha" value="${f.fecha}" required></label>
      <label class="field"><span>Nota (opcional)</span><input id="nota" maxlength="300" autocomplete="off"></label>
      <button class="btn primary block" id="save">Subir foto</button>
      <p class="muted small" style="margin-top:8px">Se guarda en privado: solo tú puedes verla.</p></form>`, (s) => {
      on(s, '#tp button', 'click', (b) => { f.tipo = b.dataset.t; s.querySelectorAll('#tp button').forEach((x) => x.classList.toggle('on', x === b)); });
      s.querySelector('#f').onsubmit = async (e) => {
        e.preventDefault(); const b = s.querySelector('#save'); b.disabled = true; b.textContent = 'Subiendo…';
        try { await API.addPhoto(Object.assign(f, { fecha: s.querySelector('#fecha').value, nota: s.querySelector('#nota').value }), blob); URL.revokeObjectURL(url); closeSheet(); toast('Foto guardada'); done(); }
        catch (err) { fail(err); b.disabled = false; b.textContent = 'Subir foto'; }
      };
    });
  }

  function photoViewer(list, i, done, cmp) {
    const f = list[i]; if (!f) return;
    const daysBetween = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
    if (cmp) {
      const [a, b] = [f, cmp].sort((x, y) => x.fecha.localeCompare(y.fecha)), d = daysBetween(a.fecha, b.fecha);
      return sheet(`<h2 style="margin:0">Comparar</h2>
        <p class="muted small" style="margin:6px 0 10px">${d === 0 ? 'Mismo día' : d + (d === 1 ? ' día' : ' días') + ' de diferencia'}</p>
        <div class="cmp">${[a, b].map((p) => `<figure><img src="${esc(p.url || '')}" alt=""><figcaption>${esc(fmtLong(p.fecha))}</figcaption></figure>`).join('')}</div>
        <button class="btn block" id="bk" style="margin-top:12px">Volver</button>`, (s) => {
        s.querySelector('#bk').onclick = () => photoViewer(list, i, done);
      });
    }
    sheet(`<b>${esc(fmtLong(f.fecha))} · ${esc(TIPOS[f.tipo] || '')}</b>
      <div class="phbig"><img src="${esc(f.url || '')}" alt="Foto">${i > 0 ? '<button class="nav l" id="prev" aria-label="Anterior">‹</button>' : ''}${i < list.length - 1 ? '<button class="nav r" id="next" aria-label="Siguiente">›</button>' : ''}</div>
      ${f.nota ? `<p class="small note" style="margin:8px 0 0">${esc(f.nota)}</p>` : ''}
      <div class="muted small" style="margin:6px 0 10px">${i + 1} de ${list.length}</div>
      ${list.length > 1 ? '<button class="btn block" id="cmp">Comparar con otra foto</button><div id="pick"></div>' : ''}
      <div class="row" style="margin-top:8px"><button class="btn grow" id="ed">Editar</button><button class="btn danger grow" id="del">Borrar</button></div>`, (s) => {
      const nav = (n) => photoViewer(list, i + n, done);
      if (s.querySelector('#prev')) s.querySelector('#prev').onclick = () => nav(-1);
      if (s.querySelector('#next')) s.querySelector('#next').onclick = () => nav(1);
      const c = s.querySelector('#cmp');
      if (c) c.onclick = () => {
        c.remove();
        const pk = s.querySelector('#pick'); pk.innerHTML = `<p class="muted small" style="margin:4px 0 8px">Elige la otra foto:</p><div class="pgrid">${list.filter((x) => x.id !== f.id).map((x) => `<button class="ph" data-c="${x.id}"><img src="${esc(x.url || '')}" alt="" loading="lazy"><span>${esc(fmtShort(x.fecha))}</span></button>`).join('')}</div>`;
        on(pk, '[data-c]', 'click', (b) => photoViewer(list, i, done, list.find((x) => x.id === b.dataset.c)));
      };
      s.querySelector('#ed').onclick = () => photoEditSheet(f, done);
      s.querySelector('#del').onclick = () => confirmSheet('¿Borrar esta foto?', 'Se borra para siempre de tu almacenamiento.', 'Borrar', async () => { await API.deletePhoto(f); toast('Foto borrada'); done(); });
    });
  }

  function photoEditSheet(f, done) {
    f = Object.assign({}, f);
    sheet(`<h2>Editar foto</h2><form id="f">
      <div class="field"><span>Tipo</span><div class="chips" id="tp">${Object.keys(TIPOS).map((k) => `<button type="button" data-t="${k}" class="chip ${k === f.tipo ? 'on' : ''}">${TIPOS[k]}</button>`).join('')}</div></div>
      <label class="field"><span>Fecha</span><input type="date" id="fecha" value="${esc(f.fecha)}" required></label>
      <label class="field"><span>Nota</span><input id="nota" maxlength="300" autocomplete="off" value="${esc(f.nota || '')}"></label>
      <button class="btn primary block" id="save">Guardar</button></form>`, (s) => {
      on(s, '#tp button', 'click', (b) => { f.tipo = b.dataset.t; s.querySelectorAll('#tp button').forEach((x) => x.classList.toggle('on', x === b)); });
      s.querySelector('#f').onsubmit = async (e) => {
        e.preventDefault();
        try { await API.savePhoto(Object.assign(f, { fecha: s.querySelector('#fecha').value, nota: s.querySelector('#nota').value })); closeSheet(); toast('Foto guardada'); done(); } catch (err) { fail(err); }
      };
    });
  }

  // ---------------------------------------------------------------- INFORMES PDF (jsPDF, se carga solo al usarlo)
  const REP_RANGES = [['7', 'Semana', 7], ['30', 'Mes', 30], ['90', '3 meses', 90], ['365', 'Año', 365], ['x', 'Fechas', 0]];
  function loadJsPDF() {
    if (window.jspdf) return Promise.resolve();
    return new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = 'vendor/jspdf.umd.min.js?v=1'; sc.onload = res; sc.onerror = () => rej(new Error('No se ha podido cargar el generador de PDF')); document.head.appendChild(sc); });
  }
  function reportSheet() {
    const R = { r: localStorage.getItem('ne_rep_r') || '30', from: addDays(today(), -29), to: today(), ent: true, ser: true, ret: true, cuerpo: true };
    sheet(`<h2>Informe PDF</h2><form id="f">
      <div class="field"><span>Periodo</span><div class="chips" id="rr">${REP_RANGES.map((x) => `<button type="button" class="chip ${x[0] === R.r ? 'on' : ''}" data-r="${x[0]}">${x[1]}</button>`).join('')}</div></div>
      <div class="grid2" id="fx" ${R.r === 'x' ? '' : 'hidden'}><label class="field"><span>Desde</span><input type="date" id="from" value="${R.from}"></label><label class="field"><span>Hasta</span><input type="date" id="to" value="${R.to}"></label></div>
      <div class="field"><span>Qué incluir</span>
        <label class="check"><input type="checkbox" id="ent" checked> Entrenos y resumen por deporte</label>
        <label class="check"><input type="checkbox" id="ser" checked> Ejercicios y series de cada entreno</label>
        <label class="check"><input type="checkbox" id="ret" checked> Retos</label>
        <label class="check"><input type="checkbox" id="cuerpo" checked> Peso y % de grasa</label></div>
      <button class="btn primary block" id="go">Crear PDF</button></form>`, (s) => {
      on(s, '#rr button', 'click', (b) => { R.r = b.dataset.r; localStorage.setItem('ne_rep_r', R.r); s.querySelectorAll('#rr button').forEach((x) => x.classList.toggle('on', x === b)); s.querySelector('#fx').hidden = R.r !== 'x'; });
      s.querySelector('#f').onsubmit = async (e) => {
        e.preventDefault(); const b = s.querySelector('#go'); b.disabled = true; b.textContent = 'Creando…';
        ['ent', 'ser', 'ret', 'cuerpo'].forEach((k) => (R[k] = s.querySelector('#' + k).checked));
        if (R.r === 'x') { R.from = s.querySelector('#from').value; R.to = s.querySelector('#to').value; if (!R.from || !R.to || R.from > R.to) { b.disabled = false; b.textContent = 'Crear PDF'; return toast('Revisa las fechas', true); } }
        else { R.to = today(); R.from = addDays(today(), -(+R.r - 1)); }
        try { const out = await buildReport(R); pdfReadySheet(out); } catch (err) { fail(err); b.disabled = false; b.textContent = 'Crear PDF'; }
      };
    });
  }

  function pdfReadySheet({ blob, name }) {
    const url = URL.createObjectURL(blob), file = typeof File === 'function' ? new File([blob], name, { type: 'application/pdf' }) : null;
    const canShare = !!(file && navigator.canShare && navigator.canShare({ files: [file] }));
    sheet(`<h2>PDF listo</h2><p class="muted small" style="margin-top:-6px;overflow-wrap:anywhere">${esc(name)} · ${Math.max(1, Math.round(blob.size / 1024))} KB</p>
      <a class="btn primary block" id="open" href="${url}" target="_blank" rel="noopener" style="text-decoration:none;text-align:center">Abrir PDF</a>
      <a class="btn block" href="${url}" download="${esc(name)}" style="margin-top:8px;text-decoration:none;text-align:center">Descargar</a>
      ${canShare ? '<button class="btn block" id="share" style="margin-top:8px">Compartir…</button>' : ''}`, (s) => {
      const sh = s.querySelector('#share');
      if (sh) sh.onclick = () => navigator.share({ files: [file], title: name }).catch(() => {});
    });
  }

  const pdfTxt = (t) => String(t == null ? '' : t).replace(/[−–]/g, '-').replace(/★/g, '*').replace(/[^\x20-\x7E\xA0-\xFF—‘’“”•…€]/g, '').trim();
  const hexRgb = (h) => { h = String(h || '#888888').replace('#', ''); if (h.length === 3) h = h.split('').map((c) => c + c).join(''); const n = parseInt(h, 16) || 0x888888; return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };

  async function buildReport(R) {
    await loadJsPDF();
    const [prof, sports, ws, chs, logs, ms] = await Promise.all([API.getProfile(), API.sports(), API.workouts(R.from, R.to), API.challenges(), API.challengeLogs({ from: R.from, to: R.to }), API.measures()]);
    SPORTS = sports;
    let sets = [];
    if (R.ser && ws.length) { try { sets = await API.setsFor(ws.map((w) => w.id)); } catch (e) { sets = []; } }
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    const W = 210, H = 297, M = 14, CW = W - 2 * M, ACC = ME.tema === 'verde' ? [22, 163, 74] : [139, 61, 255], DARK = [20, 18, 26], MUT = [110, 106, 120], LINE = [225, 222, 232];
    let y = 0, page = 1;
    const T = (t, x, yy, o) => doc.text(pdfTxt(t), x, yy, o);
    const font = (sz, st, col) => { doc.setFontSize(sz); doc.setFont('helvetica', st || 'normal'); doc.setTextColor.apply(doc, col || DARK); };
    const footer = () => { font(8, 'normal', MUT); T('Nutri Entreno · ' + fmtShort(R.from) + ' - ' + fmtShort(R.to), M, H - 8); T('Pág. ' + page, W - M, H - 8, { align: 'right' }); };
    const need = (h) => { if (y + h > H - 16) { footer(); doc.addPage(); page++; y = 16; } };
    const title = (t, extra) => { need(16 + (extra || 0)); y += 4; doc.setFillColor.apply(doc, ACC); doc.rect(M, y - 4, 1.6, 6, 'F'); font(13, 'bold'); T(t, M + 4, y + 0.6); y += 7; };
    const wrap = (t, w) => doc.splitTextToSize(pdfTxt(t), w);

    // Cabecera
    doc.setFillColor(12, 10, 18); doc.rect(0, 0, W, 34, 'F'); doc.setFillColor.apply(doc, ACC); doc.rect(0, 34, W, 1.4, 'F');
    font(20, 'bold', [255, 255, 255]); T('Informe de entreno', M, 16);
    font(10, 'normal', [205, 195, 230]); T((prof && prof.nombre ? prof.nombre + ' · ' : '') + fmtLong(R.from) + ' - ' + fmtLong(R.to) + ' ' + R.to.slice(0, 4), M, 25);
    font(8, 'normal', [160, 150, 185]); T('Creado el ' + fmtLong(today()), W - M, 25, { align: 'right' });
    y = 46;

    // Resumen
    const totalMin = ws.reduce((a, w) => a + (w.duracion_min || 0), 0), days = new Set(ws.map((w) => w.fecha)).size;
    const boxes = [[ws.length, 'entrenos'], [days, 'días entrenados'], [hmShort(totalMin), 'tiempo total'], [logs.length, 'registros de retos']];
    const bw = (CW - 9) / 4;
    boxes.forEach((b, i) => { const x = M + i * (bw + 3); doc.setFillColor(246, 243, 252); doc.setDrawColor.apply(doc, LINE); doc.roundedRect(x, y, bw, 18, 2, 2, 'FD');
      font(14, 'bold', ACC); T(String(b[0]), x + bw / 2, y + 8.5, { align: 'center' }); font(8, 'normal', MUT); T(b[1], x + bw / 2, y + 14, { align: 'center' }); });
    y += 26;

    if (R.ent) {
      title('Entrenos por deporte');
      const by = {}; ws.forEach((w) => { const x = (by[w.deporte_id] = by[w.deporte_id] || { n: 0, min: 0, km: 0 }); x.n++; x.min += w.duracion_min || 0; x.km += +w.distancia_km || 0; });
      const rows = Object.entries(by).sort((a, b) => b[1].n - a[1].n);
      if (!rows.length) { font(10, 'normal', MUT); T('Sin entrenos en este periodo.', M, y); y += 8; }
      else {
        const maxN = Math.max.apply(null, rows.map((r) => r[1].n));
        rows.forEach(([id, x]) => { need(8); const s = sportById(id);
          doc.setFillColor.apply(doc, hexRgb(s.color)); doc.circle(M + 1.5, y - 1.3, 1.5, 'F');
          font(10, 'bold'); T(s.nombre, M + 5, y);
          doc.setFillColor(238, 234, 246); doc.rect(M + 48, y - 3.2, 70, 3.6, 'F'); doc.setFillColor.apply(doc, hexRgb(s.color)); doc.rect(M + 48, y - 3.2, Math.max(1, 70 * x.n / maxN), 3.6, 'F');
          font(9, 'normal', MUT); T(x.n + (x.n === 1 ? ' entreno' : ' entrenos') + ' · ' + hm(x.min) + (x.km ? ' · ' + x.km.toFixed(1).replace('.', ',') + ' km' : ''), W - M, y, { align: 'right' });
          y += 7; });
      }
      y += 2;
      title('Detalle de entrenos');
      if (!ws.length) { font(10, 'normal', MUT); T('Sin entrenos en este periodo.', M, y); y += 8; }
      ws.slice().sort((a, b) => (a.fecha + (a.hora || '')).localeCompare(b.fecha + (b.hora || ''))).forEach((w) => {
        const s = sportById(w.deporte_id), ss = sets.filter((x) => x.entreno_id === w.id);
        const bits = [w.hora, w.duracion_min ? hm(w.duracion_min) : null, w.distancia_km ? String(+w.distancia_km).replace('.', ',') + ' km' : null, w.intensidad ? 'Intensidad ' + w.intensidad + '/10' : null].filter(Boolean).join(' · ');
        const exNames = [...new Set(ss.map((x) => x.orden + '|' + x.ejercicio_nombre))];
        const noteL = w.notas ? wrap(w.notas, CW - 8) : [];
        need(12 + noteL.length * 4 + (exNames.length ? 5 : 0));
        doc.setDrawColor.apply(doc, LINE); doc.line(M, y - 4, W - M, y - 4);
        doc.setFillColor.apply(doc, hexRgb(s.color)); doc.rect(M, y - 2.6, 1.4, 5, 'F');
        font(10, 'bold'); T(fmtLong(w.fecha), M + 4, y); font(10, 'bold', hexRgb(s.color).map((c) => Math.min(c, 200))); T(s.nombre, M + 40, y);
        font(9, 'normal', MUT); T(bits, W - M, y, { align: 'right' }); y += 5;
        if (noteL.length) { font(9, 'italic', MUT); noteL.forEach((l) => { need(5); doc.text(l, M + 4, y); y += 4; }); }
        exNames.forEach((k) => {
          const rows = ss.filter((x) => x.orden + '|' + x.ejercicio_nombre === k).sort((a, b) => a.serie - b.serie);
          const line = rows.map((x) => setTxt(x)).filter((t) => t !== '—').join('   ');
          const nameL = wrap(rows[0].ejercicio_nombre, 62), setL = wrap(line || '-', CW - 70);
          const h = Math.max(nameL.length, setL.length) * 4;
          need(h + 1); font(9, 'bold'); doc.text(nameL, M + 4, y); font(9, 'normal', DARK); doc.text(setL, M + 70, y); y += h;
        });
        y += 4;
      });
    }

    const chart = (pts, col, unit, dec) => {
      need(46); const x0 = M + 10, w = CW - 12, h = 34, top = y;
      const ys = pts.map((p) => p.y), lo = Math.min.apply(null, ys), hi = Math.max.apply(null, ys), pad = (hi - lo) * 0.15 || 1, a = lo - pad, b = hi + pad;
      const t0 = parse(pts[0].x).getTime(), t1 = parse(pts[pts.length - 1].x).getTime() || t0 + 1;
      const px = (d) => x0 + (t1 === t0 ? w / 2 : (parse(d).getTime() - t0) / (t1 - t0) * w), py = (v) => top + h - (v - a) / (b - a) * h;
      doc.setDrawColor.apply(doc, LINE); doc.setLineWidth(0.2);
      [a + (b - a) * 0.1, (a + b) / 2, b - (b - a) * 0.1].forEach((v) => { doc.line(x0, py(v), x0 + w, py(v)); font(7, 'normal', MUT); T((+v).toFixed(dec).replace('.', ','), x0 - 1.5, py(v) + 1, { align: 'right' }); });
      doc.setDrawColor.apply(doc, col); doc.setLineWidth(0.7);
      for (let i = 1; i < pts.length; i++) doc.line(px(pts[i - 1].x), py(pts[i - 1].y), px(pts[i].x), py(pts[i].y));
      doc.setFillColor.apply(doc, col); pts.forEach((p) => doc.circle(px(p.x), py(p.y), pts.length > 40 ? 0.5 : 0.9, 'F'));
      doc.setLineWidth(0.2); font(7, 'normal', MUT); T(fmtShort(pts[0].x), x0, top + h + 4); if (pts.length > 1) T(fmtShort(pts[pts.length - 1].x), x0 + w, top + h + 4, { align: 'right' });
      y = top + h + 9;
    };

    if (R.ret) {
      const act = chs.filter((c) => logs.some((l) => l.reto_id === c.id));
      title('Retos', act.length ? 60 : 0);
      if (!act.length) { font(10, 'normal', MUT); T('Sin registros de retos en este periodo.', M, y); y += 8; }
      act.forEach((c) => {
        const ls = logs.filter((l) => l.reto_id === c.id).sort((a, b) => a.fecha.localeCompare(b.fecha)), best = bestOf(c, ls);
        need(ls.length > 1 ? 62 : 14); font(11, 'bold', hexRgb(c.color).map((v) => Math.min(v, 200))); T('* ' + c.nombre, M, y);
        font(9, 'normal', MUT); T(ls.length + ' días · mejor: ' + fmtVal(best.valor) + ' ' + c.unidad + ' (' + fmtShort(best.fecha) + ')' + (c.objetivo ? ' · objetivo ' + fmtVal(c.objetivo) + ' ' + c.unidad : ''), W - M, y, { align: 'right' });
        y += 5; font(9, 'normal', DARK); T('Primero: ' + fmtVal(ls[0].valor) + ' ' + c.unidad + '  ·  Último: ' + fmtVal(ls[ls.length - 1].valor) + ' ' + c.unidad, M, y); y += 4;
        if (ls.length > 1) chart(ls.map((l) => ({ x: l.fecha, y: +l.valor })), hexRgb(c.color), c.unidad, Number.isInteger(+best.valor) ? 0 : 1); else y += 4;
      });
    }

    if (R.cuerpo) {
      const inR = ms.filter((m) => m.fecha >= R.from && m.fecha <= R.to);
      title('Peso y % de grasa', inR.length > 1 ? 56 : 0);
      if (!inR.length) { font(10, 'normal', MUT); T('Sin registros en este periodo.', M, y); y += 8; }
      [['peso_kg', 'Peso', 'kg'], ['grasa_pct', 'Grasa corporal', '%']].forEach(([k, lab, u]) => {
        const pts = inR.filter((m) => m[k] != null).map((m) => ({ x: m.fecha, y: +m[k] }));
        if (!pts.length) return;
        const d = pts[pts.length - 1].y - pts[0].y;
        need(pts.length > 1 ? 58 : 12); font(11, 'bold'); T(lab, M, y);
        font(9, 'normal', MUT); T(num(pts[0].y, 1) + ' ' + u + '  ->  ' + num(pts[pts.length - 1].y, 1) + ' ' + u + (pts.length > 1 ? '   (' + (d > 0 ? '+' : d < 0 ? '-' : '±') + num(Math.abs(d), 1) + ' ' + u + ')' : ''), W - M, y, { align: 'right' });
        y += 4; if (pts.length > 1) chart(pts, ACC, u, 1); else y += 4;
      });
      if (inR.length) {
        need(14); font(9, 'bold', MUT); const cols = [['fecha', 'Fecha', M], ['peso_kg', 'Peso (kg)', M + 52], ['grasa_pct', 'Grasa (%)', M + 82], ['cintura_cm', 'Cintura (cm)', M + 112], ['nota', 'Nota', M + 142]];
        cols.forEach((c) => T(c[1], c[2], y)); y += 2; doc.setDrawColor.apply(doc, LINE); doc.line(M, y, W - M, y); y += 4;
        inR.slice().reverse().forEach((m) => { need(6); font(9, 'normal');
          cols.forEach((c) => T(c[0] === 'fecha' ? fmtLong(m.fecha) : c[0] === 'nota' ? (doc.splitTextToSize(pdfTxt(m.nota || ''), W - M - c[2])[0] || '') : num(m[c[0]], 1).replace('–', '-'), c[2], y)); y += 5; });
      }
    }
    footer();
    return { blob: doc.output('blob'), name: 'informe-entreno-' + R.from + '_' + R.to + '.pdf' };
  }

  // ---------------------------------------------------------------- ESTADÍSTICAS POR SEMANA / MES / AÑO
  const PER_L = { semana: 'Semana', mes: 'Mes', ano: 'Año' };
  function periodOf(per, off) {
    const t = today();
    if (per === 'semana') { const a = addDays(monday(t), 7 * off); return [a, addDays(a, 6)]; }
    const d = parse(t);
    if (per === 'mes') { const a = new Date(d.getFullYear(), d.getMonth() + off, 1); return [iso(a), iso(new Date(a.getFullYear(), a.getMonth() + 1, 0))]; }
    const y = d.getFullYear() + off; return [y + '-01-01', y + '-12-31'];
  }
  function periodLabel(per, off, a, b) {
    if (per === 'semana') return off === 0 ? 'Esta semana' : off === -1 ? 'Semana pasada' : fmtShort(a) + ' – ' + fmtShort(b);
    if (per === 'mes') { const x = parse(a); return MONTHS_L[x.getMonth()] + ' ' + x.getFullYear(); }
    return a.slice(0, 4);
  }
  async function statsSheet(per, off) {
    const [a, b] = periodOf(per, off);
    let ws = [];
    try { [SPORTS, ws] = await Promise.all([API.sports(), API.workouts(a, b)]); } catch (e) { return fail(e); }
    // Columnas: días (semana y mes) o meses (año)
    const cols = [];
    if (per === 'ano') for (let m = 0; m < 12; m++) { const k = a.slice(0, 4) + '-' + String(m + 1).padStart(2, '0'); cols.push({ k, lab: MONTHS[m].charAt(0).toUpperCase(), tip: MONTHS_L[m], match: (f) => f.slice(0, 7) === k }); }
    else for (let d = a; d <= b; d = addDays(d, 1)) { const n = parse(d).getDate(); cols.push({ k: d, lab: per === 'semana' ? DAYS_S[weekday(d)] : (n === 1 || n % 5 === 0 ? String(n) : ''), tip: fmtLong(d), match: (f) => f === d }); }
    cols.forEach((c) => { const l = ws.filter((w) => c.match(w.fecha)); c.n = l.length; c.min = l.reduce((x, w) => x + (w.duracion_min || 0), 0); c.days = new Set(l.map((w) => w.fecha)).size; });
    const maxN = Math.max(1, ...cols.map((c) => c.n));
    const VW = 320, VH = 150, top = 16, base = 128, gap = per === 'mes' ? 2 : 6, bw = (VW - gap * (cols.length - 1)) / cols.length;
    const bars = cols.map((c, i) => { const x = i * (bw + gap), h = c.n ? Math.max(4, (base - top) * c.n / maxN) : 0;
      return `<g data-i="${i}" class="bar-g"><rect x="${x}" y="0" width="${bw}" height="${VH}" fill="transparent"/>${h ? `<path d="M${x},${base} V${base - h + 4} Q${x},${base - h} ${x + 4},${base - h} H${x + bw - 4} Q${x + bw},${base - h} ${x + bw},${base - h + 4} V${base} Z" fill="${accent2()}"/>` : ''}
        ${c.n && per !== 'mes' ? `<text x="${x + bw / 2}" y="${base - h - 4}" text-anchor="middle" class="bv">${c.n}</text>` : ''}<text x="${x + bw / 2}" y="${VH - 4}" text-anchor="middle" class="bl">${c.lab}</text></g>`; }).join('');
    sheet(`<h2>Entrenos · ${PER_L[per]}</h2>
      <div class="seg" id="sp" style="margin-bottom:10px">${Object.keys(PER_L).map((k) => `<button data-p="${k}" class="${k === per ? 'on' : ''}">${PER_L[k]}</button>`).join('')}</div>
      <div class="weeknav"><button class="icon-btn" id="prev" aria-label="Anterior">‹</button><span class="label">${esc(periodLabel(per, off, a, b))}</span><button class="icon-btn" id="next" aria-label="Siguiente" ${off >= 0 ? 'disabled' : ''}>›</button></div>
      <div class="card chart-card"><svg class="bars" viewBox="0 0 ${VW} ${VH}" role="img" aria-label="Entrenos por ${per === 'ano' ? 'mes' : 'día'}"><line x1="0" x2="${VW}" y1="${base}" y2="${base}" class="axis"/>${bars}</svg>
        <div class="muted small" id="tip" style="min-height:18px;margin-top:6px">Toca una barra para ver el detalle.</div></div>
      ${statsBlock(ws)}
      ${off < 0 ? '<button class="btn ghost block" id="now" style="margin-top:10px">Volver al periodo actual</button>' : ''}`, (s) => {
      on(s, '#sp button', 'click', (x) => statsSheet(x.dataset.p, 0));
      s.querySelector('#prev').onclick = () => statsSheet(per, off - 1);
      if (off < 0) { s.querySelector('#next').onclick = () => statsSheet(per, off + 1); s.querySelector('#now').onclick = () => statsSheet(per, 0); }
      s.querySelectorAll('.bar-g').forEach((g) => g.addEventListener('click', () => {
        const c = cols[+g.dataset.i]; s.querySelectorAll('.bar-g').forEach((x) => x.classList.toggle('sel', x === g));
        s.querySelector('#tip').textContent = c.tip + ': ' + (c.n ? c.n + (c.n === 1 ? ' entreno' : ' entrenos') + (per === 'ano' ? ' · ' + c.days + (c.days === 1 ? ' día' : ' días') : '') + (c.min ? ' · ' + hmShort(c.min) : '') : 'sin entrenos');
      }));
    });
  }

  async function viewProfile(main) {
    main.innerHTML = '<div class="splash" style="min-height:40vh"><img src="assets/icon-192.png" alt="" style="width:56px"></div>';
    let p = {}, ms = [], ws = [], chs = [], logs = [];
    try { [p, ms, SPORTS, ws, chs, logs] = await Promise.all([API.getProfile(), API.measures(), API.sports(), API.workouts(today().slice(0, 4) + '-01-01', addDays(monday(today()), 6)), API.challenges(), API.challengeLogs({})]); } catch (e) { fail(e); }
    CHS = chs;
    p = p || {};
    const last = (k) => { for (let i = ms.length - 1; i >= 0; i--) if (ms[i][k] != null) return ms[i]; return null; };
    const lw = last('peso_kg'), lg = last('grasa_pct');
    const days = (RANGES.find((r) => r[0] === PROF.range) || RANGES[1])[2];
    const from = days ? addDays(today(), -days) : '0000-00-00';
    const inRange = ms.filter((m) => m.fecha >= from);
    const series = (k) => inRange.filter((m) => m[k] != null).map((m) => ({ x: m.fecha, y: m[k] }));
    const delta = (k, unit) => { const s = series(k); if (s.length < 2) return ''; const d = s[s.length - 1].y - s[0].y;
      return `<span class="delta">${d > 0 ? '+' : d < 0 ? '−' : '±'}${num(Math.abs(d), 1)} ${unit}</span>`; };
    const hist = ms.slice().reverse(); const shown = PROF.all ? hist : hist.slice(0, 8);

    main.innerHTML = demoBanner() + `<div class="card"><div class="row" style="gap:14px">
        <div class="avatar">${esc((p.nombre || '?').trim().charAt(0).toUpperCase())}</div>
        <div class="grow"><h2 style="font-size:20px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(p.nombre || 'Sin nombre')}</h2>
        <div class="muted small">${esc(p.objetivo ? OBJ[p.objetivo] : 'Sin objetivo')}</div></div>
        <button class="icon-btn" id="settings" aria-label="Ajustes">${I.ajustes}</button></div>
        <div class="stat-row">
          <div class="stat"><b>${p.altura_cm ? esc(p.altura_cm) : '–'}</b><span>cm</span></div>
          <div class="stat"><b>${age(p.fecha_nacimiento) ?? '–'}</b><span>años</span></div>
          <div class="stat"><b>${lw ? num(lw.peso_kg, 1) : '–'}</b><span>kg</span></div>
        </div>
        <div class="row" style="margin-top:12px"><button class="btn grow" id="edit">Editar perfil</button><button class="btn grow" id="pdf">Informe PDF</button></div></div>

      <div class="section-title">Entrenos</div>
      <div class="seg wide three" id="per">${['semana', 'mes', 'ano'].map((k) => { const [a, b] = periodOf(k, 0); return `<button data-p="${k}"><b>${ws.filter((w) => w.fecha >= a && w.fecha <= b).length}</b><small>${PER_L[k]}</small></button>`; }).join('')}</div>
      <p class="muted small" style="margin:-2px 0 8px">Entrenos de esta semana, este mes y este año. Toca uno para ver su gráfica.</p>
      <div class="section-title">Retos</div>
      ${chs.filter((c) => c.activo).length ? chs.filter((c) => c.activo).map((c) => { const ls = logs.filter((l) => l.reto_id === c.id), b = bestOf(c, ls);
        return `<button class="list-item" data-reto="${c.id}"><i class="dot" style="background:${esc(c.color)}"></i><span class="grow"><b>★ ${esc(c.nombre)}</b><br><span class="muted small">${b ? 'Mejor: ' + esc(fmtVal(b.valor)) + ' ' + esc(c.unidad) + ' · ' : ''}${ls.length} días</span></span><span class="chev">${I.chev}</span></button>`; }).join('')
        : '<div class="empty-state">Aún no tienes retos. Créalos en la pestaña Entrenos.</div>'}
      <div class="row" style="justify-content:space-between;margin:18px 0 8px"><div class="section-title" style="margin:0">Progreso corporal</div>
        <button class="btn sm primary" id="addm">＋ Registrar</button></div>
      ${ms.length ? `<div class="seg wide" id="rng">${RANGES.map((r) => `<button data-r="${r[0]}" class="${r[0] === PROF.range ? 'on' : ''}">${r[1]}</button>`).join('')}</div>
      <div class="card chart-card"><div class="row"><span class="grow"><span class="muted small">Peso</span><br><b class="big">${lw ? num(lw.peso_kg, 1) : '–'}</b> <span class="muted">kg</span></span>${delta('peso_kg', 'kg')}</div><div class="chart" data-k="peso_kg" data-u="kg"></div></div>
      <div class="card chart-card"><div class="row"><span class="grow"><span class="muted small">Grasa corporal</span><br><b class="big">${lg ? num(lg.grasa_pct, 1) : '–'}</b> <span class="muted">%</span></span>${delta('grasa_pct', '%')}</div><div class="chart" data-k="grasa_pct" data-u="%"></div></div>
      <div class="section-title">Historial</div>
      <div class="wlist">${shown.map((m) => `<button class="wcard" data-m="${m.id}" style="--c:var(--accent-2)"><span class="bar"></span><span class="grow"><b>${esc(fmtLong(m.fecha))}</b>
        <span class="muted small">${esc(MEAS.filter((x) => m[x[0]] != null).map((x) => x[1] + ' ' + num(m[x[0]], x[3]) + ' ' + x[2]).join(' · '))}</span>${m.nota ? `<span class="small note">${esc(m.nota)}</span>` : ''}</span><span class="chev">${I.chev}</span></button>`).join('')}</div>
      ${hist.length > 8 ? `<button class="btn ghost block" id="more" style="margin-top:8px">${PROF.all ? 'Ver menos' : 'Ver todo (' + hist.length + ')'}</button>` : ''}`
      : `<div class="empty-state">Aún no hay registros.<br><span class="small">Pulsa «＋ Registrar» para apuntar tu peso y tu % de grasa.</span></div>`}
      ${ME.nutricion ? `<div class="row" style="justify-content:space-between;margin:18px 0 8px"><div class="section-title" style="margin:0">Evaluaciones</div>
        <button class="btn sm primary" id="adde">＋ Añadir</button></div>
      <div id="evals"><div class="muted small">Cargando evaluaciones…</div></div>` : ''}
      <div class="row" style="justify-content:space-between;margin:18px 0 8px"><div class="section-title" style="margin:0">Fotos</div>
        <button class="btn sm primary" id="addf">＋ Foto</button></div>
      <div id="fotos"><div class="muted small">Cargando fotos…</div></div>
`;
    photosSection(main.querySelector('#fotos'), main.querySelector('#addf'));
    if (ME.nutricion) {
      evalSection(main.querySelector('#evals'), () => viewProfile(main));
      main.querySelector('#adde').onclick = () => evalForm(null, () => viewProfile(main));
    }

    const rerender = () => viewProfile(main);
    main.querySelector('#settings').onclick = () => { location.hash = 'ajustes'; };
    on(main, '#per button', 'click', (b) => statsSheet(b.dataset.p, 0));
    on(main, '[data-reto]', 'click', (b) => { RETO.open = b.dataset.reto; location.hash = 'entrenos'; });
    main.querySelector('#edit').onclick = () => profileSheet(p, rerender);
    main.querySelector('#pdf').onclick = () => reportSheet();
    main.querySelector('#addm').onclick = () => measureSheet(ms.find((m) => m.fecha === today()) || { fecha: today() }, ms, rerender);
    on(main, '#rng button', 'click', (b) => { PROF.range = b.dataset.r; localStorage.setItem('ne_prof_range', PROF.range); rerender(); });
    on(main, '[data-m]', 'click', (b) => measureSheet(ms.find((m) => m.id === b.dataset.m), ms, rerender));
    const more = main.querySelector('#more'); if (more) more.onclick = () => { PROF.all = !PROF.all; rerender(); };
    main.querySelectorAll('.chart').forEach((el) => lineChart(el, series(el.dataset.k), el.dataset.u));
  }

  // ---------------------------------------------------------------- EVALUACIONES DEL NUTRICIONISTA
  // [clave, etiqueta, unidad, decimales] · decimales null = texto
  const EVAL = [
    ['Datos', [['edad', 'Edad', 'años', 1], ['peso', 'Peso', 'kg', 2], ['talla', 'Talla', 'cm', 1], ['imc', 'IMC', '', 2], ['imc_txt', 'IMC · valoración', '', null], ['ict', 'Índice cintura/talla', '', 2], ['ict_txt', 'Cintura/talla · valoración', '', null]]],
    ['Pliegues', [['pl_triceps', 'Tríceps', 'mm', 1], ['pl_subescapular', 'Subescapular', 'mm', 1], ['pl_biceps', 'Bíceps', 'mm', 1], ['pl_cresta', 'Cresta ilíaca', 'mm', 1], ['pl_supraespinal', 'Supraespinal', 'mm', 1], ['pl_abdominal', 'Abdominal', 'mm', 1], ['pl_muslo', 'Muslo', 'mm', 1], ['pl_pierna', 'Pierna', 'mm', 1], ['sum6', 'Σ 6 pliegues', 'mm', 1], ['sum8', 'Σ 8 pliegues', 'mm', 1]]],
    ['Perímetros', [['pe_brazo_rel', 'Brazo relajado', 'cm', 1], ['pe_brazo_con', 'Brazo contraído', 'cm', 1], ['pe_cintura', 'Cintura', 'cm', 1], ['pe_cadera', 'Caderas', 'cm', 1], ['pe_muslo', 'Muslo', 'cm', 1], ['pe_pierna', 'Pierna', 'cm', 1]]],
    ['Diámetros', [['di_humero', 'Húmero', 'cm', 1], ['di_muneca', 'Muñeca', 'cm', 1], ['di_femur', 'Fémur', 'cm', 1]]],
    ['Índices', [['icc', 'Índice cintura/cadera', '', 2], ['icc_txt', 'Cintura/cadera · valoración', '', null], ['ime', 'Índice músculo/esquelético', '', 1], ['ime_txt', 'Músculo/esquelético · valoración', '', null]]],
    ['Composición corporal', [['mm_pct', 'Masa muscular (Lee)', '%', 1], ['mm_kg', 'Masa muscular (Lee)', 'kg', 2], ['mo_pct', 'Masa ósea (Rocha)', '%', 1], ['mo_kg', 'Masa ósea (Rocha)', 'kg', 2], ['mr_pct', 'Masa residual', '%', 1], ['mr_kg', 'Masa residual', 'kg', 2],
      ['mgf_pct', 'Masa grasa (Faulkner)', '%', 1], ['mgf_kg', 'Masa grasa (Faulkner)', 'kg', 2], ['mgc_pct', 'Masa grasa (Carter)', '%', 1], ['mgc_kg', 'Masa grasa (Carter)', 'kg', 2], ['mg_withers', 'Masa grasa (gráfico, Withers)', '%', 2]]],
    ['Áreas musculares', [['am_brazo', 'Brazo', 'cm²', 1], ['am_muslo', 'Muslo', 'cm²', 1], ['am_pierna', 'Pierna', 'cm²', 1]]],
    ['Perímetros corregidos', [['pc_brazo', 'Brazo', 'cm', 1], ['pc_muslo', 'Muslo', 'cm', 1], ['pc_pierna', 'Pierna', 'cm', 1], ['pc_suma', 'Suma perímetros corregidos', 'cm', 1]]],
    ['Somatotipo', [['endo', 'Endomorfia', '', 2], ['meso', 'Mesomorfia', '', 2], ['ecto', 'Ectomorfia', '', 2], ['soma_x', 'X', '', 2], ['soma_y', 'Y', '', 2]]]
  ];
  const EVAL_F = {}; EVAL.forEach((g) => g[1].forEach((f) => { EVAL_F[f[0]] = f; }));
  // Gráficas de evolución disponibles
  const EVAL_CH = [['peso', 'Peso'], ['sum6', 'Σ6 pliegues'], ['sum8', 'Σ8 pliegues'], ['mgf_pct', '% grasa Faulkner'], ['mgc_pct', '% grasa Carter'], ['mm_kg', 'Músculo kg'], ['pe_cintura', 'Cintura'], ['pc_suma', 'Σ perím. corregidos']];
  const EV = { ch: localStorage.getItem('ne_eval_ch') || 'peso' };
  const evLabel = (f) => f[1] + (f[2] ? ' (' + f[2] + ')' : '');
  const evVal = (f, v) => v == null || v === '' ? '–' : f[3] == null ? String(v) : num(v, f[3]) + (f[2] ? ' ' + f[2] : '');
  const evTitle = (e) => 'Evaluación' + (e.numero ? ' #' + e.numero : '') + ' · ' + parse(e.fecha).toLocaleDateString('es-ES');

  async function evalSection(box, done) {
    let evs = [];
    try { evs = await API.evaluations(); } catch (e) { box.innerHTML = `<div class="empty-state small">No se pudieron cargar las evaluaciones.<br><span class="muted">${esc(e.message)}</span></div>`; return; }
    const last = evs[evs.length - 1];
    if (!last) { box.innerHTML = `<div class="empty-state">Aún no hay evaluaciones.<br><span class="small">Pulsa «＋ Añadir» para meter la de tu nutricionista o importarla.</span></div>`; return; }
    const prev = evs[evs.length - 2];
    const kpi = (k) => { const f = EVAL_F[k], v = last.datos[k], p = prev && prev.datos[k];
      const d = v != null && p != null ? v - p : null;
      return `<div class="stat"><b>${v == null ? '–' : num(v, f[3] > 1 ? 1 : f[3])}</b><span>${esc(f[1].replace(/ \(.*\)/, ''))}${f[2] ? ' · ' + f[2] : ''}</span>${d != null ? `<small class="delta">${d > 0 ? '+' : d < 0 ? '−' : '±'}${num(Math.abs(d), 1)}</small>` : ''}</div>`; };
    const pts = evs.filter((e) => e.datos[EV.ch] != null).map((e) => ({ x: e.fecha, y: +e.datos[EV.ch] }));
    box.innerHTML = `<button class="card ev-last" data-ev="${last.id}"><div class="row"><span class="grow"><b>${esc(evTitle(last))}</b><br><span class="muted small">${esc(last.profesional || '')}</span></span><span class="chev">${I.chev}</span></div>
        <div class="stat-row ev-kpis">${kpi('peso')}${kpi('sum6')}${kpi('mgf_pct')}${kpi('mm_kg')}</div></button>
      <div class="chips ev-ch">${EVAL_CH.map((c) => `<button class="chip ${c[0] === EV.ch ? 'on' : ''}" data-c="${c[0]}">${esc(c[1])}</button>`).join('')}</div>
      <div class="card chart-card"><span class="muted small">${esc(evLabel(EVAL_F[EV.ch]))} · ${evs.length} ${evs.length === 1 ? 'evaluación' : 'evaluaciones'}</span><div class="chart" id="evchart"></div></div>
      ${evs.length > 1 ? `<div class="wlist">${evs.slice().reverse().slice(1).map((e) => `<button class="wcard" data-ev="${e.id}" style="--c:var(--accent-2)"><span class="bar"></span><span class="grow"><b>${esc(evTitle(e))}</b><span class="muted small">${e.datos.peso != null ? num(e.datos.peso, 1) + ' kg' : ''}${e.datos.sum6 != null ? ' · Σ6 ' + num(e.datos.sum6, 1) + ' mm' : ''}</span></span><span class="chev">${I.chev}</span></button>`).join('')}</div>` : ''}`;
    lineChart(box.querySelector('#evchart'), pts, EVAL_F[EV.ch][2] || '');
    on(box, '.ev-ch .chip', 'click', (b) => { EV.ch = b.dataset.c; localStorage.setItem('ne_eval_ch', EV.ch); evalSection(box, done); });
    on(box, '[data-ev]', 'click', (b) => evalDetail(evs.find((e) => e.id === b.dataset.ev), evs, done));
  }

  function evalDetail(e, evs, done) {
    const prev = evs.filter((x) => x.fecha < e.fecha).slice(-1)[0];
    sheet(`<h2>${esc(evTitle(e))}</h2>${e.profesional ? `<p class="muted small" style="margin-top:-6px">${esc(e.profesional)}</p>` : ''}
      ${prev ? `<p class="muted small">Entre paréntesis, la diferencia con la evaluación del ${esc(fmtShort(prev.fecha))}.</p>` : ''}
      ${EVAL.map((g) => { const rows = g[1].filter((f) => e.datos[f[0]] != null && e.datos[f[0]] !== ''); if (!rows.length) return '';
        return `<div class="section-title">${esc(g[0])}</div><div class="ev-table">${rows.map((f) => { const v = e.datos[f[0]], p = prev && prev.datos[f[0]];
          const d = f[3] != null && p != null ? v - p : null;
          return `<div class="ev-row"><span>${esc(f[1])}</span><b>${esc(evVal(f, v))}${d != null && d !== 0 ? ` <small class="muted">(${d > 0 ? '+' : '−'}${num(Math.abs(d), f[3])})</small>` : ''}</b></div>`; }).join('')}</div>`; }).join('')}
      ${e.nota ? `<div class="section-title">Nota</div><p>${esc(e.nota)}</p>` : ''}
      <button class="btn block" id="edit" style="margin-top:14px">Editar</button>`, (s) => {
      s.querySelector('#edit').onclick = () => evalForm(e, done);
    });
  }

  function evalForm(e, done) {
    e = JSON.parse(JSON.stringify(e || { fecha: today(), datos: {} }));
    const inp = (f) => { const v = e.datos[f[0]];
      return `<label class="field"><span>${esc(evLabel(f))}</span><input data-k="${f[0]}" type="text" ${f[3] == null ? 'maxlength="200"' : 'inputmode="decimal" autocomplete="off"'} value="${v == null ? '' : esc(f[3] == null ? v : String(v).replace('.', ','))}"></label>`; };
    sheet(`<h2>${e.id ? 'Editar evaluación' : 'Nueva evaluación'}</h2>
      ${!e.id ? `<label class="btn block" style="margin-bottom:12px"><input type="file" id="file" accept=".json,application/json" hidden>Importar desde archivo .json</label>` : ''}
      <form id="f">
      <div class="grid2"><label class="field"><span>Fecha</span><input type="date" id="fecha" value="${esc(e.fecha)}" required></label>
        <label class="field"><span>Número</span><input id="numero" type="text" inputmode="numeric" value="${esc(e.numero || '')}" placeholder="Ej.: 2"></label></div>
      <label class="field"><span>Profesional</span><input id="prof" maxlength="120" value="${esc(e.profesional || '')}"></label>
      ${EVAL.map((g, i) => `<details ${i < 2 ? 'open' : ''}><summary>${esc(g[0])}</summary><div class="grid2" style="margin-top:10px">${g[1].map(inp).join('')}</div></details>`).join('')}
      <label class="field" style="margin-top:12px"><span>Nota</span><input id="nota" maxlength="1000" value="${esc(e.nota || '')}"></label>
      <button class="btn primary block" id="save">Guardar</button>
      ${e.id ? '<button type="button" class="btn danger block" id="del" style="margin-top:8px">Borrar evaluación</button>' : ''}</form>`, (s) => {
      const file = s.querySelector('#file');
      if (file) file.onchange = async () => {
        try {
          const j = JSON.parse(await file.files[0].text());
          if (!j.fecha || !j.datos) throw new Error('El archivo no es una evaluación');
          await API.saveEvaluation({ fecha: j.fecha, numero: j.numero, profesional: j.profesional, nota: j.nota, datos: j.datos });
          closeSheet(); toast('Evaluación importada'); done();
        } catch (err) { fail(err); }
      };
      s.querySelector('#f').onsubmit = async (ev) => {
        ev.preventDefault();
        const datos = {};
        s.querySelectorAll('[data-k]').forEach((x) => { const f = EVAL_F[x.dataset.k], v = x.value.trim(); if (v === '') return;
          if (f[3] == null) datos[f[0]] = v; else { const n = +v.replace(',', '.'); if (isFinite(n)) datos[f[0]] = n; } });
        if (!Object.keys(datos).length) return toast('Apunta al menos un dato', true);
        const b = s.querySelector('#save'); b.disabled = true;
        try {
          await API.saveEvaluation({ id: e.id, fecha: s.querySelector('#fecha').value, numero: s.querySelector('#numero').value, profesional: s.querySelector('#prof').value, nota: s.querySelector('#nota').value, datos });
          closeSheet(); toast('Evaluación guardada'); done();
        } catch (err) { fail(err); b.disabled = false; }
      };
      const del = s.querySelector('#del');
      if (del) del.onclick = () => confirmSheet('¿Borrar esta evaluación?', 'No se puede deshacer.', 'Borrar', async () => { await API.deleteEvaluation(e.id); toast('Evaluación borrada'); done(); });
    });
  }

  function profileSheet(p, done) {
    sheet(`<h2>Editar perfil</h2><form id="f">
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
          closeSheet(); toast('Perfil guardado'); done();
        } catch (err) { fail(err); b.disabled = false; }
      };
    });
  }

  function measureSheet(m, all, done) {
    m = Object.assign({}, m);
    const prev = all.filter((x) => x.fecha < m.fecha).slice(-1)[0];
    const input = (k, label, unit, ph) => `<label class="field"><span>${label} (${unit})</span><input id="${k}" type="text" inputmode="decimal" autocomplete="off" pattern="[0-9]+([.,][0-9]+)?" value="${m[k] != null ? esc(String(m[k]).replace('.', ',')) : ''}" placeholder="${ph != null ? esc(num(ph, 1)) : ''}"></label>`;
    const extra = MEAS.slice(2).some((x) => m[x[0]] != null);
    sheet(`<h2>${m.id ? 'Editar registro' : 'Registrar progreso'}</h2><form id="f">
      <label class="field"><span>Fecha</span><input type="date" id="fecha" value="${esc(m.fecha)}" required></label>
      <div class="grid2">${input('peso_kg', 'Peso', 'kg', prev && prev.peso_kg)}${input('grasa_pct', 'Grasa', '%', prev && prev.grasa_pct)}</div>
      <details ${extra ? 'open' : ''}><summary>Medidas (opcional)</summary><div class="grid2" style="margin-top:10px">${MEAS.slice(2).map((x) => input(x[0], x[1], x[2], prev && prev[x[0]])).join('')}</div></details>
      <label class="field"><span>Nota</span><input id="nota" maxlength="500" value="${esc(m.nota || '')}" placeholder="Ej.: en ayunas"></label>
      ${!m.id ? '<p class="muted small">Si ya hay un registro ese día, se completa con lo que apuntes.</p>' : ''}
      <button class="btn primary block" id="save">Guardar</button>
      ${m.id ? '<button type="button" class="btn danger block" id="del" style="margin-top:8px">Borrar registro</button>' : ''}</form>`, (s) => {
      s.querySelector('#f').onsubmit = async (e) => {
        e.preventDefault();
        const row = { id: m.id, fecha: s.querySelector('#fecha').value, nota: s.querySelector('#nota').value.trim() || null };
        MEAS.forEach((x) => { const v = s.querySelector('#' + x[0]).value.replace(',', '.'); row[x[0]] = v === '' ? null : +v; });
        if (!MEAS.some((x) => row[x[0]] != null)) return toast('Apunta al menos el peso o la grasa', true);
        // Si ya hay un registro ese día, se completa con lo nuevo sin perder lo que ya tenía
        const same = all.find((x) => x.fecha === row.fecha && x.id !== m.id);
        if (same) { MEAS.forEach((x) => { if (row[x[0]] == null) row[x[0]] = same[x[0]]; }); if (!row.nota) row.nota = same.nota; if (m.id) await API.deleteMeasure(m.id).catch(() => {}); row.id = same.id; }
        const b = s.querySelector('#save'); b.disabled = true;
        try { await API.saveMeasure(row); closeSheet(); toast('Registro guardado'); done(); } catch (err) { fail(err); b.disabled = false; }
      };
      const del = s.querySelector('#del');
      if (del) del.onclick = () => confirmSheet('¿Borrar este registro?', 'No se puede deshacer.', 'Borrar', async () => { await API.deleteMeasure(m.id); toast('Registro borrado'); done(); });
    });
  }

  // Gráfica de línea (una serie) en SVG, con cruceta y valor al tocar/arrastrar
  function lineChart(el, pts, unit, color) {
    color = color || accent2();
    if (!pts.length) { el.innerHTML = '<p class="muted small" style="margin:12px 0 4px">Sin datos en este periodo.</p>'; return; }
    const W = Math.max(240, el.clientWidth), H = 170, L = 34, R = 10, T = 12, B = 24;
    const xs = pts.map((p) => parse(p.x).getTime()), ys = pts.map((p) => p.y);
    let x0 = Math.min(...xs), x1 = Math.max(...xs); if (x0 === x1) { x0 -= 864e5 * 3; x1 += 864e5 * 3; }
    let y0 = Math.min(...ys), y1 = Math.max(...ys); const padY = Math.max((y1 - y0) * 0.15, 0.5); y0 -= padY; y1 += padY;
    const step = niceStep((y1 - y0) / 3); y0 = Math.floor(y0 / step) * step; y1 = Math.ceil(y1 / step) * step;
    const X = (t) => L + (t - x0) / (x1 - x0) * (W - L - R), Y = (v) => T + (1 - (v - y0) / (y1 - y0)) * (H - T - B);
    const ticks = []; for (let v = y0; v <= y1 + 1e-9; v += step) ticks.push(v);
    const dec = step < 1 ? 1 : 0;
    const path = pts.map((p, i) => (i ? 'L' : 'M') + X(xs[i]).toFixed(1) + ' ' + Y(p.y).toFixed(1)).join(' ');
    const area = path + ` L${X(xs[xs.length - 1]).toFixed(1)} ${H - B} L${X(xs[0]).toFixed(1)} ${H - B} Z`;
    const xl = [0, pts.length - 1].filter((v, i, a) => a.indexOf(v) === i);
    const gid = 'g' + Math.random().toString(36).slice(2, 7);
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}" role="img" aria-label="Evolución en ${esc(unit)}">
      <defs><linearGradient id="${gid}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".28"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>
      ${ticks.map((v) => `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="#2a2433" stroke-width="1"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end" font-size="11" fill="#a39cae">${(+v.toFixed(dec)).toString().replace('.', ',')}</text>`).join('')}
      ${xl.map((i) => `<text x="${X(xs[i])}" y="${H - 6}" text-anchor="${i === 0 && pts.length > 1 ? 'start' : 'end'}" font-size="11" fill="#a39cae">${esc(fmtShort(pts[i].x))}</text>`).join('')}
      ${pts.length > 1 ? `<path d="${area}" fill="url(#${gid})"/><path d="${path}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>` : ''}
      ${pts.length <= 40 ? pts.map((p, i) => `<circle cx="${X(xs[i])}" cy="${Y(p.y)}" r="${i === pts.length - 1 ? 5 : 3}" fill="${color}" stroke="#0f0d14" stroke-width="2"/>`).join('') : `<circle cx="${X(xs[xs.length - 1])}" cy="${Y(ys[ys.length - 1])}" r="5" fill="${color}" stroke="#0f0d14" stroke-width="2"/>`}
      <g class="hover" style="display:none"><line y1="${T}" y2="${H - B}" stroke="#fff" stroke-opacity=".5" stroke-dasharray="3 3"/><circle r="6" fill="#fff" stroke="${color}" stroke-width="3"/></g>
      <rect x="${L}" y="0" width="${W - L - R}" height="${H}" fill="transparent" style="touch-action:pan-y"/></svg><div class="tip" style="display:none"></div>`;
    const svg = el.querySelector('svg'), g = el.querySelector('.hover'), tip = el.querySelector('.tip');
    const show = (ev) => {
      const r = svg.getBoundingClientRect(); const x = (ev.clientX - r.left) * (W / r.width);
      let bi = 0; xs.forEach((t, i) => { if (Math.abs(X(t) - x) < Math.abs(X(xs[bi]) - x)) bi = i; });
      const cx = X(xs[bi]), cy = Y(ys[bi]);
      g.style.display = ''; g.querySelector('line').setAttribute('x1', cx); g.querySelector('line').setAttribute('x2', cx);
      g.querySelector('circle').setAttribute('cx', cx); g.querySelector('circle').setAttribute('cy', cy);
      tip.style.display = ''; tip.innerHTML = `<b>${num(ys[bi], 1)} ${esc(unit)}</b><br>${esc(fmtShort(pts[bi].x))}`;
      const px = cx * r.width / W; tip.style.left = Math.min(Math.max(px - tip.offsetWidth / 2, 0), r.width - tip.offsetWidth) + 'px';
    };
    const hide = () => { g.style.display = 'none'; tip.style.display = 'none'; };
    svg.addEventListener('pointerdown', show); svg.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || e.buttons) show(e); });
    svg.addEventListener('pointerleave', hide); svg.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') setTimeout(hide, 1800); });
  }
  function niceStep(raw) { const p = Math.pow(10, Math.floor(Math.log10(raw || 1))), n = raw / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p; }

  // ---------------------------------------------------------------- AJUSTES
  async function viewSettings(main) {
    const u = await API.user().catch(() => null);
    const hasPin = !!pinData();
    main.innerHTML = demoBanner() + `
      <div class="section-title">Cuenta</div>
      <div class="card"><div class="muted small">Sesión iniciada como</div><div style="overflow-wrap:anywhere">${esc(API.demo ? 'Modo demo' : (u && u.email) || '')}</div></div>
      <div class="section-title">Color de la app</div>
      <div class="seg wide" id="tema" style="grid-template-columns:1fr 1fr">${[['lila', 'Lila'], ['verde', 'Verde neón']].map(([k, l]) => `<button data-tema="${k}" class="${ME.tema === k ? 'on' : ''}">${l}</button>`).join('')}</div>
      <div class="section-title">Compartir entrenos</div>
      <div id="share"><div class="muted small">Cargando…</div></div>
      <div class="section-title">Seguridad en este móvil</div>
      <button class="list-item" id="pin"><span class="grow"><b>${hasPin ? 'Cambiar PIN' : 'Activar PIN'}</b><br><span class="muted small">${hasPin ? 'La app pide el PIN al abrirla' : 'Pide un PIN de 4 cifras al abrir la app'}</span></span><span class="chev">${I.chev}</span></button>
      ${hasPin ? '<button class="list-item" id="nopin"><span class="grow"><b>Quitar PIN</b></span><span class="chev">' + I.chev + '</span></button>' : ''}
      <div class="section-title">Deportes</div>
      <div id="sports"></div>
      <div class="section-title">Biblioteca</div>
      <button class="list-item" id="implib"><span class="grow"><b>Importar biblioteca de ejercicios</b><br><span class="muted small">Desde el archivo importar_biblioteca.json</span></span><span class="chev">${I.chev}</span></button>
      <div class="section-title">Modo demo</div>
      ${API.demo
        ? (API.configured ? '<button class="btn block" id="exitdemo">Salir del modo demo</button>' : '<div class="card muted small">La app aún no está conectada a Supabase, así que funciona solo en modo demo.</div>') + '<button class="btn ghost block" id="resetdemo" style="margin-top:8px">Borrar datos de prueba</button>'
        : '<button class="btn block" id="demo">Probar el modo demo</button><p class="muted small">No toca tus datos reales.</p>'}
      ${!API.demo ? '<div class="section-title">Sesión</div><button class="btn danger block" id="logout">Cerrar sesión</button>' : ''}
      <p class="muted small" style="text-align:center;margin-top:24px">Nutri Entreno · v${VERSION}</p>`;
    const q = (s) => main.querySelector(s);
    sportsSection(q('#sports'));
    shareSection(q('#share'));
    on(main, '#tema button', 'click', async (b) => {
      const old = ME.tema; ME.tema = b.dataset.tema; applyTheme(); viewSettings(main);
      try { await API.saveTheme(ME.tema); } catch (e) { ME.tema = old; applyTheme(); viewSettings(main); fail(e); }
    });
    q('#implib').onclick = () => importLibrary(() => { location.hash = 'biblioteca'; });
    q('#pin').onclick = () => pinSetupSheet(() => viewSettings(main));
    if (q('#nopin')) q('#nopin').onclick = () => { localStorage.removeItem(PIN_KEY); toast('PIN quitado'); viewSettings(main); };
    if (q('#exitdemo')) q('#exitdemo').onclick = () => API.exitDemo();
    if (q('#demo')) q('#demo').onclick = () => API.enterDemo();
    if (q('#resetdemo')) q('#resetdemo').onclick = () => { API.reset(); location.reload(); };
    if (q('#logout')) q('#logout').onclick = async () => { await API.signOut(); unlocked = false; location.hash = ''; boot(); };
  }

  // Con quién compartes tus entrenos (ellos los ven en su calendario) y quién te los comparte a ti
  async function shareSection(box) {
    const ps = await API.partners();
    const redraw = () => shareSection(box);
    box.innerHTML = `${ps.map((x) => `<div class="list-item" style="cursor:default"><span class="grow"><b>${esc(x.nombre)}</b><br><span class="muted small">${[x.yo_comparto ? 'Ve tus entrenos' : 'No ve tus entrenos', x.me_comparte ? 'tú ves los suyos' : 'no te comparte los suyos'].join(' · ')}</span></span>
        ${x.yo_comparto ? `<button class="btn sm ghost" data-stop="${esc(x.user_id)}">Dejar de compartir</button>` : `<button class="btn sm" data-add="${esc(x.user_id)}">Compartir</button>`}</div>`).join('')}
      ${API.demo ? '' : '<button class="list-item" id="addshare"><span class="grow"><b>Compartir con alguien</b><br><span class="muted small">Verá tus entrenos (no tus medidas, fotos ni retos)</span></span><span class="chev">' + I.chev + '</span></button>'}
      <p class="muted small">En tu calendario salen con un punto de su color los entrenos de quien te los comparte.</p>`;
    on(box, '[data-stop]', 'click', (b) => { const x = ps.find((y) => y.user_id === b.dataset.stop);
      confirmSheet('¿Dejar de compartir con ' + x.nombre + '?', 'Dejará de ver tus entrenos en su calendario.', 'Dejar de compartir', async () => { await API.stopSharing(x.user_id); toast('Ya no compartes tus entrenos'); redraw(); }); });
    const ask = (email) => sheet(`<h2>Compartir tus entrenos</h2><form id="f"><label class="field"><span>Email de su usuario en la app</span><input type="email" id="em" autocomplete="off" required value="${esc(email || '')}"></label>
      <p class="muted small">Solo verá tus entrenos del calendario. Para que tú veas los suyos, tiene que compartir él también.</p><button class="btn primary block">Compartir</button></form>`, (s) => {
      s.querySelector('#f').onsubmit = async (e) => { e.preventDefault();
        try { await API.shareWith(s.querySelector('#em').value); closeSheet(); toast('Entrenos compartidos'); redraw(); } catch (err) { fail(err); } };
    });
    on(box, '[data-add]', 'click', () => ask(''));
    const a = box.querySelector('#addshare'); if (a) a.onclick = () => ask('');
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
