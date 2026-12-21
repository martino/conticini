// Strumenti comuni ai test nel browser: il gioco vero in Chromium senza finestra.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright-core');

const RADICE = path.join(__dirname, '..', '..');
const TIPI = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const FORME = { tablet: [1180, 820], verticale: [820, 1180], telefono: [390, 780], 'telefono orizzontale': [844, 390] };

// Serve la cartella `radice` sotto /conticini/, come GitHub Pages.
function servi(radice = RADICE, porta = 0) {
  return new Promise((pronto) => {
    const server = http.createServer((q, r) => {
      let f = path.join(radice, decodeURIComponent(q.url.split('?')[0]).replace(/^\/conticini/, ''));
      if (f.endsWith(path.sep) || f.endsWith('/')) f = path.join(f, 'index.html');
      if (!f.startsWith(radice) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
      r.writeHead(200, { 'content-type': TIPI[path.extname(f)] ?? 'text/plain' });
      r.end(fs.readFileSync(f));
    });
    server.listen(porta, '127.0.0.1', () => pronto({
      indirizzo: `http://localhost:${server.address().port}/conticini/`,
      porta: server.address().port,
      ferma: () => new Promise((fatto) => { server.closeAllConnections(); server.close(fatto); }),
    }));
  });
}

let sito;
// Una pagina del gioco, con i salvataggi `seme` già dentro. Gli errori della pagina fanno fallire il test.
async function apri(t, { forma = 'tablet', seme, indirizzo, ...opzioni } = {}) {
  if (!indirizzo) sito ??= servi();
  const url = indirizzo ?? (await sito).indirizzo;
  const browser = await chromium.launch({ args: ['--host-resolver-rules=MAP localhost 127.0.0.1'] });
  const [width, height] = FORME[forma];
  const contesto = await browser.newContext({ viewport: { width, height }, serviceWorkers: indirizzo ? 'allow' : 'block', ...opzioni });
  const p = await contesto.newPage();
  const errori = [];
  p.on('pageerror', (e) => errori.push(e.message));
  p.on('console', (m) => m.type() === 'error' && errori.push(m.text()));
  t.after(async () => {
    await browser.close();
    if (errori.length) throw new Error(`Errori nella pagina: ${errori.join('; ')}`);
  });
  await p.goto(url);
  if (seme) {
    await p.evaluate((s) => localStorage.setItem('conticini.v1', JSON.stringify(s)), seme);
    await p.reload();
  }
  return p;
}
const chiudiSito = async () => { if (sito) await (await sito).ferma(); sito = null; };

// Salvataggi con `salvati` cavalli; ranchDa 0 = giocatrice nata dopo il ranch.
const conSalvati = (salvati, altro = {}) => ({
  partite: [{ data: new Date().toISOString(), livello: 1, punti: 100, salvati, esito: 'vinta' }],
  errori: {}, ripasso: {}, ranchDa: 0, ...altro,
});

// I risultati dei conti che stanno cadendo.
const conti = (p) => p.$$eval('.discesa:not(.salvo):not(.infangato) .conto', (l) => l.map((e) => {
  const [a, segno, b] = e.textContent.split(' ');
  return segno === '+' ? +a + +b : segno === '−' ? a - b : a * b;
}));
async function rispondi(p) {
  const [r] = await conti(p);
  if (r === undefined) return false;
  for (const c of String(r)) await p.keyboard.press(c);
  return true;
}

module.exports = { RADICE, FORME, servi, apri, chiudiSito, conSalvati, conti, rispondi };
