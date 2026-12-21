const test = require('node:test');
const assert = require('node:assert/strict');
const { apri, chiudiSito, conti, rispondi } = require('./aiuto');
test.after(chiudiSito);

test('vincere Passo apre Trotto e il record resta dopo aver riaperto', { timeout: 60000 }, async (t) => {
  const p = await apri(t);
  await p.click('[data-livello="1"]');
  const fine = Date.now() + 50000;
  while (!(await p.$('main.fine')) && Date.now() < fine) {
    await rispondi(p);
    await p.waitForTimeout(80);
  }
  assert.match(await p.innerText('main.fine h1'), /Livello finito/);
  assert.match(await p.innerText('main.fine'), /Novità nel ranch/);
  await p.reload();
  assert.ok(await p.isEnabled('[data-livello="2"]'));
  assert.match(await p.innerText('.record'), /Record \d+/);
});

test('sbagliare azzera la serie, un cavallo nel fango toglie un cuore', { timeout: 30000 }, async (t) => {
  const p = await apri(t, { forma: 'verticale', hasTouch: true });
  await p.evaluate(() => Object.assign(CONFIG.livelli[0], { secondiCaduta: 4, secondiMinimi: 3 }));
  await p.tap('[data-livello="1"]');
  await p.waitForFunction(() => document.querySelector('.discesa .conto'));
  await rispondi(p);
  assert.equal(await p.innerText('#serie'), '1');
  await p.waitForFunction(() => document.querySelector('.discesa:not(.salvo) .conto'));
  // Una cifra che non è il risultato di nessun cavallo in cielo.
  const risultati = await conti(p);
  const sbagliata = [1, 2, 3, 4, 5, 6, 7, 8, 9].find((n) => !risultati.includes(n));
  await p.tap(`[data-tasto="${sbagliata}"]`);
  await p.tap('[data-tasto=ok]');
  assert.equal(await p.innerText('#serie'), '0');
  assert.equal(await p.$$eval('.cuori .perso', (l) => l.length), 0);
  await p.waitForFunction(() => document.querySelector('.cuori .perso'), null, { timeout: 15000 });
});

test('la pausa ferma i cavalli e chiudere a metà salva la partita', { timeout: 30000 }, async (t) => {
  const p = await apri(t);
  await p.click('[data-livello="1"]');
  await p.waitForTimeout(1500);
  const y = () => p.$eval('.discesa:last-of-type', (e) => e.style.getPropertyValue('--y'));
  await p.keyboard.press('Escape');
  const ferma = await y();
  await p.waitForTimeout(1000);
  assert.equal(await y(), ferma);
  await p.keyboard.press('Escape');
  await p.waitForTimeout(600);
  assert.notEqual(await y(), ferma);
  await p.reload();
  const partite = await p.evaluate(() => JSON.parse(localStorage.getItem('conticini.v1')).partite);
  assert.deepEqual(partite.map((x) => x.esito), ['interrotta']);
});
