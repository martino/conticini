const test = require('node:test');
const assert = require('node:assert/strict');
for (const f of ['config', 'cavalli', 'ranch', 'vita']) require(`../js/${f}.js`);
const { CONFIG, Ranch, Vita } = globalThis;

test('ogni pezzo di ranch ha la sua scenetta', () => {
  const pezzi = CONFIG.traguardi.filter((t) => !t.razza).map((t) => t.id);
  assert.deepEqual(Object.keys(Vita.SCENETTE).sort(), pezzi.sort());
});

test('i cavalli rispondono a turno: prima di rivedere lo stesso passano tutti', () => {
  const cavalli = [5, 90, 20, 10].map((x) => ({ x, y: 70, turno: 0 }));
  const giro = (da) => cavalli.map((_, i) => {
    const c = Vita.scegli(cavalli, { x: 0, y: 70 });
    c.turno = da + i;
    return c.x;
  });
  assert.deepEqual(giro(1), [5, 10, 20, 90]); // chi non è mai andato: prima i vicini
  assert.deepEqual(giro(5), [5, 10, 20, 90]);
});

test('un cavallo appena arrivato va per primo, ma una volta sola', () => {
  const cavalli = [{ x: 5, y: 70, turno: 8 }, { x: 10, y: 70, turno: 9 }, { x: 90, y: 70, turno: 0 }];
  const nuovo = Vita.scegli(cavalli, { x: 0, y: 70 });
  assert.equal(nuovo.x, 90);
  nuovo.turno = 10;
  assert.equal(Vita.scegli(cavalli, { x: 0, y: 70 }).x, 5);
});

test('chi è occupato salta il turno, e se lo sono tutti non risponde nessuno', () => {
  const cavalli = [{ x: 5, y: 70, turno: 1, occupato: true }, { x: 90, y: 70, turno: 2 }];
  assert.equal(Vita.scegli(cavalli, { x: 0, y: 70 }).x, 90);
  cavalli[1].occupato = true;
  assert.equal(Vita.scegli(cavalli, { x: 0, y: 70 }), undefined);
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
