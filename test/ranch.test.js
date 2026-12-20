const test = require('node:test');
const assert = require('node:assert/strict');
for (const f of ['config', 'archivio', 'cavalli', 'ranch']) require(`../js/${f}.js`);
const { CONFIG, Archivio, Ranch } = globalThis;
const T = CONFIG.traguardi;

const memoria = (dati) => {
  let testo = JSON.stringify(dati);
  return { getItem: () => testo, setItem(_, v) { testo = v; } };
};
const partite = (salvati) => [{ livello: 1, punti: 0, salvati }];
const gioca = (archivio, salvati) => archivio
  .registra({ livello: 1, punti: 0, salvati, esito: 'persa', errori: {} }).nuovi.map((t) => t.id);
const ids = (traguardi) => traguardi.map((t) => t.id);

test('i traguardi sono in ordine e tutti diversi', () => {
  assert.equal(new Set(T.map((t) => t.id)).size, T.length);
  T.slice(1).forEach((t, i) => assert.ok(t.servono > T[i].servono, t.id));
});

test('i traguardi si raggiungono con il totale dei cavalli salvati', () => {
  const conSalvati = (n) => new Archivio(memoria({ partite: partite(n), ranchDa: 0 }), CONFIG);
  assert.deepEqual(ids(conSalvati(50).raggiunti()),
    ['biscotto', 'recinto', 'nuvola', 'abbeveratoio', 'carbone', 'scuderia', 'macchia']);
  assert.equal(conSalvati(4).raggiunti().length, 0);
  assert.equal(conSalvati(450).raggiunti().length, T.length);
});

test('chi giocava prima del ranch tiene i cavalli ma deve guadagnare tutti i pezzi', () => {
  const m = memoria({ partite: partite(110), errori: {}, ripasso: {} });
  const a = new Archivio(m, CONFIG);
  const cavalli = ['biscotto', 'nuvola', 'carbone', 'macchia', 'miele', 'cannella'];
  assert.deepEqual(ids(a.raggiunti()), cavalli);
  assert.equal(a.prossimo.id, 'recinto');
  assert.equal(a.prossimo.servono, 120);
  assert.deepEqual(gioca(a, 9), []);
  assert.deepEqual(gioca(a, 1), ['recinto']);
  // Riaprendo il gioco il conto dei pezzi non riparte.
  const b = new Archivio(m, CONFIG);
  assert.deepEqual(ids(b.raggiunti()), [...cavalli, 'recinto']);
  assert.deepEqual(gioca(b, 12), ['abbeveratoio']);
  // I cavalli restano alla quota di sempre.
  assert.deepEqual(gioca(b, 8), ['perla']);
});

test('anche senza giocare, riaprire il gioco non sposta la partenza del ranch', () => {
  const m = memoria({ partite: partite(110), errori: {}, ripasso: {} });
  new Archivio(m, CONFIG);
  assert.equal(JSON.parse(m.getItem()).ranchDa, 110);
});

test('i traguardi restano in ordine anche per chi giocava prima del ranch', () => {
  const quote = new Archivio(memoria({ partite: partite(110) }), CONFIG).traguardi.map((t) => t.servono);
  assert.equal(quote.length, T.length);
  assert.deepEqual(quote, [...quote].sort((x, y) => x - y));
});

test('a ranch completo non c’è un prossimo traguardo', () => {
  assert.equal(new Archivio(memoria({ partite: partite(450), ranchDa: 0 }), CONFIG).prossimo, undefined);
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
