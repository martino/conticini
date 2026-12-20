const test = require('node:test');
const assert = require('node:assert/strict');
for (const f of ['config', 'cavalli', 'ranch', 'vita']) require(`../js/${f}.js`);
const { CONFIG, Ranch, Vita } = globalThis;

test('ogni pezzo di ranch ha la sua scenetta', () => {
  const pezzi = CONFIG.traguardi.filter((t) => !t.razza).map((t) => t.id);
  assert.deepEqual(Object.keys(Vita.SCENETTE).sort(), pezzi.sort());
});

test('risponde uno dei cavalli liberi più vicini', () => {
  const cavalli = [5, 90, 20, 10, 30].map((x) => ({ x, y: 70 }));
  const scelti = [0, 0.4, 0.99].map((caso) => Vita.scegli(cavalli, { x: 0, y: 70 }, caso).x);
  assert.deepEqual(scelti, [5, 10, 20]);
  cavalli[0].occupato = true;
  assert.equal(Vita.scegli(cavalli, { x: 0, y: 70 }, 0).x, 10);
});

test('se sono tutti occupati non risponde nessuno', () => {
  assert.equal(Vita.scegli([{ x: 5, y: 70, occupato: true }], { x: 0, y: 70 }, 0), undefined);
});

test('per passare dall’altra parte del recinto il cavallo usa l’apertura', () => {
  const dentro = { x: 20, y: 80 };
  const fuori = { x: 60, y: 50 };
  const { x, dietro } = Ranch.RECINTO;
  for (const [da, a] of [[dentro, fuori], [fuori, dentro]]) {
    const strada = Vita.tappe(da, a, true);
    assert.equal(strada.length, 3);
    assert.deepEqual([strada[0].x, strada[1].x], [x, x]); // attraversa dritto, nel varco
    assert.equal(strada[0].y > dietro, da.y > dietro);
    assert.equal(strada[1].y > dietro, a.y > dietro);
    assert.deepEqual(strada[2], a);
  }
});

test('senza recinto, o restando dallo stesso lato, va dritto', () => {
  assert.deepEqual(Vita.tappe({ x: 20, y: 80 }, { x: 60, y: 50 }, false), [{ x: 60, y: 50 }]);
  assert.deepEqual(Vita.tappe({ x: 20, y: 80 }, { x: 60, y: 70 }, true), [{ x: 60, y: 70 }]);
});
