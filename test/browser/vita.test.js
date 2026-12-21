const test = require('node:test');
const assert = require('node:assert/strict');
const { apri, chiudiSito, conSalvati } = require('./aiuto');
test.after(chiudiSito);

// Più scenette insieme, turni, uscite a metà: il ranch non resta mai in uno stato strano.
const OGGETTI = ['recinto', 'abbeveratoio', 'scuderia', 'fieno', 'melo', 'ostacoli', 'laghetto', 'mulino', 'giardino', 'casa', 'carrozza', 'arcobaleno'];
const RESTI = '.effetto, .aperta, .accesa, .viaggia, .dentro, .bagno, .beve, .trotta';

async function ranch(t, opzioni) {
  const p = await apri(t, { seme: conSalvati(460), ...opzioni });
  await p.click('[data-azione=ranch]');
  await p.waitForTimeout(300);
  return p;
}
const tocca = (p, id) => p.evaluate((x) => document.querySelector(`[data-oggetto=${x}]`).click(), id);
// Tutti i cavalli di nuovo nel recinto, senza effetti rimasti a metà.
const tuttiACasa = (p, timeout = 20000) => p.waitForFunction((resti) => !document.querySelector(resti)
  && [...document.querySelectorAll('[data-cavallo]')].every((e) => +e.style.getPropertyValue('--y') > 60), RESTI, { timeout, polling: 200 });

test('toccando tutto più volte nessun cavallo resta a metà', { timeout: 45000 }, async (t) => {
  const p = await ranch(t);
  for (let giro = 0; giro < 3; giro++) {
    for (const id of OGGETTI) await tocca(p, id);
    await p.waitForTimeout(400);
  }
  await tuttiACasa(p, 30000);
});

test('i cavalli vanno a turno, anche uscendo e rientrando', { timeout: 60000 }, async (t) => {
  // Tre cavalli e il recinto appena guadagnato.
  const p = await ranch(t, { seme: conSalvati(36, { ranchDa: 25 }) });
  const chi = [];
  for (let i = 0; i < 4; i++) {
    if (i === 2) { await p.click('[data-azione=casa]'); await p.click('[data-azione=ranch]'); }
    await tocca(p, 'recinto');
    await p.waitForTimeout(60);
    chi.push(await p.$eval('.trotta', (e) => e.dataset.cavallo));
    await tuttiACasa(p);
  }
  assert.equal(new Set(chi.slice(0, 3)).size, 3, chi.join());
  assert.equal(chi[3], chi[0]);
});

test('uscire a metà scenetta non rompe nulla', { timeout: 30000 }, async (t) => {
  const p = await ranch(t);
  for (const id of ['carrozza', 'arcobaleno', 'laghetto', 'scuderia']) await tocca(p, id);
  await p.waitForTimeout(2000);
  await p.click('[data-azione=casa]');
  await p.waitForTimeout(4000);
  await p.click('[data-azione=ranch]');
  await tocca(p, 'melo');
  await p.waitForTimeout(100);
  assert.equal((await p.$$('.trotta')).length, 1);
});

test('con il movimento ridotto le scenette finiscono senza animazioni', { timeout: 30000 }, async (t) => {
  const p = await ranch(t, { reducedMotion: 'reduce' });
  for (const id of OGGETTI) await tocca(p, id);
  assert.equal((await p.$$('.effetto')).length, 0);
  await tuttiACasa(p);
});
