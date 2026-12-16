'use strict';
// Coup de Pression : affichage, sons, commandes (tactile, clavier, manette) et hub.
// Aucune règle ici : tout vient de game.js (globalThis.CDP), l'interface lit l'état et appelle les actions.

// ---------- Écrans LCD : chaque position est un segment dessiné une fois, allumé ou éteint ----------
const X = [26, 82, 134, 186, 238, 290];   // positions du serveur ; places 1 à 5 = X[1..5]
const KX = [244, 280, 316];               // fûts
const S = (k, inner) => `<g class="s" data-k="${k}">${inner}</g>`;
const pint = (x, y, b, w = 7, h = 10) => {
  const d = `M${x} ${y}H${x + w}L${x + w - 1} ${y + h}H${x + 1}Z`;
  if (b === 2) return `<path d="${d}"/>`;
  return `<path d="${d}" fill="none" stroke-width="1.2"/>` +
    (b === 1 ? `<path d="M${x + 1.5} ${y + h * .4}H${x + w - 1.5}M${x + 1.5} ${y + h * .72}H${x + w - 1.5}" fill="none" stroke-width="1.2"/>` : '');
};
const line = (d, w = 3.5) => `<path d="${d}" fill="none" stroke-width="${w}"/>`;
const star = (cx, cy, R, r, n = 8) => 'M' + Array.from({ length: n * 2 }, (_, i) => {
  const a = Math.PI * i / n, q = i % 2 ? r : R; return `${(cx + q * Math.sin(a)).toFixed(1)} ${(cy - q * Math.cos(a)).toFixed(1)}`;
}).join('L') + 'Z';
function digit(k, x, y, w, h) {
  const t = 2.6, m = y + h / 2;
  const H = (yy) => `M${x + t * .6} ${yy}l${t / 2} ${-t / 2}h${w - 2.2 * t}l${t / 2} ${t / 2}l${-t / 2} ${t / 2}h${-(w - 2.2 * t)}z`;
  const V = (xx, y0) => `M${xx} ${y0 + t * .6}l${t / 2} ${t / 2}v${h / 2 - 2.2 * t}l${-t / 2} ${t / 2}l${-t / 2} ${-t / 2}v${-(h / 2 - 2.2 * t)}z`;
  const P = { a: H(y), g: H(m), d: H(y + h), f: V(x, y), b: V(x + w, y), e: V(x, m), c: V(x + w, m) };
  return Object.entries(P).map(([n, d]) => S(`d${k}${n}`, `<path d="${d}"/>`)).join('');
}
const DIG = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg'];

// ---------- Écran du haut : la salle ----------
function drawTop() {
  let d = `<rect width="340" height="200" fill="url(#lcdg)"/><g opacity=".5">`;
  for (const [base, seed] of [[40, 1], [63, 4]]) {
    d += `<rect x="52" y="${base}" width="286" height="2.5" fill="#6e4a26"/>`;
    for (let i = 0, x = 56; x < 332; i++, x += 10) {
      const h = 8 + ((i * 7 + seed) % 5), c = ['#4f7a42', '#8a4a22', '#b79236', '#566c80'][(i + seed) % 4];
      d += `<rect x="${x}" y="${base - h}" width="6" height="${h}" rx="1" fill="${c}"/><rect x="${x + 2}" y="${base - h - 4}" width="2" height="4" fill="${c}"/>`;
    }
  }
  d += `<rect x="50" y="112" width="290" height="6" fill="#7a4f28"/><rect x="50" y="118" width="290" height="20" fill="#a8743e"/>`;
  for (let x = 74; x < 340; x += 24) d += `<path d="M${x} 118V138" stroke="#7a4f28"/>`;
  d += `<rect x="50" y="168" width="290" height="2.5" fill="#c9a14a"/><rect y="184" width="340" height="16" fill="url(#tile)"/>
    <rect x="2" y="26" width="48" height="158" fill="#5d5a4a" opacity=".45"/><path d="M4 26V184M48 26V184M26 26V76" stroke="#3c3a30"/>
    <text x="82" y="16" font-size="7" font-weight="700" fill="#4a5040" font-family="Arial">BASTON</text></g>`;

  let s = S('ga', `<text x="8" y="12" font-size="9" font-weight="700" font-family="Arial" stroke-width="0">GAME A</text>`) +
          S('gb', `<text x="8" y="23" font-size="9" font-weight="700" font-family="Arial" stroke-width="0">GAME B</text>`);
  for (let k = 0; k < 3; k++) s += S(`m${k}`, `<path d="${star(124 + k * 20, 12, 7, 3)}"/>`);
  for (let k = 0; k < 5; k++) s += digit(k, 238 + k * 18, 4, 12, 18);
  s += S('col', `<circle cx="289" cy="9" r="1.6"/><circle cx="289" cy="17" r="1.6"/>`);

  // monte-charge arrivé en haut
  s += S('ct', `<rect x="6" y="76" width="40" height="38" fill="none" stroke-width="1.6"/><rect x="4" y="73" width="44" height="3"/>`);
  for (let k = 0; k < 5; k++) for (let b = 0; b < 3; b++) s += S(`ctp${k}_${b}`, pint(8 + k * 7.6, 100, b, 6, 11));

  const FEAT = [
    (c) => `<path d="M${c - 9} 77Q${c} 95 ${c + 9} 77L${c + 5} 80Q${c} 85 ${c - 5} 80Z"/><path d="M${c - 9} 72A9 9 0 0 1 ${c + 9} 72L${c + 7} 70Q${c} 65 ${c - 7} 70Z"/>`, // barbu
    (c) => `<path d="M${c - 10} 72A10 10 0 0 1 ${c + 10} 72Z"/><rect x="${c + 7}" y="70" width="9" height="2.5"/>`,                                         // casquette
    (c) => `<path d="M${c - 9} 73A9 9 0 0 1 ${c + 9} 73Q${c} 66 ${c - 9} 73Z"/><circle cx="${c}" cy="62" r="4"/>`,                                         // chignon
    (c) => `<circle cx="${c - 9.5}" cy="76" r="2"/><circle cx="${c + 9.5}" cy="76" r="2"/><path d="M${c - 4} 68Q${c} 66 ${c + 3} 68" fill="none" stroke-width="1"/>`, // chauve
    (c) => `<path d="M${c - 4} 67L${c - 3} 57L${c - 1} 64L${c} 55L${c + 1} 64L${c + 3} 57L${c + 4} 67Z"/>`,                                                   // crête
  ];
  for (let i = 0; i < 5; i++) {
    const c = X[i + 1];
    s += S(`cb${i}`, `<circle cx="${c}" cy="75" r="9" fill="none" stroke-width="1.6"/>${FEAT[i](c)}<path d="M${c - 13} 112L${c - 11} 90Q${c} 85 ${c + 11} 90L${c + 13} 112Z"/>`);
    s += S(`cf${i}_0`, `<circle cx="${c - 3.5}" cy="73" r="1.2"/><circle cx="${c + 3.5}" cy="73" r="1.2"/><path d="M${c - 3.5} 77Q${c} 80.5 ${c + 3.5} 77" fill="none" stroke-width="1.3"/>`);
    s += S(`cf${i}_1`, `<circle cx="${c - 3.5}" cy="73" r="1.2"/><circle cx="${c + 3.5}" cy="73" r="1.2"/><path d="M${c - 6} 69.5L${c - 2} 70.5M${c + 6} 69.5L${c + 2} 70.5M${c - 3} 78H${c + 3}" fill="none" stroke-width="1.3"/>`);
    s += S(`cf${i}_2`, `<path d="M${c - 6} 69L${c - 1.5} 72M${c + 6} 69L${c + 1.5} 72" fill="none" stroke-width="1.6"/><circle cx="${c - 3.5}" cy="73.5" r="1.1"/><circle cx="${c + 3.5}" cy="73.5" r="1.1"/><ellipse cx="${c}" cy="79" rx="2.6" ry="2"/>`);
    const armL = `<rect x="${c - 18}" y="106" width="9" height="5" rx="2"/>`, armR = `<rect x="${c + 9}" y="106" width="9" height="5" rx="2"/>`;
    const upR = line(`M${c + 11} 93L${c + 17} 74`) + `<circle cx="${c + 17}" cy="70" r="3.8"/>`, upL = line(`M${c - 11} 93L${c - 17} 74`) + `<circle cx="${c - 17}" cy="70" r="3.8"/>`;
    s += S(`ca${i}_0`, armL + armR);
    s += S(`ca${i}_1`, armL + upR);
    s += S(`ca${i}_2`, upL + upR);
    s += S(`ca${i}_3`, armL + line(`M${c + 11} 94L${c + 13} 86L${c + 9} 81`) + `<rect x="${c + 4}" y="74" width="6" height="9" rx="1"/>`);
    for (let k = 0; k < 4; k++) s += S(`cg${i}_${k}`, `<rect x="${c + 15}" y="${107 - k * 5.5}" width="4.5" height="4.5"/>`);
    s += S(`cbu${i}`, `<ellipse cx="${c}" cy="44" rx="12" ry="9" fill="none" stroke-width="1.2"/><circle cx="${c + 9}" cy="56" r="1.6"/><circle cx="${c + 12}" cy="60" r="1"/>`);
    for (let b = 0; b < 3; b++) s += S(`cw${i}_${b}`, pint(c - 3.5, 39, b));
    s += S(`cx${i}`, [[-10, 80, 10], [8, 76, 11], [0, 93, 12], [-12, 99, 8], [13, 97, 9]].map(([dx, y, r]) => `<circle cx="${c + dx}" cy="${y}" r="${r}" fill="none" stroke-width="1.6"/>`).join('') +
      `<circle cx="${c - 21}" cy="70" r="3.8"/><circle cx="${c + 22}" cy="88" r="3.8"/><path d="${star(c - 2, 84, 6, 2.5, 5)}"/><path d="${star(c + 7, 100, 4, 1.8, 5)}"/>`);
  }
  for (let p = 0; p < 6; p++) {
    const c = X[p];
    s += S(`sv${p}`, `<circle cx="${c}" cy="150" r="6.5"/><path d="M${c - 8} 178L${c - 7} 159H${c + 7}L${c + 8} 178Z"/><rect x="${c - 6.5}" y="178" width="5" height="15"/><rect x="${c + 1.5}" y="178" width="5" height="15"/>` +
      line(`M${c + 7} 161L${c + 13} 146L${c + 11} 135`, 3) + line(`M${c - 7} 161L${c - 10} 176`, 3) + `<rect x="${c - 21}" y="132" width="42" height="2.5"/>`);
    for (let k = 0; k < 5; k++) for (let b = 0; b < 3; b++) s += S(`tp${p}_${k}_${b}`, pint(c - 20 + k * 8.2, 121, b));
    s += S(`sd${p}`, `<circle cx="${c - 16}" cy="188" r="6"/><rect x="${c - 10}" y="183" width="16" height="9" rx="2"/><rect x="${c + 6}" y="184" width="14" height="3.5"/><rect x="${c + 6}" y="189" width="14" height="3.5"/>` +
      `<path d="M${c - 2} 174l3 -5l2 6zM${c + 9} 176l4 -4l1 6zM${c + 18} 175l2 -6l3 5z"/><path d="${star(c - 22, 176, 4, 1.6, 5)}"/>`);
    s += S(`sw${p}`, [[c - 11, 141], [c + 12, 143], [c - 14, 150]].map(([x, y]) => `<path d="M${x} ${y}q-2.4 4 0 5q2.4 -1 0 -5z"/>`).join(''));
  }
  document.getElementById('lcdTop').innerHTML = d + s + `<path d="M0 0H340V58Q170 32 0 90Z" fill="#fff" opacity=".1" pointer-events="none"/>`;
}

// ---------- Écran du bas : le bar ----------
function drawBot() {
  let d = `<rect width="340" height="200" fill="url(#lcdg)"/><g opacity=".5">
    <rect x="50" width="290" height="182" fill="url(#brick)"/>
    <rect x="2" width="48" height="200" fill="#5d5a4a" opacity=".45"/><path d="M4 0V200M48 0V200" stroke="#3c3a30"/>
    <path d="M167 62H235V124M235 92H271V124M271 92H307V124" stroke="#c9a14a" stroke-width="2.5" fill="none"/>
    <rect x="156" y="54" width="11" height="26" fill="#c9a14a"/><rect x="154" y="52" width="15" height="4" fill="#8a6a20"/>
    <path d="M158 78h9v4h-3v4h-3v-4h-3z" fill="#a57d2a"/><rect x="158.5" y="32" width="6" height="21" rx="2" fill="#5a3820"/>
    <rect x="140" y="141" width="46" height="5" fill="#7d8273"/>
    <path d="M150 95H176L173 141H153Z" fill="#fff" fill-opacity=".3" stroke="#59604f"/>
    <path d="M179 100h4v10h-4" stroke="#9a6a10" stroke-width="1.5" fill="none"/><text x="185" y="108" font-size="7" font-weight="700" fill="#7a4a08" font-family="Arial">OK</text>
    <rect y="182" width="340" height="18" fill="url(#tile)"/>`;
  KX.forEach((c, j) => {
    d += `<rect x="${c - 15}" y="124" width="30" height="58" rx="6" fill="#9a6e3e"/><rect x="${c - 15}" y="131" width="30" height="2" fill="#c9a14a"/><rect x="${c - 15}" y="174" width="30" height="2" fill="#c9a14a"/>`;
    d += `<g fill="#4a2a10" stroke="#4a2a10">${pint(c - 3, 113, j, 6, 9)}</g>`;
  });
  d += `</g>`;

  let s = '';
  s += S('lb', `<rect x="6" y="140" width="40" height="40" fill="none" stroke-width="1.6"/><rect x="4" y="137" width="44" height="3"/>`);
  for (let k = 0; k < 5; k++) for (let b = 0; b < 3; b++) s += S(`lbp${k}_${b}`, pint(8 + k * 7.6, 166, b, 6, 11));
  s += S('lm', `<rect x="6" y="40" width="40" height="40" fill="none" stroke-width="1.6"/><rect x="4" y="37" width="44" height="3"/><path d="M14 30V20M26 32V16M38 30V20" fill="none" stroke-width="1.6"/>`);

  const barman = (c) => `<circle cx="${c}" cy="76" r="8"/><path d="M${c - 9} 72Q${c} 62 ${c + 10} 71L${c + 13} 72Z"/>` +
    `<path d="M${c - 12} 124L${c - 11} 90Q${c} 84 ${c + 11} 90L${c + 12} 124Z"/><rect x="${c - 9}" y="124" width="7.5" height="54"/><rect x="${c + 1.5}" y="124" width="7.5" height="54"/>` +
    `<rect x="${c - 12}" y="176" width="10" height="4" rx="1"/><rect x="${c + 1}" y="176" width="10" height="4" rx="1"/>`;
  s += S('br0', barman(112) + line('M101 94L96 120') + line('M123 94L128 120'));
  s += S('br1', barman(112) + line('M101 94L96 120') + line('M123 94L142 74L160 44'));
  s += S('br2', `<circle cx="200" cy="104" r="8"/><path d="M191 100Q199 92 209 99L212 100Z"/><path d="M190 152L194 116Q205 110 214 120L208 152Z"/>` +
    `<rect x="190" y="152" width="7" height="27"/><rect x="200" y="152" width="7" height="27"/>` + line('M210 122L226 130') + line('M206 128L224 136') +
    `<rect x="224" y="126" width="5" height="12" rx="1"/>`);

  for (let n = 0; n < 8; n++) {
    const y = 140 - (n + 1) * 5 + .6, sl = (n * 5) * 3 / 46;
    s += S(`gl${n}`, `<rect x="${(154 - sl).toFixed(1)}" y="${y.toFixed(1)}" width="${(18 + 2 * sl).toFixed(1)}" height="4.2"/>`);
  }
  s += S('fo', [153, 158, 163, 168, 173].map((x, i) => `<circle cx="${x}" cy="${i % 2 ? 95 : 96.5}" r="3"/>`).join(''));
  s += S('jt', `<rect x="160.8" y="87" width="2.4" height="10"/>`);
  s += S('sp', `<rect x="147" y="98" width="2" height="40" rx="1"/><rect x="177" y="100" width="2" height="36" rx="1"/><ellipse cx="163" cy="150" rx="27" ry="3.5"/><circle cx="135" cy="146" r="1.6"/><circle cx="192" cy="145" r="1.6"/>`);

  KX.forEach((c, j) => {
    for (let n = 0; n < 8; n++) s += S(`kg${j}_${n}`, `<rect x="${c - 8}" y="${170 - n * 5}" width="16" height="3.6"/>`);
    s += S(`ka${j}`, `<path d="M${c - 6} 101H${c + 6}L${c} 109Z"/>`);
  });
  s += S('kv', `<rect x="232" y="12" width="100" height="22" rx="3" fill="none" stroke-width="1.6"/><text x="282" y="28" font-size="13" font-weight="900" text-anchor="middle" font-family="Arial" stroke-width="0">FÛT VIDE</text>`);
  for (let n = 0; n < 5; n++) s += S(`kp${n}`, `<circle cx="${264 + n * 9}" cy="44" r="2.6"/>`);
  document.getElementById('lcdBot').innerHTML = d + s + `<path d="M0 0H340V50Q170 28 0 80Z" fill="#fff" opacity=".1" pointer-events="none"/>`;
}
drawTop(); drawBot();
const SEG = [...document.querySelectorAll('.s')].map((el) => [el.dataset.k, el]);

// ---------- Réglages gardés sur l'appareil (lecture et écriture protégées : navigation privée, quota) ----------
const store = {
  get: (k, d) => { try { const v = localStorage.getItem('cdp.' + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem('cdp.' + k, JSON.stringify(v)); } catch {} },
};
let son = store.get('son', true), volume = 1, vibrations = true;

// ---------- Sons : Web Audio, ondes carrées courtes, aucun fichier ----------
let ac = null;
function audio() {
  if (!ac) try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  if (ac.state === 'suspended') ac.resume();
}
function tone(f, d, { t = 0, vol = .05, slide = 0, type = 'square' } = {}) {
  if (!ac || !son || !volume) return;
  const o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime + t;
  o.type = type; o.frequency.setValueAtTime(f, t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(slide, t0 + d);
  g.gain.setValueAtTime(vol * volume, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + d);
  o.connect(g).connect(ac.destination); o.start(t0); o.stop(t0 + d + .02);
}
const OFF = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 };
const hz = (n) => 440 * 2 ** ((OFF[n[0]] + (n[1] === '#' ? 1 : 0) + 12 * (+n.at(-1) - 4)) / 12);
function seq(notes, beat, vol = .045) { let t = 0; for (const [n, len = 1] of notes) { if (n) tone(hz(n), beat * len * .9, { t, vol }); t += beat * len; } }
const MUS = {
  theme: () => seq([['G4'], ['C5', 2], ['C5'], ['E5', 2], ['C5'], ['G5', 3], ['E5', 2], ['C5'], ['D5', 2], ['B4'], ['G4', 3],
    ['A4', 2], ['B4'], ['C5', 2], ['D5'], ['E5', 2], ['D5'], ['C5', 3], [0, 1], ['G5'], ['E5'], ['C5'], ['C6', 3]], .1),
  debut: () => seq([['C5'], ['E5'], ['G5'], ['C6', 2]], .08),
  tournee: () => seq([['G5'], ['A5'], ['B5'], ['D6', 3]], .07),
  fin: () => seq([['G4', 2], ['F#4', 2], ['F4', 2], ['E4', 5]], .15),
};
const SFX = {
  step: () => tone(880, .03), fall: () => tone(500, .35, { slide: 90 }), no: () => tone(140, .12), pump: () => tone(260, .05),
  keg: () => seq([['E5'], ['A5'], ['E6', 2]], .06), fill: () => tone(420 + 70 * Math.floor(s.level), .025, { vol: .03 }),
  short: () => { tone(220, .08); tone(165, .12, { t: .09 }); }, pint: () => tone(1046, .08),
  perfect: () => seq([['C6'], ['E6'], ['G6', 2]], .05), spill: () => tone(300, .3, { slide: 60, type: 'sawtooth', vol: .04 }),
  lift: () => tone(330, .22, { slide: 660 }), ding: () => { tone(1568, .12); tone(1175, .2, { t: .12 }); },
  load: () => { tone(740, .05); tone(988, .06, { t: .06 }); }, serve: () => { tone(1318, .05); tone(1760, .08, { t: .06 }); },
  come: () => tone(587, .05, { vol: .035 }), angry: () => { tone(220, .09); tone(196, .12, { t: .1 }); },
  fight: () => { for (let i = 0; i < 8; i++) tone(i % 2 ? 95 : 130, .07, { t: i * .075 }); }, over: () => MUS.fin(),
};
const VIB = { fall: 120, spill: 60, fight: [80, 60, 80, 60, 200], over: 400 };
const vibrer = (p) => { if (vibrations) try { navigator.vibrate?.(p); } catch {} };

// ---------- Hub des jeux : comptes et top 10, seulement sous *.jeux.aurelsea.ovh ----------
// Ailleurs (local, double-clic), partie anonyme et top 10 gardé sur l'appareil.
const JEU = 'coup-de-pression';
const HUB = /\.jeux\.aurelsea\.ovh$/.test(location.hostname) ? 'https://' + location.hostname.replace(/^[^.]+\./, '') : '';
const compte = { pseudo: '', hubOk: false };
async function hub(path, init = {}) {
  const r = await fetch(`${HUB}/api/${path}`, { credentials: 'include', signal: AbortSignal.timeout(5000), ...init,
    headers: init.body ? { 'content-type': 'application/json' } : {} });
  if (r.status === 401) throw 401;
  if (!r.ok) throw new Error('hub ' + r.status);
  return r.json();
}
async function connecter() {
  if (!HUB) return;
  try {
    const me = await hub('me');
    compte.pseudo = String(me.pseudo ?? ''); compte.hubOk = true;
    const r = me.settings ?? {};
    if (typeof r.son === 'number' && r.son >= 0 && r.son <= 1) volume = r.son;
    if (typeof r.vibrations === 'boolean') vibrations = r.vibrations;
  } catch (e) {
    if (e === 401) location.href = `${HUB}/#/connexion?retour=${encodeURIComponent(location.href)}`;
    // hub en panne : on joue quand même, en local
  }
}
// Top 10 : celui du hub si on y est relié, sinon celui de l'appareil. Game A et B partagent le même tableau (le ×2 de B compense).
const topLocal = () => store.get('top', []);
async function lireTop() {
  if (compte.hubOk) try { return (await hub(`scores/${JEU}?board=solo`)).map((e) => ({ nom: e.pseudo ?? '?', score: e.score, date: e.date })); } catch {}
  return topLocal().map((e) => ({ nom: 'toi', score: e.score, date: e.date }));
}
async function enregistrer(p) {
  if (p.score <= 0) return '';
  const local = [...topLocal(), { score: p.score, date: p.date }].sort((a, b) => b.score - a.score).slice(0, 10);
  store.set('top', local);
  if (!compte.hubOk) return HUB ? 'Hub injoignable : score gardé sur cet appareil.' : '';
  try { await hub(`scores/${JEU}`, { method: 'POST', body: JSON.stringify({ board: 'solo', ...p }) }); return ''; }
  catch { return 'Le score n’a pas pu partir au hub.'; }
}
function afficherTop(ol, liste, date) {
  ol.replaceChildren(...(liste.length ? liste : [{ nom: '—', score: '' }]).map((e) => {
    const li = document.createElement('li');
    const a = document.createElement('span'), b = document.createElement('span');
    a.textContent = e.nom; b.textContent = e.score === '' ? '' : e.score.toLocaleString('fr-FR'); // pseudos : texte, jamais du HTML
    if (date && e.date === date) li.className = 'moi';
    li.append(a, b); return li;
  }));
}

// ---------- Partie ----------
let mode = 'H', s, bm, lastRound, finVue = false, allOn = new URLSearchParams(location.search).has('segments');
const consoleEl = document.getElementById('console'), notice = document.getElementById('notice'), fin = document.getElementById('fin');
function start(m) {
  mode = m; consoleEl.classList.toggle('modeB', m === 'B');
  s = CDP.create(m === 'H' ? 'A' : m); bm = {}; lastRound = 1; finVue = false;
  s.date = new Date().toISOString();
  fin.hidden = true;
  if (m !== 'H') MUS.debut();
}
start('H');

async function finDePartie(g) {
  const p = { score: g.score, wave: CDP.round(g), duration: Math.round(g.t), date: g.date };
  document.getElementById('finScore').textContent = p.score.toLocaleString('fr-FR');
  document.getElementById('finTournee').textContent = p.wave;
  const info = await enregistrer(p);
  const top = await lireTop();
  document.getElementById('finInfo').textContent = info || (compte.pseudo ? `Joué par ${compte.pseudo}.` : '');
  document.getElementById('finTitre').textContent = compte.hubOk ? 'Top 10 du hub' : 'Top 10 de cet appareil';
  afficherTop(document.getElementById('topFin'), top, p.date);
  if (s === g) fin.hidden = false; // pas si une nouvelle partie a déjà commencé
}
async function ouvrirNotice() {
  notice.hidden = false;
  document.getElementById('topTitre').textContent = compte.hubOk ? 'Top 10 du hub' : 'Top 10 de cet appareil';
  document.getElementById('compte').textContent = compte.pseudo ? `Connecté au hub : ${compte.pseudo}.` : HUB ? 'Hub injoignable : tu joues en local.' : 'Partie hors ligne : le top 10 reste sur cet appareil.';
  afficherTop(document.getElementById('topNotice'), await lireTop());
}

const blink = (f) => (performance.now() / 1000 * f) % 1 < .5;
function lit() {
  const L = new Set(), on = (k) => L.add(k);
  if (mode === 'A') on('ga'); if (mode === 'B') on('gb');
  for (let k = 0; k < s.misses; k++) on(`m${k}`);
  let txt;
  if (mode === 'H') { const n = new Date(); txt = ' ' + String(n.getHours()).padStart(2, ' ') + String(n.getMinutes()).padStart(2, '0'); if (blink(1)) on('col'); }
  else txt = String(Math.min(99999, s.score)).padStart(5, ' ');
  if (!s.over || blink(2)) [...txt].forEach((ch, k) => { if (ch !== ' ') for (const g of DIG[+ch]) on(`d${k}${g}`); });

  s.clients.forEach((c, i) => {
    if (s.fight === i) { if (blink(4)) on(`cx${i}`); return; }
    if (!c) return;
    on(`cb${i}`);
    if (c.drink) { on(`cf${i}_0`); on(`ca${i}_3`); return; }
    const m = CDP.mood(c), f = m >= 3 ? 0 : m === 2 ? 1 : 2;
    on(`cf${i}_${f}`); on(`ca${i}_${f}`); on(`cbu${i}`); on(`cw${i}_${c.want}`);
    for (let k = 0; k < m; k++) on(`cg${i}_${k}`);
  });
  if (s.down > 0) on(`sd${s.pos}`);
  else { on(`sv${s.pos}`); s.tray.forEach((b, k) => on(`tp${s.pos}_${k}_${b}`)); if (CDP.wobbly(s)) on(`sw${s.pos}`); }
  const l = s.lift;
  if (l.at === 1) { on('ct'); l.load.forEach((b, k) => on(`ctp${k}_${b}`)); }
  else if (l.at === 0) { on('lb'); l.load.forEach((b, k) => on(`lbp${k}_${b}`)); }
  else on('lm');

  const empty = s.kegs[s.beer] === 0;
  on(s.pouring ? 'br1' : empty ? 'br2' : 'br0');
  for (let n = 0; n < Math.floor(s.level); n++) on(`gl${n}`);
  if ((s.pouring && s.level >= 6) || s.glass !== null) on('fo');
  if (s.pouring) on('jt');
  if (s.spill > 0) on('sp');
  const kegs = s.mode === 'B' ? [0, 1, 2] : [0];
  for (const j of kegs) for (let n = 0; n < s.kegs[j]; n++) on(`kg${j}_${n}`);
  if (s.mode === 'B') on(`ka${s.beer}`);
  if (empty && blink(2.5)) on('kv');
  for (let n = 0; n < s.swap; n++) on(`kp${n}`);
  return L;
}
function render() {
  const L = lit();
  for (const [k, el] of SEG) { const v = allOn || L.has(k); if (el._on !== v) { el.classList.toggle('on', v); el._on = v; } }
}
function events() {
  if (mode !== 'H') {
    for (const e of s.ev) { SFX[e]?.(); if (VIB[e]) vibrer(VIB[e]); }
    const r = CDP.round(s);
    if (r > lastRound) { lastRound = r; setTimeout(MUS.tournee, 200); }
  }
  s.ev.length = 0;
}

// ---------- Commandes ----------
const sonLbl = document.getElementById('sonLbl');
const showSon = () => sonLbl.classList.toggle('off', !son); showSon();
const PLAY = { left: () => CDP.move(s, -1), right: () => CDP.move(s, 1), up: () => CDP.send(s),
  serve: () => CDP.serve(s), keg: () => CDP.changeKeg(s), beer: () => CDP.nextBeer(s), fire: () => CDP.press(s) };
const ACT = {
  A: () => start('A'), B: () => start('B'), H: () => { start('H'); MUS.theme(); },
  son: () => { son = !son; store.set('son', son); showSon(); if (son) tone(880, .05); },
  notice: ouvrirNotice,
  hub: () => { location.href = HUB; },
};
if (!HUB) document.getElementById('hubLbl').remove(); // hors du VPS, pas de hub où revenir
if (HUB) Object.assign(document.getElementById('hubRetour'), { href: HUB, hidden: false });
function act(a) {
  audio();
  if (PLAY[a]) { if (mode !== 'H' && notice.hidden && fin.hidden) PLAY[a](); }
  else ACT[a]?.();
}
const release = () => s && CDP.release(s);
for (const b of document.querySelectorAll('[data-a]')) {
  const a = b.dataset.a;
  b.addEventListener('pointerdown', (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch {} b.classList.add('down'); act(a); });
  const up = () => { b.classList.remove('down'); if (a === 'fire') release(); };
  b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up);
}
consoleEl.addEventListener('contextmenu', (e) => e.preventDefault());
for (const o of [notice, fin]) o.addEventListener('click', (e) => { if (e.target === o || e.target.dataset.close !== undefined) o.hidden = true; });

const KEYS = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ' ': 'fire', s: 'serve', f: 'keg', b: 'beer' }; // pas de raccourci pour relancer : une faute de frappe effacerait la partie
const btn = (a) => document.querySelector(`.console [data-a="${a}"]`);
const cle = (e) => KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key];
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { notice.hidden = true; fin.hidden = true; return; }
  const a = cle(e); if (!a || e.ctrlKey || e.metaKey || e.altKey) return;
  e.preventDefault(); if (e.repeat) return; // un appui = un pas
  btn(a)?.classList.add('down'); act(a);
});
addEventListener('keyup', (e) => { const a = cle(e); if (!a) return; btn(a)?.classList.remove('down'); if (a === 'fire') release(); });
addEventListener('blur', release);
document.addEventListener('visibilitychange', () => { if (document.hidden) release(); });

// Manette (Gamepad API, disposition standard) : boutons en losange comme sur la console.
// A (0) tirer, B (1) servir, X (2) fût, Y (3) bière, LB (4) Game A, RB (5) Game B, Back (8) heure, Start (9) rejouer,
// croix (12-15) ou stick gauche (seuil 0,5). On agit sur le front d'appui : aucune répétition automatique.
const PAD = { 0: 'fire', 1: 'serve', 2: 'keg', 3: 'beer', 4: 'A', 5: 'B', 8: 'H', 9: 'start', 12: 'up', 14: 'left', 15: 'right' };
const avant = new Map();
function manette() {
  for (const p of navigator.getGamepads?.() ?? []) {
    if (!p) continue;
    const prev = avant.get(p.index) ?? {}, cur = {};
    for (const [i, a] of Object.entries(PAD)) cur[a] = cur[a] || !!p.buttons[i]?.pressed;
    const x = p.axes[0] ?? 0, y = p.axes[1] ?? 0;
    cur.left ||= x < -.5; cur.right ||= x > .5; cur.up ||= y < -.5;
    for (const a in cur) {
      if (cur[a] && !prev[a]) {
        if (a === 'start') { if (!notice.hidden) notice.hidden = true; else if (mode === 'H' || s.over) act(mode === 'B' ? 'B' : 'A'); }
        else act(a);
        btn(a)?.classList.add('down');
      } else if (!cur[a] && prev[a]) { btn(a)?.classList.remove('down'); if (a === 'fire') release(); }
    }
    avant.set(p.index, cur);
  }
}

// ---------- Boucle : dt plafonné, l'onglet caché met donc le jeu en pause ----------
let last = performance.now();
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  manette();
  if (mode === 'H') { CDP.bot(s, bm, dt); if (s.over) start('H'); }
  CDP.step(s, dt);
  events(); render();
  if (s.over && !finVue && mode !== 'H') { finVue = true; const g = s; setTimeout(() => finDePartie(g), 1500); }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
connecter();
