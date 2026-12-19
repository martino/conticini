const test = require('node:test');
const assert = require('node:assert/strict');
require('../js/config.js');
require('../js/archivio.js');
const { Archivio } = globalThis;
const C = globalThis.CONFIG;

const memoria = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };
const partita = (x) => ({ livello: 1, punti: 100, salvati: 10, esito: 'persa', errori: {}, ...x });

test('ogni partita resta salvata dopo aver riaperto il gioco', () => {
  const m = memoria(); const a = new Archivio(m, C);
  a.registra(partita({ punti: 120 })); a.registra(partita({ punti: 80 }));
  const b = new Archivio(m, C);
  assert.equal(b.partite.length, 2); assert.equal(b.record(1), 120); assert.equal(b.record(2), 0);
  assert.equal(b.totaleSalvati, 20); assert.ok(Date.parse(b.partite[0].data));
});

test('solo una vittoria sblocca il livello successivo', () => {
  const a = new Archivio(memoria(), C);
  assert.ok(a.sbloccato(1)); assert.ok(!a.sbloccato(2));
  a.registra(partita()); assert.ok(!a.sbloccato(2));
  a.registra(partita({ esito: 'vinta', salvati: 20 })); assert.ok(a.sbloccato(2)); assert.ok(!a.sbloccato(3));
});

test('registra dice se è record e quali cavalli speciali sono nuovi', () => {
  const a = new Archivio(memoria(), C);
  const uno = a.registra(partita({ salvati: 16 }));
  assert.deepEqual(uno.nuovi.map((c) => c.id), ['biscotto', 'nuvola']); assert.ok(uno.record);
  const due = a.registra(partita({ salvati: 1, punti: 10 }));
  assert.deepEqual(due.nuovi, []); assert.ok(!due.record);
});

test('una partita interrotta chiudendo la pagina viene recuperata una volta sola', () => {
  const m = memoria(); const a = new Archivio(m, C);
  a.salvaInCorso(partita({ salvati: 7, punti: 70 }));
  const b = new Archivio(m, C);
  assert.equal(b.partite.length, 1); assert.equal(b.partite[0].esito, 'interrotta'); assert.equal(b.totaleSalvati, 7);
  assert.equal(new Archivio(m, C).partite.length, 1);
});

test('le operazioni da ripassare sono ordinate per errori', () => {
  const a = new Archivio(memoria(), C);
  a.registra(partita({ errori: { '7 × 8': 2, '6 + 7': 1 } })); a.registra(partita({ errori: { '7 × 8': 1 } }));
  assert.deepEqual(a.daRipassare(5), [['7 × 8', 3], ['6 + 7', 1]]);
});

test('dati corrotti o memoria bloccata non rompono il gioco', () => {
  const m = memoria(); m.setItem('conticini.v1', '{boh');
  assert.equal(new Archivio(m, C).partite.length, 0);
  const rotta = { getItem() { throw new Error(); }, setItem() { throw new Error(); } };
  const a = new Archivio(rotta, C); a.registra(partita());
  assert.equal(a.partite.length, 1); assert.equal(a.persistente, false);
});
