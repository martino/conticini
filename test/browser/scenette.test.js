const test = require('node:test');
const assert = require('node:assert/strict');
const { apri, chiudiSito, conSalvati } = require('./aiuto');
test.after(chiudiSito);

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

for (const forma of ['tablet', 'verticale']) {
  test(`ogni oggetto, toccato col dito, manda un cavallo che poi torna: ${forma}`, { timeout: 60000 }, async (t) => {
    await Promise.all(OGGETTI.map(async (id) => {
      const p = await ranch(t, { forma, hasTouch: true });
      // Un punto dell'oggetto che non sia coperto da altro.
      const punto = await p.$eval(`[data-oggetto=${id}]`, (e) => {
        const r = e.getBoundingClientRect();
        for (let i = 0; i < 400; i++) {
          const k = Math.min(1, i / 100);
          const x = r.left + r.width * (0.5 + (Math.random() - 0.5) * k);
          const y = r.top + r.height * (0.5 + (Math.random() - 0.5) * k);
          if (document.elementFromPoint(x, y)?.closest('[data-oggetto]') === e) return { x, y };
        }
        return null;
      });
      assert.ok(punto, `${id} si può toccare`);
      await p.touchscreen.tap(punto.x, punto.y);
      await p.waitForTimeout(100);
      assert.equal((await p.$$('.trotta')).length, 1, `${id}: risponde un cavallo`);
      await tuttiACasa(p);
    }));
  });
}
