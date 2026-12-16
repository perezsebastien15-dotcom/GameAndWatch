import assert from 'node:assert/strict';
import test from 'node:test';
import './game.js';

const G = globalThis.CDP;
const seeded = (a) => () => ((a = (a * 1664525 + 1013904223) >>> 0) / 2 ** 32);
const run = (s, sec) => { for (let i = 0; i < sec * 60; i++) G.step(s, 1 / 60); };
const calm = (mode = 'A') => Object.assign(G.create(mode, seeded(1)), { spawnIn: 1e9 });
const pourTo = (s, level) => { G.press(s); while (s.pouring && s.level < level) G.step(s, 1 / 120); G.release(s); };
const client = (want = 0, wait = 20) => ({ want, wait, max: 20, drink: 0 });

test('tirage : trop court perdu, bien rempli dans le monte-charge, trop long déborde', () => {
  const s = calm();
  pourTo(s, 4); run(s, 0.1);
  assert.deepEqual([s.lift.load.length, s.kegs[0]], [0, G.KEG]);
  pourTo(s, 6.2); run(s, 0.1);
  assert.deepEqual([s.lift.load.length, s.kegs[0], s.score], [1, G.KEG - 1, 0]);
  pourTo(s, 7.2); run(s, 0.1);
  assert.deepEqual([s.lift.load.length, s.score], [2, 2]);
  pourTo(s, 99);
  assert.ok(s.ev.includes('spill'));
  assert.deepEqual([s.lift.load.length, s.kegs[0], s.misses], [2, G.KEG - 3, 0]);
});

test('la pinte monte, le serveur la prend, la sert, et la cabine redescend', () => {
  const s = calm();
  s.clients[1] = client();
  pourTo(s, 7.2); run(s, 0.1); G.send(s); run(s, 1);
  assert.equal(s.tray.length, 1);
  G.move(s, 1);
  G.serve(s);
  assert.equal(s.served, 0, 'personne à la place 1');
  G.move(s, 1);
  assert.equal(s.served, 0, 'passer devant ne sert pas');
  G.serve(s);
  assert.equal(s.served, 1);
  assert.equal(s.score, 2 + 25);
  run(s, 2);
  assert.deepEqual([s.clients[1], s.lift.at], [null, 0]);
});

test('verre plein gardé tant que la cabine est en haut', () => {
  const s = calm();
  s.pos = 3; s.lift = { at: 1, dir: 0, load: [0] };
  pourTo(s, 7); run(s, 1);
  assert.equal(s.glass, 0);
  G.press(s);
  assert.equal(s.pouring, false);
});

test('plateau chargé : deux pas trop rapprochés = gamelle, sans perdre de vie', () => {
  const s = calm();
  s.tray = [0, 0, 0, 0];
  G.move(s, 1); run(s, 0.5); G.move(s, 1);
  assert.equal(s.tray.length, 4);
  G.move(s, 1);
  assert.deepEqual([s.tray.length, s.down, s.misses], [0, 2, 0]);
  G.move(s, 1);
  assert.equal(s.pos, 3, 'au sol, il ne bouge plus');
  run(s, 2.1); G.move(s, 1);
  assert.equal(s.pos, 4);
  s.tray = [0, 0, 0]; G.move(s, -1); G.move(s, -1);
  assert.equal(s.tray.length, 3, 'à 3 pintes on peut courir');
});

test('fût vide : TIRER ne fait rien, il faut tapoter FÛT pour le changer', () => {
  const s = calm();
  G.changeKeg(s);
  assert.deepEqual([s.swap, s.ev.at(-1)], [0, 'no'], 'fût entamé : on ne le change pas');
  s.kegs[0] = 0;
  G.press(s);
  assert.deepEqual([s.pouring, s.ev.at(-1)], [false, 'no']);
  for (let i = 0; i < G.SWAP; i++) { assert.equal(s.kegs[0], 0); G.changeKeg(s); }
  assert.equal(s.kegs[0], G.KEG);
});

test('Game B : seule la bonne bière est servie, et elle compte double', () => {
  const s = calm('B');
  s.clients[0] = client(2);
  s.tray = [1]; G.move(s, 1); G.serve(s);
  assert.equal(s.served, 0);
  s.tray.push(2); G.serve(s);
  assert.deepEqual([s.served, s.score, s.tray], [1, 50, [1]]);
});

test('servir : on choisit à qui, le client du fond garde sa pinte', () => {
  const s = calm();
  s.clients[0] = client(); s.clients[3] = client(0, 5);
  s.tray = [0];
  for (let i = 0; i < 4; i++) { G.move(s, 1); run(s, 0.5); }
  assert.deepEqual([s.served, s.tray.length], [0, 1]);
  G.serve(s);
  assert.deepEqual([s.served, s.clients[3].drink > 0, s.clients[0].drink], [1, true, 0]);
});

test('début doux : 2 clients au comptoir à la 1re tournée, 5 dès la 4e, et la patience baisse', () => {
  const s = G.create('A', seeded(3));
  run(s, 30);
  assert.ok(s.clients.filter(Boolean).length <= 2);
  assert.equal(G.maxClients(Object.assign(G.create('A'), { served: 24 })), 5);
  assert.ok(G.patience(s) > G.patience(Object.assign(G.create('A'), { served: 40 })));
});

test('baston : une vie ; la troisième finit la partie', () => {
  const s = calm();
  for (let n = 1; n <= 3; n++) {
    s.clients[0] = client(0, 0.1);
    run(s, 0.2);
    assert.deepEqual([s.misses, s.over], [n, false]);
    run(s, 2.5);
  }
  assert.equal(s.over, true);
});

test('équilibrage : un joueur correct tient quelques minutes, mais finit par craquer', () => {
  for (const mode of ['A', 'B']) {
    const times = [], scores = [];
    for (let seed = 1; seed <= 30; seed++) {
      const s = G.create(mode, seeded(seed)), m = {};
      while (!s.over && s.t < 1200) { G.bot(s, m, 1 / 60); G.step(s, 1 / 60); }
      times.push(s.t); scores.push(s.score);
    }
    const mid = (a) => a.sort((x, y) => x - y)[15];
    console.log(mode, 'médiane', Math.round(mid(times)), 's', mid(scores), 'pts ; min', Math.round(times[0]), 'max', Math.round(times[29]));
    assert.ok(mid(times) > 90 && times[29] < 1200);
  }
});
