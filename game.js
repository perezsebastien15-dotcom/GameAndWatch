// Règles de Coup de Pression, sans affichage : partagées par la page, la démo du mode Heure et les tests.
// Script classique (pas un module) pour que index.html s'ouvre aussi d'un double-clic.
globalThis.CDP = (() => {
  const SEATS = 5, TRAY = 5, KEG = 8, SWAP = 5, FULL = 8, GOOD = 6, PERFECT = 7;
  const HEAVY = 4, SAFE_STEP = 0.45, DOWN = 2, FREEZE = 2.2, LIFT = 0.8;

  const create = (mode, rnd = Math.random) => ({
    mode, rnd, t: 0, score: 0, misses: 0, served: 0, over: false, ev: [],
    pos: 0, tray: [], lastStep: -9, down: 0,
    clients: Array(SEATS).fill(null), spawnIn: 0.8, freeze: 0, fight: -1,
    beer: 0, kegs: [KEG, KEG, KEG], swap: 0, pouring: false, level: 0, glass: null, spill: 0,
    lift: { at: 0, dir: 0, load: [] },
  });
  const round = (s) => 1 + Math.floor(s.served / 8); // « tournée » : le niveau de difficulté
  const pourTime = (s) => Math.max(0.95, 1.55 - 0.05 * round(s));
  // Début doux, puis ça se corse à chaque tournée : plus de patience et peu de clients au départ.
  const patience = (s) => Math.max(7, (s.mode === 'B' ? 34 : 30) - 2 * round(s));
  const spawnEvery = (s) => Math.max(1.2, (s.mode === 'B' ? 6.4 : 5.8) - 0.4 * round(s));
  const maxClients = (s) => Math.min(SEATS, 1 + round(s)); // 2 au comptoir à la 1re tournée, 5 dès la 4e
  const mood = (c) => Math.max(1, Math.ceil((c.wait / c.max) * 4)); // 4 = peinard, 1 = va cogner
  const points = (s, n) => { s.score += s.mode === 'B' ? n * 2 : n; };
  const stuck = (s) => s.over || s.freeze > 0;
  const wobbly = (s) => s.tray.length >= HEAVY && s.t - s.lastStep < SAFE_STEP;

  function move(s, d) {
    if (stuck(s) || s.down > 0) return;
    const to = s.pos + d;
    if (to < 0 || to > SEATS) return;
    const trip = wobbly(s);
    s.pos = to;
    s.lastStep = s.t;
    if (trip) {
      s.tray = [];
      s.down = DOWN;
      s.ev.push('fall');
    } else {
      s.ev.push('step');
      contact(s);
    }
  }
  function press(s) {
    if (stuck(s) || s.pouring) return;
    if (s.glass !== null) return s.ev.push('no');
    if (s.kegs[s.beer] === 0) return s.ev.push('no');
    s.pouring = true;
    s.level = 0;
    s.spill = 0;
  }
  // Fût vide : son propre bouton, à tapoter SWAP fois.
  function changeKeg(s) {
    if (stuck(s) || s.pouring) return;
    if (s.kegs[s.beer] > 0) return s.ev.push('no');
    s.ev.push('pump');
    if (++s.swap >= SWAP) { s.swap = 0; s.kegs[s.beer] = KEG; s.ev.push('keg'); }
  }
  function release(s) {
    if (!s.pouring) return;
    s.pouring = false;
    if (s.level < GOOD) { s.level = 0; return s.ev.push('short'); }
    s.kegs[s.beer]--;
    s.glass = s.beer;
    if (s.level >= PERFECT) { points(s, 2); s.ev.push('perfect'); } else s.ev.push('pint');
  }
  function send(s) {
    if (stuck(s)) return;
    if (s.lift.at !== 0 || s.lift.dir || !s.lift.load.length) return s.ev.push('no');
    s.lift.dir = 1;
    s.ev.push('lift');
  }
  function nextBeer(s) {
    if (stuck(s) || s.mode !== 'B' || s.pouring) return;
    s.beer = (s.beer + 1) % 3;
    s.swap = 0;
    s.ev.push('step');
  }

  // Le serveur charge tout seul devant le monte-charge. Servir est un geste : passer devant un client ne le sert pas.
  function contact(s) {
    if (s.down > 0 || s.pos !== 0 || s.lift.at !== 1 || !s.lift.load.length) return;
    const n = Math.min(TRAY - s.tray.length, s.lift.load.length);
    if (!n) return;
    s.tray.push(...s.lift.load.splice(0, n));
    s.ev.push('load');
  }
  function serve(s) {
    if (stuck(s) || s.down > 0 || s.pos === 0) return;
    const c = s.clients[s.pos - 1];
    const i = c && !c.drink ? s.tray.indexOf(c.want) : -1;
    if (i < 0) return s.ev.push('no');
    s.tray.splice(i, 1);
    points(s, 5 + 5 * mood(c));
    c.drink = 1.1;
    s.served++;
    s.ev.push('serve');
  }

  function step(s, dt) {
    if (s.over) return;
    s.t += dt;
    if (s.freeze > 0) {
      s.freeze -= dt;
      if (s.freeze > 0) return;
      s.clients[s.fight] = null;
      s.fight = -1;
      if (s.misses >= 3) { s.over = true; s.ev.push('over'); return; }
      for (const c of s.clients) if (c) c.wait = Math.max(c.wait, c.max * 0.6); // la baston a calmé les autres
    }
    s.down = Math.max(0, s.down - dt);
    s.spill = Math.max(0, s.spill - dt);

    if (s.pouring) {
      const before = Math.floor(s.level);
      s.level += (FULL / pourTime(s)) * dt;
      if (s.level >= FULL) {
        s.pouring = false;
        s.level = 0;
        s.spill = 0.7;
        s.kegs[s.beer]--;
        s.ev.push('spill');
      } else if (Math.floor(s.level) > before) s.ev.push('fill');
    }
    const l = s.lift;
    if (l.dir) {
      l.at = Math.min(1, Math.max(0, l.at + (l.dir / LIFT) * dt));
      if (l.at === 0 || l.at === 1) { if (l.at) s.ev.push('ding'); l.dir = 0; }
    }
    if (l.at === 1 && !l.dir && !l.load.length) l.dir = -1;
    if (s.glass !== null && l.at === 0 && !l.dir && l.load.length < TRAY) { l.load.push(s.glass); s.glass = null; s.level = 0; }
    contact(s);

    for (let i = 0; i < SEATS; i++) {
      const c = s.clients[i];
      if (!c) continue;
      if (c.drink) {
        c.drink -= dt;
        if (c.drink <= 0) s.clients[i] = null;
        continue;
      }
      const m = mood(c);
      c.wait -= dt;
      if (c.wait <= 0) {
        s.misses++;
        s.fight = i;
        s.freeze = FREEZE;
        s.pouring = false;
        if (s.glass === null) s.level = 0;
        s.ev.push('fight');
        return;
      }
      if (mood(c) < m && mood(c) === 1) s.ev.push('angry');
    }
    s.spawnIn -= dt;
    if (s.spawnIn <= 0) {
      const free = s.clients.flatMap((c, i) => (c ? [] : [i]));
      if (free.length && SEATS - free.length < maxClients(s)) {
        const max = patience(s);
        s.clients[free[Math.floor(s.rnd() * free.length)]] = { want: s.mode === 'B' ? Math.floor(s.rnd() * 3) : 0, wait: max, max, drink: 0 };
        s.spawnIn = spawnEvery(s);
        s.ev.push('come');
      }
    }
  }

  // Joueur automatique correct sans être parfait : démo du mode Heure, et contrôle de l'équilibrage dans les tests.
  function bot(s, m, dt) {
    m.walk = (m.walk ?? 0) - dt;
    m.hand = (m.hand ?? 0) - dt;
    const want = [0, 0, 0];
    for (const c of s.clients) if (c && !c.drink) want[c.want]++;
    for (const b of [...s.tray, ...s.lift.load, ...(s.glass === null ? [] : [s.glass])]) want[b]--;
    const missing = want.findIndex((n) => n > 0);
    if (s.pouring) { if (s.level >= 6.7) { release(s); m.hand = 0.3; } }
    else if (m.hand <= 0) {
      m.hand = 0.22;
      const l = s.lift;
      if (l.at === 0 && !l.dir && l.load.length && (missing < 0 || l.load.length >= 3)) send(s);
      else if (missing >= 0 && s.glass === null) { if (s.beer !== missing && s.mode === 'B') nextBeer(s); else if (s.kegs[s.beer] === 0) changeKeg(s); else press(s); }
    }
    if (m.walk > 0) return;
    m.walk = s.tray.length >= HEAVY ? 0.5 : 0.26;
    const targets = s.clients.flatMap((c, i) => (c && !c.drink && s.tray.includes(c.want) ? [{ i, w: c.wait + Math.abs(i + 1 - s.pos) }] : []));
    const goal = targets.length ? targets.sort((a, b) => a.w - b.w)[0].i + 1 : 0;
    if (goal !== s.pos) move(s, Math.sign(goal - s.pos));
    else if (goal) serve(s);
  }

  return { create, step, maxClients, patience, move, press, release, changeKeg, send, serve, nextBeer, bot, mood, round, wobbly, KEG, SWAP, SEATS, TRAY };
})();
