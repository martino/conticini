// Schermate e animazioni.
(() => {
  const { CONFIG, Archivio, Disegni, Ranch, Suoni } = globalThis;
  const { Partita, leggiOperazione } = globalThis.Motore;
  const { cavallo, paracadute, ICONE } = Disegni;
  const COMUNI = ['biscotto', 'nuvola', 'carbone', 'macchia', 'miele', 'cannella', 'perla'];

  const schermo = document.getElementById('schermo');
  const dialogo = document.getElementById('pausa');
  const archivio = new Archivio({
    getItem: (k) => localStorage.getItem(k),
    setItem: (k, v) => localStorage.setItem(k, v),
  }, CONFIG);
  Suoni.imposta(archivio.audio);

  const livello = (id) => CONFIG.livelli.find((l) => l.id === id);
  const aCaso = (l) => l[Math.floor(Math.random() * l.length)];
  const numero = (n) => n.toLocaleString('it-IT');
  const cavalli = (n) => (n === 1 ? '1 cavallo' : `${numero(n)} cavalli`);

  const conRisultato = (testo) => `${testo} = ${leggiOperazione(testo).risultato}`;
  function mostra(nome, html) {
    vita?.ferma();
    vita = null;
    document.body.dataset.schermata = nome;
    schermo.className = nome;
    schermo.innerHTML = html;
    scrollTo(0, 0);
  }
  let vita = null; // i movimenti nel ranch
  let novita = []; // traguardi appena raggiunti, da far comparire nel ranch

  const tastoAudio = () => `<button class="tondo" data-azione="audio" aria-label="${archivio.audio ? 'Spegni i suoni' : 'Accendi i suoni'}">${archivio.audio ? ICONE.audio : ICONE.muto}</button>`;
  const testata = (titolo) => `<header class="testata"><button class="tondo" data-azione="casa" aria-label="Torna all'inizio">${ICONE.indietro}</button><h1>${titolo}</h1></header>`;

  // ---------- Casa ----------
  function casa() {
    const totale = archivio.totaleSalvati;
    const { prossimo } = archivio;
    const ultimo = archivio.raggiunti().filter((t) => t.razza).at(-1)?.id ?? 'biscotto';
    mostra('casa', `
      <div class="angolo">${tastoAudio()}</div>
      <header class="copertina">
        <div class="eroe">${paracadute(0)}${cavallo(ultimo)}</div>
        <div><h1>Conticini</h1><p>Risolvi i conti e salva i cavalli prima che finiscano nel fango!</p></div>
      </header>
      <div class="livelli">${CONFIG.livelli.map((l, i) => {
        const aperto = archivio.sbloccato(l.id);
        const record = archivio.record(l.id);
        return `<button class="livello l${i + 1}" data-livello="${l.id}" ${aperto ? '' : 'disabled'}>
          <span class="esempio">${aperto ? l.esempio : ICONE.lucchetto}</span>
          <strong>${l.nome}</strong>
          <span>${aperto ? l.descrizione : `Prima finisci "${CONFIG.livelli[i - 1].nome}"`}</span>
          ${record ? `<span class="record">Record ${numero(record)}</span>` : ''}
        </button>`;
      }).join('')}</div>
      <nav>
        <button class="tasto viola" data-azione="ranch">Il mio ranch</button>
        <button class="tasto chiaro" data-azione="punteggi">I miei punteggi</button>
      </nav>
      <p class="traguardo">${prossimo ? `Salva ancora <b>${cavalli(prossimo.servono - totale)}</b> per una novità nel ranch` : 'Il tuo ranch è completo!'}</p>
      ${archivio.persistente ? '' : '<p class="avviso">Questo browser non permette di salvare i punteggi.</p>'}`);
  }

  // ---------- Ranch ----------
  // Due pagine affiancate da scorrere: il ranch e i traguardi.
  function ranch() {
    const totale = archivio.totaleSalvati;
    const miei = archivio.raggiunti();
    const { prossimo } = archivio;
    const nuovi = novita;
    novita = [];
    mostra('ranch', `
      <header class="testata">
        <button class="tondo" data-azione="casa" aria-label="Torna all'inizio">${ICONE.indietro}</button>
        <div class="linguette"><button data-pagina="0">Il ranch</button><button data-pagina="1">I traguardi</button></div>
      </header>
      <div class="pagine">
        <section class="prato" aria-label="Il ranch">${Ranch.scena(miei, nuovi)}
          ${miei.length ? '' : `<p class="traguardo">Salva ${cavalli(prossimo.servono)} e il tuo ranch comincia!</p>`}
        </section>
        <section class="traguardi" aria-label="I traguardi">
          <p class="riassunto">Hai salvato <b>${cavalli(totale)}</b></p>
          <div class="passi">${archivio.traguardi.map((t) => {
            const mio = t.servono <= totale;
            const manca = `Ancora ${cavalli(t.servono - totale)}`;
            return `<figure class="${mio ? 'mio' : 'mistero'} ${t.id === prossimo?.id ? 'prossimo' : ''}"><i class="quota">${t.servono}</i>${Ranch.disegno(t)}
              <figcaption><strong>${mio ? t.nome : '???'}</strong><span>${mio ? t.razza ?? '' : manca}</span></figcaption>
              ${t.id === prossimo?.id ? `<progress max="${t.servono}" value="${totale}" aria-label="${manca}"></progress>` : ''}</figure>`;
          }).join('')}</div>
        </section>
      </div>`);
    const pagine = schermo.querySelector('.pagine');
    const segna = () => {
      const attuale = Math.round(pagine.scrollLeft / pagine.clientWidth);
      schermo.querySelectorAll('[data-pagina]').forEach((b, i) => b.setAttribute('aria-pressed', i === attuale));
    };
    pagine.addEventListener('scroll', segna, { passive: true });
    segna();
    const traguardi = schermo.querySelector('.traguardi');
    const meta = schermo.querySelector('.prossimo');
    if (meta) traguardi.scrollTop = meta.offsetTop - traguardi.offsetTop - traguardi.clientHeight / 2;
    if (nuovi.length) Suoni.suona('vinta');
    vita = Vita.anima(schermo.querySelector('.prato'));
  }

  function vaiAllaPagina(i) {
    const pagine = schermo.querySelector('.pagine');
    pagine.scrollTo({ left: i * pagine.clientWidth, behavior: 'smooth' });
  }

  function saluta(abitante) {
    Suoni.suona('scatto');
    abitante.classList.remove('saluta');
    void abitante.offsetWidth; // fa ripartire l'animazione
    abitante.classList.add('saluta');
    abitante.querySelector('.targhetta').addEventListener('animationend', () => abitante.classList.remove('saluta'), { once: true });
  }

  // ---------- Punteggi ----------
  function punteggi() {
    const ultime = archivio.partite.slice(-30).reverse();
    const difficili = archivio.daRipassare(8);
    const data = (d) => new Date(d).toLocaleDateString('it-IT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    mostra('punteggi', `${testata('I miei punteggi')}
      <section class="primati">${CONFIG.livelli.map((l) => `<div><span>${l.nome}</span><b>${numero(archivio.record(l.id))}</b></div>`).join('')}</section>
      <section class="foglio"><h2>Ultime partite</h2>
        ${ultime.length ? `<table><thead><tr><th>Quando</th><th>Livello</th><th>Cavalli</th><th>Punti</th></tr></thead><tbody>
          ${ultime.map((p) => `<tr><td>${data(p.data)}</td><td>${livello(p.livello)?.nome ?? p.livello}${p.esito === 'vinta' ? ' <em>finito</em>' : ''}</td><td>${p.salvati}</td><td><b>${numero(p.punti)}</b></td></tr>`).join('')}
        </tbody></table>` : '<p>Qui compariranno le tue partite. Gioca la prima!</p>'}
      </section>
      ${difficili.length ? `<section class="foglio"><h2>Conti da ripassare</h2><ul class="ripasso">${difficili.map(([t, n]) => `<li><b>${conRisultato(t)}</b><span>${n === 1 ? '1 errore' : `${n} errori`}</span></li>`).join('')}</ul></section>` : ''}`);
  }

  // ---------- Gioco ----------
  let g = null; // partita in corso: regole, elementi e tempo

  function gioca(id) {
    const tasti = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'cancella', '0', 'ok'];
    mostra('gioco', `
      <div class="barra">
        <button class="tondo" data-azione="pausa" aria-label="Pausa">${ICONE.pausa}</button>
        <div class="cuori" role="img"></div>
        <div class="conta"><span>Salvati</span><b id="salvati"></b></div>
        <div class="conta"><span>Punti</span><b id="punti"></b></div>
        <div class="conta serie"><span>Di fila</span><b id="serie"></b></div>
      </div>
      <div class="campo"><div class="staccionata"></div><div class="cartello" role="status"></div></div>
      <div class="tastierino">
        <output aria-label="La tua risposta"></output>
        <div class="tasti">${tasti.map((t) => `<button tabindex="-1" data-tasto="${t}" class="${t}" aria-label="${t}">${ICONE[t] ?? t}</button>`).join('')}</div>
      </div>`);
    const trova = (s) => schermo.querySelector(s);
    g = {
      id, partita: new Partita({ config: CONFIG, livelloId: id, ripasso: archivio.ripasso }),
      campo: trova('.campo'), cartello: trova('.cartello'), risposta: trova('output'), tastierino: trova('.tastierino'),
      elementi: new Map(), razze: [...COMUNI, ...archivio.raggiunti().filter((t) => t.razza && !COMUNI.includes(t.id)).map((t) => t.id)],
      prima: null, pausa: false, colore: 0,
    };
    aggiorna();
    annuncia('Via!');
    requestAnimationFrame(ciclo);
  }

  function ciclo(ora) {
    if (!g || g.pausa || g.partita.finita) return;
    const dt = g.prima === null ? 0 : Math.min((ora - g.prima) / 1000, 0.1);
    g.prima = ora;
    gestisci(g.partita.avanza(dt));
    posiziona();
    requestAnimationFrame(ciclo);
  }

  function posiziona() {
    const altezza = g.campo.clientHeight;
    for (const c of g.partita.attivi) {
      const el = g.elementi.get(c.id);
      const alto = el.offsetHeight;
      const inizio = -alto * 0.1;
      const y = inizio + (altezza * 0.97 - alto - inizio) * c.progresso;
      el.style.setProperty('--y', `${y}px`);
      el.classList.toggle('pericolo', c.progresso > 0.75);
    }
  }

  function gestisci(eventi) {
    for (const e of eventi) {
      if (e.tipo === 'nuovo') entra(e.cavallo);
      if (e.tipo === 'salvato') {
        Suoni.suona('salvato', g.partita.serie);
        esce(e.cavallo, 'salvo', `+${e.guadagno}`, 1700);
      }
      if (e.tipo === 'caduto') {
        Suoni.suona('caduto');
        esce(e.cavallo, 'infangato', conRisultato(e.cavallo.op.testo), 2900);
      }
      if (e.tipo === 'sbagliato') {
        Suoni.suona('sbagliato');
        g.tastierino.classList.remove('no');
        void g.tastierino.offsetWidth; // fa ripartire l'animazione
        g.tastierino.classList.add('no');
      }
      if (e.tipo === 'scatto') { Suoni.suona('scatto'); annuncia('Più veloce!'); }
      if (e.tipo === 'fine') concludi(e.esito);
    }
    if (eventi.length && g) {
      aggiorna();
      if (!g.partita.finita) archivio.salvaInCorso(riassunto());
    }
  }

  function entra(c) {
    const el = document.createElement('div');
    el.className = 'discesa';
    el.style.setProperty('--corsia', c.corsia);
    el.innerHTML = `<div class="dondola"><div class="vela">${paracadute(g.colore++)}<b class="conto">${c.op.testo}</b></div>
      <div class="scia"></div><div class="corre">${cavallo(aCaso(g.razze))}</div></div><div class="fumetto"></div>`;
    g.campo.append(el);
    g.elementi.set(c.id, el);
  }

  function esce(c, classe, testo, dopo) {
    const el = g.elementi.get(c.id);
    g.elementi.delete(c.id);
    el.classList.remove('pericolo');
    el.classList.add(classe);
    el.querySelector('.fumetto').textContent = testo;
    setTimeout(() => el.remove(), dopo);
  }

  function annuncia(testo) {
    g.cartello.textContent = testo;
    g.cartello.getAnimations().forEach((a) => a.cancel());
    g.cartello.animate([
      { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1.1, offset: 0.2 },
      { opacity: 1, scale: 1, offset: 0.7 }, { opacity: 0, scale: 1 },
    ], { duration: 1300, easing: 'ease-out' });
  }

  function aggiorna() {
    const p = g.partita;
    const testo = (id, t) => { document.getElementById(id).textContent = t; };
    testo('salvati', p.livello.obiettivo ? `${p.salvati}/${p.livello.obiettivo}` : p.salvati);
    testo('punti', numero(p.punti));
    testo('serie', p.serie);
    g.risposta.textContent = p.scritto;
    const cuori = schermo.querySelector('.cuori');
    cuori.setAttribute('aria-label', `Cuori: ${p.cuori}`);
    cuori.innerHTML = Array.from({ length: CONFIG.cuori }, (_, i) => `<i class="${i < p.cuori ? '' : 'perso'}">${ICONE.cuore}</i>`).join('');
  }

  function premi(tasto) {
    if (!g || g.pausa || g.partita.finita) return;
    const p = g.partita;
    if (tasto === 'cancella') p.cancella();
    else if (tasto === 'ok') gestisci(p.conferma());
    else { Suoni.suona('tasto'); gestisci(p.cifra(tasto)); }
    if (g) g.risposta.textContent = g.partita.scritto;
  }

  const riassunto = () => {
    const { punti, salvati, errori, ripasso } = g.partita;
    return { livello: g.id, punti, salvati, errori, ripasso };
  };

  function pausa() {
    if (!g || g.pausa || g.partita.finita) return;
    g.pausa = true;
    document.body.classList.add('in-pausa');
    dialogo.showModal();
  }
  function riprendi() {
    document.body.classList.remove('in-pausa');
    if (dialogo.open) dialogo.close();
    if (!g?.pausa) return;
    g.pausa = false;
    g.prima = null;
    requestAnimationFrame(ciclo);
  }

  function concludi(esito) {
    // Si salva subito; la schermata finale aspetta che finisca l'animazione.
    const r = riassunto();
    const risultato = archivio.registra({ ...r, esito });
    g = { ...g };
    const questa = g;
    setTimeout(() => {
      if (g !== questa) return;
      g = null;
      Suoni.suona(esito === 'vinta' ? 'vinta' : 'persa');
      fine(r, esito, risultato);
    }, esito === 'vinta' ? 1600 : 2700);
  }

  function abbandona() {
    const r = riassunto();
    g = null;
    riprendi();
    fine(r, 'interrotta', archivio.registra({ ...r, esito: 'interrotta' }));
  }

  // ---------- Fine partita ----------
  function fine(r, esito, { record, nuovi }) {
    const i = CONFIG.livelli.findIndex((l) => l.id === r.livello);
    const prossimo = esito === 'vinta' ? CONFIG.livelli[i + 1] : null;
    const titolo = esito === 'vinta' ? 'Livello finito!' : r.salvati >= 10 ? 'Che bella partita!' : r.salvati ? 'Brava, continua così!' : 'Ci riproviamo?';
    novita.push(...nuovi.map((t) => t.id));
    const errori = Object.keys(r.errori).slice(0, 6);
    mostra('fine', `
      <div class="foglio">
        <h1>${titolo}</h1>
        ${record && r.punti ? '<p class="nastro">Nuovo record!</p>' : ''}
        <p class="totale"><b>${numero(r.punti)}</b> punti</p>
        <p>Hai salvato <b>${cavalli(r.salvati)}</b>${prossimo ? ` e aperto il livello <b>${prossimo.nome}</b>` : ''}</p>
        ${nuovi.length ? `<div class="nuovi"><h2>Novità nel ranch</h2><div>${nuovi.map((t) => `<figure>${Ranch.disegno(t)}<figcaption><strong>${t.nome}</strong><span>${t.razza ?? ''}</span></figcaption></figure>`).join('')}</div></div>` : ''}
        ${errori.length ? `<div><h2>Da ricordare</h2><ul class="ripasso">${errori.map((t) => `<li><b>${conRisultato(t)}</b></li>`).join('')}</ul></div>` : ''}
        <div class="scelte">
          ${prossimo ? `<button class="tasto verde" data-livello="${prossimo.id}">Prossimo livello</button>` : ''}
          ${nuovi.length ? '<button class="tasto viola" data-azione="ranch">Vai al ranch</button>' : ''}
          <button class="tasto ${prossimo ? 'chiaro' : 'verde'}" data-livello="${r.livello}">Gioca ancora</button>
          <button class="tasto chiaro" data-azione="casa">Torna all'inizio</button>
        </div>
      </div>`);
  }

  // ---------- Comandi ----------
  const AZIONI = {
    casa, ranch, punteggi, pausa, abbandona, continua: riprendi,
    audio() {
      archivio.audio = !archivio.audio;
      Suoni.imposta(archivio.audio);
      Suoni.suona('scatto');
      casa();
    },
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-azione],[data-livello]');
    if (!b) return;
    if (b.dataset.livello) { Suoni.suona('tasto'); gioca(Number(b.dataset.livello)); } else AZIONI[b.dataset.azione]();
  });
  document.addEventListener('click', (e) => {
    const abitante = e.target.closest('[data-cavallo]');
    if (abitante) saluta(abitante);
    const oggetto = e.target.closest('[data-oggetto]');
    if (oggetto) vita.chiama(oggetto, e.clientX);
    const linguetta = e.target.closest('[data-pagina]');
    if (linguetta) vaiAllaPagina(Number(linguetta.dataset.pagina));
  });
  // Sul tastierino si reagisce al tocco, senza aspettare che il dito si alzi.
  document.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('[data-tasto]');
    if (b) { e.preventDefault(); premi(b.dataset.tasto); }
  });
  document.addEventListener('keydown', (e) => {
    if (!g || g.pausa || e.metaKey || e.ctrlKey || e.altKey) return;
    const tasto = /^\d$/.test(e.key) ? e.key : { Backspace: 'cancella', Enter: 'ok' }[e.key];
    if (tasto) { e.preventDefault(); if (!e.repeat) premi(tasto); }
    if (e.key === 'Escape') { e.preventDefault(); pausa(); }
  });
  dialogo.addEventListener('close', () => { if (g?.pausa) riprendi(); });
  // Ruotando il tablet le cose del ranch cambiano posto.
  matchMedia('(orientation: portrait)').addEventListener('change', () => {
    if (document.body.dataset.schermata !== 'ranch') return;
    const pagina = schermo.querySelector('[data-pagina="1"]').getAttribute('aria-pressed') === 'true' ? 1 : 0;
    ranch();
    const pagine = schermo.querySelector('.pagine');
    pagine.scrollLeft = pagina * pagine.clientWidth;
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pausa(); });

  // Copia offline (non disponibile aprendo il file con un doppio clic).
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    addEventListener('load', async () => {
      try {
        await navigator.serviceWorker.register('sw.js');
        navigator.serviceWorker.controller?.postMessage('aggiorna');
        await navigator.storage?.persist?.(); // chiede al browser di non cancellare i punteggi
      } catch { /* senza copia offline si gioca lo stesso */ }
    });
  }

  casa();
})();
