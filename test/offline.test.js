const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const radice = path.join(__dirname, '..');
const leggi = (f) => fs.readFileSync(path.join(radice, f), 'utf8');

test('tutti i file usati dal gioco sono nella lista offline ed esistono', () => {
  const lista = [...leggi('sw.js').match(/const FILE = \[([\s\S]*?)\]/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  const usati = [...leggi('index.html').matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]);
  const icone = JSON.parse(leggi('manifest.webmanifest')).icons.map((i) => i.src);
  for (const f of ['./', 'index.html', ...usati, ...icone]) assert.ok(lista.includes(f), `manca ${f}`);
  for (const f of lista) assert.ok(fs.existsSync(path.join(radice, f)), `non esiste ${f}`);
});
