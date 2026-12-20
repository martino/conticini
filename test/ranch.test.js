const test = require('node:test');
const assert = require('node:assert/strict');
for (const f of ['config', 'archivio', 'cavalli', 'ranch']) require(`../js/${f}.js`);
const { CONFIG, Archivio, Ranch } = globalThis;
const T = CONFIG.traguardi;

const conSalvati = (salvati) => new Archivio({
  getItem: () => JSON.stringify({ partite: [{ livello: 1, punti: 0, salvati }], errori: {}, ripasso: {} }),
  setItem() {},
}, CONFIG);

test('i traguardi sono in ordine e tutti diversi', () => {
  assert.equal(new Set(T.map((t) => t.id)).size, T.length);
  T.slice(1).forEach((t, i) => assert.ok(t.servono > T[i].servono, t.id));
});

test('chi aveva già sbloccato dei cavalli li ritrova, insieme ai pezzi di ranch che gli spettano', () => {
  assert.deepEqual(conSalvati(50).raggiunti().map((t) => t.id),
    ['biscotto', 'recinto', 'nuvola', 'abbeveratoio', 'carbone', 'scuderia', 'macchia']);
  assert.equal(conSalvati(4).raggiunti().length, 0);
  assert.equal(conSalvati(450).raggiunti().length, T.length);
});

test('ogni traguardo ha un disegno e un posto nel ranch, in orizzontale e in verticale', () => {
  for (const t of T) {
    assert.match(Ranch.disegno(t), /^<svg[\s\S]+<\/svg>$/, t.id);
    for (const verticale of [false, true]) {
      const { x, y } = Ranch.posto(t, verticale);
      assert.ok(x >= 0 && x <= 100 && y > 20 && y <= 100, `${t.id} ${x},${y}`);
    }
  }
});
