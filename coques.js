// Propositions de coque pour la maquette : maquette.html?coque=N (1 à 10). Les écrans ne changent pas.
const rond = (a, b, c) => `radial-gradient(circle at 38% 32%,${a},${b} 55%,${c})`;
const plaque = (a, b, c) => `linear-gradient(${a},${b} 60%,${c})`;
const LAITON = { liseret: '#c9a14a', plate: plaque('#ecd08a', '#b8862e', '#8f6418'), rond: rond('#f6dfa0', '#c9a14a', '#7a5414'), rondInk: '#4a2404' };
const CREME = 'linear-gradient(#f5ead0,#e2d1a8)';
const NOIR = 'linear-gradient(#3a3634,#141212)';
const AMBRE = rond('#ffe7a6', '#e0a526', '#a86a10');

globalThis.COQUES = [
  { nom: 'Laque noire & laiton', bx: '#17151a', panel: CREME, ...LAITON, plateInk: '#17151a', btn: NOIR, lbl: '#d9bf7f', tirer: AMBRE },
  { nom: 'Vert bouteille', bx: '#1d4a34', panel: CREME, ...LAITON, plateInk: '#163826', btn: NOIR, lbl: '#ead9a4', tirer: AMBRE },
  { nom: 'Ivoire 80', bx: '#e4d9bf', panel: 'linear-gradient(#3a2f28,#251c16)', liseret: '#8a6a3a', plate: plaque('#6a4a2c', '#4a2f1a', '#2e1c0e'),
    plateInk: '#f0e2bc', btn: NOIR, lbl: '#5a3a22', rond: rond('#8a6a4a', '#5a3a22', '#2e1c0e'), rondInk: '#f0e2bc', tirer: AMBRE },
  { nom: 'Bleu marine', bx: '#1b2a48', panel: CREME, ...LAITON, plateInk: '#1b2a48', btn: NOIR, lbl: '#dcc68c', tirer: AMBRE },
  { nom: 'Orange brûlé', bx: '#b5541c', panel: 'linear-gradient(#2e1f18,#1d130e)', liseret: '#f0c27a', plate: plaque('#fbf0d8', '#ead6ac', '#c9ad78'),
    plateInk: '#7a3410', btn: NOIR, lbl: '#fde6c4', rond: rond('#fff6e0', '#ead6ac', '#a88a58'), rondInk: '#7a3410', tirer: rond('#4a3022', '#2e1c14', '#120a06'), tirerInk: '#f0c27a' },
  { nom: 'Moutarde & noir', bx: '#c8961e', panel: 'linear-gradient(#262422,#141312)', liseret: '#1a1918', plate: plaque('#3a3836', '#1c1b1a', '#0c0c0c'),
    plateInk: '#e8c25a', btn: NOIR, lbl: '#2a2008', rond: rond('#4a4744', '#232120', '#0a0a0a'), rondInk: '#e8c25a', tirer: rond('#fff3d0', '#efe0b8', '#b8a070'), tirerInk: '#2a2008' },
  { nom: 'Argent brossé', bx: '#b6bbc1', tex: 'repeating-linear-gradient(90deg,rgba(255,255,255,.10) 0 1px,transparent 1px 3px)',
    panel: 'linear-gradient(#2c2e32,#18191c)', liseret: '#7c8188', plate: plaque('#3a3d42', '#202226', '#0e0f11'), plateInk: '#e9ecef',
    btn: NOIR, lbl: '#2a2c30', rond: rond('#5a5e64', '#33363a', '#141518'), rondInk: '#e9ecef', tirer: AMBRE },
  { nom: 'Noyer', bx: '#5a3620', tex: 'repeating-linear-gradient(93deg,rgba(0,0,0,.20) 0 2px,transparent 2px 9px,rgba(255,255,255,.07) 9px 11px,transparent 11px 17px)',
    panel: CREME, ...LAITON, plateInk: '#3a2414', btn: NOIR, lbl: '#ecd39a', tirer: AMBRE },
  { nom: 'Turquoise rétro', bx: '#1f8584', panel: CREME, liseret: '#e6ecee', plate: plaque('#fbf4e2', '#eadfc2', '#c8b994'), plateInk: '#1a5a59',
    btn: NOIR, lbl: '#f6eed6', rond: rond('#fff8e6', '#eadfc2', '#a8987a'), rondInk: '#1a5a59', tirer: rond('#ffc79a', '#e8742a', '#9a4010'), tirerInk: '#4a1a04' },
  { nom: 'Stout & mousse', bx: '#2e1c14', panel: 'linear-gradient(#fbf6e8,#ebe1c8)', ...LAITON, plate: plaque('#fbf6e8', '#e8dcc0', '#bfae88'),
    plateInk: '#2e1c14', btn: NOIR, lbl: '#eadcbc', rond: rond('#fbf6e8', '#e2d4b2', '#9a8a66'), rondInk: '#2e1c14', tirer: AMBRE },
];

if (!globalThis.GALERIE) {
  const n = +new URLSearchParams(location.search).get('coque');
  const c = COQUES[n - 1] ?? COQUES[0];
  const st = document.documentElement.style;
  for (const [k, v] of Object.entries(c)) if (k !== 'nom') st.setProperty('--' + k, v);
  document.title += ' · ' + c.nom;
}
