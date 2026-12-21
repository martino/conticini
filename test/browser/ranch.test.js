const test = require('node:test');
const assert = require('node:assert/strict');
const { FORME, apri, chiudiSito, conSalvati, rispondi } = require('./aiuto');
test.after(chiudiSito);

for (const forma of Object.keys(FORME)) {
  test(`ranch e traguardi stanno nello schermo: ${forma}`, async (t) => {
    const p = await apri(t, { forma, seme: conSalvati(460) });
    await p.click('[data-azione=ranch]');
    await p.click('[data-pagina="1"]');
    await p.waitForTimeout(900);
    assert.equal(await p.getAttribute('[data-pagina="1"]', 'aria-pressed'), 'true');
    const sborda = await p.evaluate(() => [document.documentElement.scrollWidth - innerWidth, document.documentElement.scrollHeight - innerHeight]);
    assert.deepEqual(sborda, [0, 0]);
  });
}

test('col dito si passa dal ranch ai traguardi e si torna', async (t) => {
  const p = await apri(t, { forma: 'verticale', seme: conSalvati(230), hasTouch: true });
  await p.tap('[data-azione=ranch]');
  const attiva = () => p.$$eval('[data-pagina]', (l) => l.findIndex((b) => b.getAttribute('aria-pressed') === 'true'));
  // Lo scorrimento finisce quando la linguetta cambia: su una macchina lenta ci vuole di più.
  const arriva = (i) => p.waitForFunction((n) => document.querySelector(`[data-pagina="${n}"]`).getAttribute('aria-pressed') === 'true', i, { timeout: 5000 });
  const cdp = await p.context().newCDPSession(p);
  const dito = (x, dx) => cdp.send('Input.synthesizeScrollGesture', { x, y: 700, xDistance: dx, yDistance: 0, gestureSourceType: 'touch', speed: 1800 });
  assert.equal(await attiva(), 0);
  await dito(600, -450);
  await arriva(1);
  const prossimo = await p.$eval('.prossimo', (e) => { const r = e.getBoundingClientRect(); return r.top > 0 && r.bottom < innerHeight; });
  assert.ok(prossimo, 'il prossimo traguardo è in vista');
  await dito(200, 450);
  await arriva(0);
});

test('toccare un cavallo mostra il suo nome', async (t) => {
  const p = await apri(t, { seme: conSalvati(60), hasTouch: true });
  await p.tap('[data-azione=ranch]');
  await p.tap('[data-cavallo=macchia]');
  await p.waitForTimeout(500);
  assert.equal(await p.innerText('.saluta .targhetta'), 'Macchia');
});

test('una novità compare nel ranch una volta sola', { timeout: 30000 }, async (t) => {
  const p = await apri(t, { seme: conSalvati(38) });
  await p.click('[data-livello="1"]');
  for (let fatti = 0; fatti < 3;) {
    if (await rispondi(p)) fatti++;
    await p.waitForTimeout(150);
  }
  await p.click('[data-azione=pausa]');
  await p.click('[data-azione=abbandona]');
  await p.click('[data-azione=ranch]');
  assert.deepEqual(await p.$$eval('.nuovo', (l) => l.map((e) => e.dataset.oggetto)), ['scuderia']);
  await p.click('[data-azione=casa]');
  await p.click('[data-azione=ranch]');
  assert.equal((await p.$$('.nuovo')).length, 0);
});

test('chi giocava prima del ranch ritrova i cavalli e guadagna i pezzi', { timeout: 30000 }, async (t) => {
  const p = await apri(t, { seme: { ...conSalvati(118), ranchDa: undefined } });
  await p.click('[data-azione=ranch]');
  assert.equal((await p.$$('[data-cavallo]')).length, 6);
  assert.equal((await p.$$('[data-oggetto]')).length, 0);
  await p.click('[data-azione=casa]');
  await p.click('[data-livello="1"]');
  for (let fatti = 0; fatti < 10;) {
    if (await rispondi(p)) fatti++;
    await p.waitForTimeout(150);
  }
  await p.click('[data-azione=pausa]');
  await p.click('[data-azione=abbandona]');
  assert.deepEqual(await p.$$eval('.nuovi strong', (l) => l.map((e) => e.textContent)), ['Recinto']);
});
