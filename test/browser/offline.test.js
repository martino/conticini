const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { RADICE, servi, apri, rispondi } = require('./aiuto');

// Una copia del gioco, per poterla cambiare come farebbe una nuova versione.
function copia() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'conticini-'));
  for (const f of ['index.html', 'style.css', 'sw.js', 'manifest.webmanifest', 'js', 'icone']) {
    fs.cpSync(path.join(RADICE, f), path.join(dir, f), { recursive: true });
  }
  return dir;
}

test('senza rete si gioca, e una nuova versione arriva all’apertura successiva', { timeout: 60000 }, async (t) => {
  const dir = copia();
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  let sito = await servi(dir);
  t.after(() => sito.ferma());
  const p = await apri(t, { indirizzo: sito.indirizzo });
  await p.evaluate(() => navigator.serviceWorker.ready);
  await p.waitForTimeout(500);

  await sito.ferma();
  await p.goto('about:blank');
  await p.goto(sito.indirizzo);
  await p.click('[data-livello="1"]');
  await p.waitForFunction(() => document.querySelector('.discesa .conto'));
  await rispondi(p);
  assert.match(await p.innerText('#salvati'), /^1\//, 'offline si salva un cavallo');

  const config = path.join(dir, 'js', 'config.js');
  fs.writeFileSync(config, fs.readFileSync(config, 'utf8').replace(/secondiCaduta: \d+/, 'secondiCaduta: 33'));
  sito = await servi(dir, sito.porta);
  const caduta = () => p.evaluate(() => CONFIG.livelli[0].secondiCaduta);
  await p.reload();
  await p.waitForTimeout(1200);
  assert.notEqual(await caduta(), 33, 'alla prima apertura c’è ancora la versione vecchia');
  await p.reload();
  assert.equal(await caduta(), 33, 'dalla volta dopo c’è quella nuova');
});
