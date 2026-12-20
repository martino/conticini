const test = require('node:test');
const assert = require('node:assert/strict');
require('../js/config.js');
require('../js/motore.js');
const { Partita, generaOperazione, parametriScatto } = globalThis.Motore;
const C = globalThis.CONFIG;

const nuova = (id = 1, config = C) => new Partita({ config, livelloId: id });
// Fa avanzare il tempo a piccoli passi, raccogliendo gli eventi.
function avanza(p, secondi) {
  const eventi = [];
  for (let t = 0; t < secondi - 1e-9; t += 0.05) eventi.push(...p.avanza(0.05));
  return eventi;
}
function aspettaCavallo(p) {
  for (let i = 0; i < 2000 && !p.attivi.length; i++) p.avanza(0.05);
  assert.ok(p.attivi.length, 'doveva comparire un cavallo');
  return p.attivi[0];
}
function scrivi(p, n) { return [...String(n)].flatMap((c) => p.cifra(c)); }
function salvaUno(p) { return scrivi(p, aspettaCavallo(p).op.risultato); }
const tipi = (ev) => ev.map((e) => e.tipo);

test('le operazioni rispettano i limiti di ogni tipo', () => {
  for (let i = 0; i < 5000; i++) {
    const f = generaOperazione(C.operazioni.sommeFacili);
    assert.equal(f.a + f.b, f.risultato);
    assert.ok(f.risultato >= 4 && f.risultato <= 20 && f.a >= 1 && f.b >= 1);
    const g = generaOperazione(C.operazioni.sommeGrandi);
    assert.equal(g.a + g.b, g.risultato);
    assert.ok(g.risultato >= 21 && g.risultato <= 100 && g.a >= 5 && g.b >= 5);
    const t = generaOperazione(C.operazioni.tabelline);
    assert.equal(t.a * t.b, t.risultato);
    assert.ok(t.a >= 1 && t.a <= 10 && t.b >= 1 && t.b <= 10);
  }
});

test('le tabelline escono tutte', () => {
  const viste = new Set();
  for (let i = 0; i < 5000; i++) viste.add(generaOperazione(C.operazioni.tabelline).testo);
  assert.equal(viste.size, 100);
});

test('il mix contiene somme, sottrazioni e moltiplicazioni', () => {
  const p = nuova(4); const segni = new Set();
  for (let i = 0; i < 60; i++) { segni.add(aspettaCavallo(p).op.segno); salvaUno(p); }
  assert.deepEqual([...segni].sort(), ['+', '×', '−']);
});

test('la velocità cresce a ogni scatto e si ferma al minimo', () => {
  const l = C.livelli[3];
  assert.equal(parametriScatto(l, 0).secondi, 24);
  assert.ok(parametriScatto(l, 1).secondi < 24);
  assert.equal(parametriScatto(l, 500).secondi, l.secondiMinimi);
  assert.equal(parametriScatto(l, 0).insieme, 1);
  assert.equal(parametriScatto(l, 500).insieme, 3);
});

test('la risposta giusta salva il cavallo, dà punti e svuota il tastierino', () => {
  const p = nuova(); const ev = salvaUno(p);
  assert.ok(tipi(ev).includes('salvato'));
  assert.equal(p.salvati, 1); assert.equal(p.punti, 10); assert.equal(p.serie, 1);
  assert.equal(p.attivi.length, 0); assert.equal(p.scritto, '');
});

test('il bonus cresce con la serie', () => {
  const p = nuova();
  for (let i = 0; i < 5; i++) salvaUno(p);
  assert.equal(p.punti, 10 * 4 + 15);
});

test('la risposta sbagliata azzera la serie ma non toglie cuori', () => {
  const p = nuova(); salvaUno(p); const c = aspettaCavallo(p);
  const giusto = String(c.op.risultato);
  const ev = scrivi(p, String((Number(giusto[0]) % 9) + 1) + giusto.slice(1));
  assert.ok(tipi(ev).includes('sbagliato'));
  assert.equal(p.serie, 0); assert.equal(p.cuori, 3); assert.equal(p.scritto, '');
  assert.equal(p.attivi.length, 1);
  assert.equal(p.errori[c.op.testo], 1);
});

test('conferma valuta anche una risposta troppo corta; cancella toglie una cifra', () => {
  // Serve un risultato di almeno due cifre, per poter scrivere solo la prima.
  let p; do p = nuova(3); while (aspettaCavallo(p).op.risultato < 10);
  const cifra = String(p.attivi[0].op.risultato)[0];
  p.cifra(cifra); assert.equal(p.scritto, cifra);
  p.cancella(); assert.equal(p.scritto, '');
  assert.deepEqual(p.conferma(), []);
  p.cifra(cifra);
  assert.ok(tipi(p.conferma()).includes('sbagliato'));
});

test('senza cavalli in cielo le cifre sono ignorate', () => {
  const p = nuova(); assert.deepEqual(p.cifra('5'), []); assert.equal(p.scritto, '');
});

test('un cavallo a terra toglie un cuore; al terzo la partita finisce', () => {
  const p = nuova(); const ev = avanza(p, 80);
  assert.equal(ev.filter((e) => e.tipo === 'caduto').length, 3);
  assert.equal(ev.at(-1).tipo, 'fine'); assert.equal(ev.at(-1).esito, 'persa');
  assert.equal(p.cuori, 0);
  assert.deepEqual(avanza(p, 5), []);
});

test("un'operazione mancata ritorna", () => {
  const p = nuova(); const persa = aspettaCavallo(p).op.testo;
  while (p.cuori === 3) p.avanza(0.05);
  const dopo = [];
  for (let i = 0; i < 6; i++) { dopo.push(aspettaCavallo(p).op.testo); salvaUno(p); }
  assert.ok(dopo.includes(persa), `${persa} non è in ${dopo}`);
});

test('un livello finisce esattamente al suo obiettivo', () => {
  for (const id of [1, 2, 3]) {
    const p = nuova(id); let ultimi = [];
    while (!p.finita) {
      p.avanza(0.05);
      assert.ok(p.salvati + p.attivi.length <= 20);
      if (p.attivi.length) ultimi = scrivi(p, p.attivi.at(-1).op.risultato);
    }
    assert.equal(p.salvati, 20); assert.equal(ultimi.at(-1).esito, 'vinta');
  }
});

test('i risultati in cielo non sono mai ambigui e le corsie mai occupate due volte', () => {
  const livello = { ...C.livelli[3], secondiCaduta: 6, secondiMinimi: 6, insieme: [3] };
  const p = new Partita({ config: { ...C, cuori: 1e9, livelli: [livello] }, livelloId: 4 });
  let massimo = 0;
  for (let i = 0; i < 40000; i++) {
    p.avanza(0.05); massimo = Math.max(massimo, p.attivi.length);
    const r = p.attivi.map((c) => String(c.op.risultato));
    r.forEach((x, a) => r.forEach((y, b) => a !== b && assert.ok(!y.startsWith(x), r.join())));
    assert.equal(new Set(p.attivi.map((c) => c.corsia)).size, p.attivi.length);
  }
  assert.equal(massimo, 3);
});

// ---------- Ripasso ----------
const conRipasso = (id, ripasso, probabilita = 1) =>
  new Partita({ config: { ...C, ripasso: { ...C.ripasso, probabilita } }, livelloId: id, ripasso });
function contiUsciti(p, quanti) {
  const usciti = [];
  for (let i = 0; i < quanti; i++) { usciti.push(aspettaCavallo(p).op.testo); salvaUno(p); }
  return usciti;
}

test('i conti da ripassare escono più spesso degli altri', () => {
  let con = 0; let senza = 0;
  for (let i = 0; i < 300; i++) {
    con += contiUsciti(conRipasso(2, { '7 × 8': 4 }, C.ripasso.probabilita), 15).includes('7 × 8');
    senza += contiUsciti(nuova(2), 15).includes('7 × 8');
  }
  assert.ok(con > senza * 2, `con ripasso ${con}, senza ${senza}`);
});

test('un livello ripassa solo i conti del suo tipo', () => {
  const ripasso = { '7 × 8': 6, '47 + 38': 6, '7 + 5': 6 };
  const somme = contiUsciti(conRipasso(1, ripasso), 15);
  assert.ok(somme.includes('7 + 5'));
  assert.ok(!somme.includes('7 × 8') && !somme.includes('47 + 38'));
  assert.ok(!contiUsciti(conRipasso(4, ripasso), 40).includes('7 + 5'));
});

test('un conto ripassato bene pesa sempre meno, fino a sparire', () => {
  const originale = { '7 × 8': 1 };
  const p = conRipasso(2, originale);
  assert.equal(aspettaCavallo(p).op.testo, '7 × 8');
  salvaUno(p);
  assert.deepEqual(p.ripasso, {});
  assert.deepEqual(originale, { '7 × 8': 1 });
});

test('un errore aggiunge il conto al ripasso, senza superare il massimo', () => {
  const p = nuova(); const { testo } = aspettaCavallo(p).op;
  while (p.cuori === 3) p.avanza(0.05);
  assert.equal(p.ripasso[testo], C.ripasso.pesoErrore);
  const q = conRipasso(2, { '7 × 8': C.ripasso.pesoMassimo }); aspettaCavallo(q);
  while (q.cuori === 3) q.avanza(0.05);
  assert.equal(q.ripasso['7 × 8'], C.ripasso.pesoMassimo);
});

test('anche con il ripasso un conto non si ripete subito', () => {
  const usciti = contiUsciti(conRipasso(4, { '7 × 8': 6 }), 30);
  usciti.forEach((t, i) => assert.ok(!usciti.slice(i + 1, i + 6).includes(t), usciti.join()));
});

// ---------- Sottrazioni ----------
test('le sottrazioni restano nei limiti e non vanno mai sotto zero', () => {
  const facili = C.operazioni.sottrazioniFacili; const grandi = C.operazioni.sottrazioniGrandi;
  for (let i = 0; i < 5000; i++) {
    const f = generaOperazione(facili);
    assert.equal(f.a - f.b, f.risultato);
    assert.ok(f.a <= 20 && f.b >= 1 && f.risultato >= 1, f.testo);
    const o = generaOperazione(grandi);
    assert.equal(o.segno, '−'); assert.equal(o.a - o.b, o.risultato);
    assert.ok(o.a >= 21 && o.a <= 100 && o.b >= 5 && o.risultato >= 1, o.testo);
  }
});

test('Passo e Galoppo mescolano somme e sottrazioni', () => {
  for (const id of [1, 3]) {
    const segni = new Set();
    // Tre partite: in una sola potrebbe, per puro caso, uscire un segno solo.
    for (let i = 0; i < 3; i++) {
      const p = nuova(id);
      while (!p.finita) { segni.add(aspettaCavallo(p).op.segno); salvaUno(p); }
    }
    assert.deepEqual([...segni].sort(), ['+', '−']);
  }
});

test('una sottrazione sbagliata si può ripassare', () => {
  assert.equal(globalThis.Motore.leggiOperazione('82 − 35').risultato, 47);
  assert.ok(contiUsciti(conRipasso(3, { '82 − 35': 6 }), 15).includes('82 − 35'));
  assert.ok(!contiUsciti(conRipasso(1, { '82 − 35': 6 }), 15).includes('82 − 35'));
});

test('i livelli hanno i nomi delle andature', () => {
  assert.deepEqual(C.livelli.map((l) => l.nome), ['Passo', 'Trotto', 'Galoppo', 'Gran galoppo']);
});
